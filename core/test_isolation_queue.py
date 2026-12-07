from datetime import timedelta
from uuid import uuid4
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient
from packages.access.tickets import issue
from .test_isolation_work import fixture
from .models import IsolationVisit, IsolationVisitResult, PhoneNumber, Prospect, ProspectActivity


@override_settings(DEBUG=True, SECURE_SSL_REDIRECT=False)
class IsolationQueueTests(TestCase):
    def test_session_next_skips_previously_visited_and_other_setters(self):
        from .models import CallSessionProgress

        candidate = fixture()
        candidate.assigned_setter_id = 21
        candidate.save()
        processed = []
        for index in range(52):
            processed.append(
                Prospect.objects.create(
                    campaign=candidate.campaign,
                    assigned_setter_id=21,
                    phone=PhoneNumber.objects.create(e164=f'+14165552{index:03d}'),
                ).pk
            )
        CallSessionProgress.objects.create(
            portal_user_id=21, active=True, visited_prospect_ids=processed
        )
        client = APIClient()
        client.credentials(HTTP_AUTHORIZATION='Bearer ' + issue(21, 'isolation', 'setter'))
        path = '/api/work-queue/session-next/'
        self.assertEqual(client.post(path, {}, format='json').data['prospect']['id'], candidate.pk)
        self.assertIsNone(
            client.post(path, {'skipped': [candidate.pk]}, format='json').data['prospect']
        )
        candidate.assigned_setter_id = 22
        candidate.save()
        self.assertIsNone(client.post(path, {}, format='json').data['prospect'])

    def test_session_plan_survives_resume_and_excludes_later_assignments(self):
        first = fixture()
        first.assigned_setter_id = 21
        first.save()
        second = Prospect.objects.create(
            campaign=first.campaign,
            phone=PhoneNumber.objects.create(e164='+14165550124'),
            assigned_setter_id=21,
        )
        client = APIClient()
        client.credentials(HTTP_AUTHORIZATION='Bearer ' + issue(21, 'isolation', 'setter'))

        def action(name, prospect=None):
            body = {'action': name}
            if prospect:
                body['prospect_id'] = prospect.pk
            return client.post('/api/call-session/', body, format='json')

        def plan():
            response = client.post('/api/work-queue/session-plan/', {}, format='json')
            self.assertEqual(response.status_code, 200, response.data)
            return [row['id'] for row in response.data['prospects']]

        self.assertEqual(action('start').status_code, 200)
        self.assertEqual(plan(), [second.pk, first.pk])
        late = Prospect.objects.create(
            campaign=first.campaign,
            phone=PhoneNumber.objects.create(e164='+14165550125'),
            assigned_setter_id=21,
        )
        self.assertEqual(action('begin', late).status_code, 400)
        self.assertEqual(action('begin', second).status_code, 200)
        self.assertEqual(action('start').data['current_id'], second.pk)
        self.assertEqual(action('complete', second).status_code, 200)
        self.assertEqual(plan(), [first.pk])
        first.assigned_setter_id = 22
        first.save()
        self.assertEqual(action('begin', first).status_code, 400)
        self.assertEqual(plan(), [])
        self.assertEqual(action('finish').status_code, 200)
        self.assertEqual(action('start').status_code, 200)
        self.assertIn(late.pk, plan())

    def test_call_session_progress_survives_reload_and_is_scoped_to_account(self):
        prospect = fixture()
        prospect.assigned_setter_id = 21
        prospect.save()
        second = Prospect.objects.create(
            campaign=prospect.campaign,
            phone=PhoneNumber.objects.create(e164='+14165550124', line_status='unknown'),
            raw_phone='4165550124',
            name='Second synthetic prospect',
            assigned_setter_id=21,
        )
        client = APIClient()
        client.credentials(HTTP_AUTHORIZATION='Bearer ' + issue(21, 'isolation', 'setter'))
        started = client.post('/api/call-session/', {'action': 'start'}, format='json')
        self.assertEqual(started.status_code, 200, started.data)
        began = client.post(
            '/api/call-session/',
            {'action': 'begin', 'prospect_id': prospect.pk},
            format='json',
        )
        self.assertEqual(began.status_code, 200, began.data)
        self.assertEqual(client.get('/api/call-session/').data['current_id'], prospect.pk)
        conflict = client.post(
            '/api/call-session/',
            {'action': 'begin', 'prospect_id': second.pk},
            format='json',
        )
        self.assertEqual(conflict.status_code, 409)
        completed = client.post(
            '/api/call-session/',
            {'action': 'complete', 'prospect_id': prospect.pk},
            format='json',
        )
        self.assertEqual(completed.status_code, 200, completed.data)
        self.assertEqual(completed.data['visited_ids'], [prospect.pk])
        self.assertIsNone(completed.data['current_id'])
        began = client.post(
            '/api/call-session/', {'action': 'begin', 'prospect_id': second.pk}, format='json'
        )
        self.assertEqual(began.status_code, 200, began.data)
        Prospect.objects.filter(pk=second.pk).update(assigned_setter_id=22)
        resumed = client.get('/api/call-session/').data
        self.assertTrue(resumed['active'])
        self.assertIsNone(resumed['current_id'])
        self.assertEqual(resumed['visited_ids'], [prospect.pk])
        second.commercial_status = 'not_interested'
        second.save()
        blocked = client.post(
            '/api/call-session/',
            {'action': 'begin', 'prospect_id': second.pk},
            format='json',
        )
        self.assertEqual(blocked.status_code, 400)
        client.credentials(HTTP_AUTHORIZATION='Bearer ' + issue(22, 'isolation', 'setter'))
        self.assertEqual(client.get('/api/call-session/').data['visited_ids'], [])

    def test_active_queue_keeps_history_and_assignment_scope(self):
        first = fixture()
        first.assigned_setter_id = 21
        first.save()
        declined = Prospect.objects.create(
            campaign=first.campaign,
            raw_phone='5145550102',
            name='Declined synthetic',
            assigned_setter_id=21,
            commercial_status='not_interested',
        )
        booked = Prospect.objects.create(
            campaign=first.campaign,
            raw_phone='5145550103',
            name='Booked synthetic',
            assigned_setter_id=21,
        )
        IsolationVisit.objects.create(
            prospect=booked,
            request_id=uuid4(),
            fingerprint='test',
            client_id=41,
            client_name='Client',
            setter_id=21,
            setter_name='Setter',
            booked_by_id=21,
            starts_at=timezone.now() + timedelta(days=1),
            ends_at=timezone.now() + timedelta(days=1, hours=1),
            timezone='UTC',
        )
        client = APIClient()
        client.credentials(HTTP_AUTHORIZATION='Bearer ' + issue(21, 'isolation', 'setter'))
        result = client.get('/api/work-queue/', {'queue': 'active'})
        self.assertEqual(result.status_code, 200, result.data)
        self.assertEqual([row['id'] for row in result.data['results']], [first.pk])
        result = client.get('/api/work-queue/', {'queue': 'all'})
        self.assertEqual(
            {row['id']: row['queue_reason'] for row in result.data['results']},
            {first.pk: '', declined.pk: 'not_interested', booked.pk: 'appointment_booked'},
        )
        self.assertEqual(client.get(f'/api/work-queue/{declined.pk}/').status_code, 200)
        client.credentials(HTTP_AUTHORIZATION='Bearer ' + issue(22, 'isolation', 'setter'))
        self.assertEqual(client.get('/api/work-queue/', {'queue': 'all'}).data['count'], 0)
        client.credentials(HTTP_AUTHORIZATION='Bearer ' + issue(91, 'isolation', 'administrator'))
        self.assertEqual(client.get('/api/work-queue/', {'queue': 'all'}).data['count'], 3)
        self.assertEqual(client.get('/api/work-queue/', {'queue': 'bad'}).status_code, 400)

    def test_missed_booked_visit_stays_out_of_automatic_call_queue(self):
        first = fixture()
        first.assigned_setter_id = 21
        first.save()
        visit = IsolationVisit.objects.create(
            prospect=first,
            request_id=uuid4(),
            fingerprint='missed-test',
            client_id=41,
            client_name='Client',
            setter_id=21,
            setter_name='Setter',
            booked_by_id=21,
            starts_at=timezone.now() - timedelta(days=1),
            ends_at=timezone.now() - timedelta(days=1) + timedelta(hours=1),
            timezone='UTC',
        )
        IsolationVisitResult.objects.create(
            visit=visit,
            performed=False,
            outcome='not_performed',
            note='Prospect absent',
        )
        client = APIClient()
        client.credentials(HTTP_AUTHORIZATION='Bearer ' + issue(21, 'isolation', 'setter'))
        active = client.get('/api/work-queue/', {'queue': 'active'})
        self.assertEqual(active.status_code, 200, active.data)
        self.assertNotIn(first.pk, [row['id'] for row in active.data['results']])
        all_rows = client.get('/api/work-queue/', {'queue': 'all'}).data['results']
        self.assertEqual(
            next(row for row in all_rows if row['id'] == first.pk)['queue_reason'],
            'appointment_booked',
        )

    def test_attended_prospect_remains_excluded_even_if_visit_is_cancelled(self):
        prospect = fixture()
        prospect.assigned_setter_id = 21
        prospect.save()
        visit = IsolationVisit.objects.create(
            prospect=prospect,
            request_id=uuid4(),
            fingerprint='attended-queue-test',
            client_id=41,
            client_name='Client',
            setter_id=21,
            setter_name='Setter',
            booked_by_id=21,
            starts_at=timezone.now() - timedelta(days=1),
            ends_at=timezone.now() - timedelta(days=1) + timedelta(hours=1),
            timezone='America/Toronto',
            status='cancelled',
        )
        IsolationVisitResult.objects.create(
            visit=visit,
            performed=True,
            outcome='completed',
            note='',
            author_client_id=41,
        )
        client = APIClient()
        client.credentials(HTTP_AUTHORIZATION='Bearer ' + issue(21, 'isolation', 'setter'))
        active = client.get('/api/work-queue/', {'queue': 'active'}).data['results']
        self.assertNotIn(prospect.pk, [row['id'] for row in active])
        all_rows = client.get('/api/work-queue/', {'queue': 'all'}).data['results']
        self.assertEqual(
            next(row for row in all_rows if row['id'] == prospect.pk)['queue_reason'],
            'appointment_attended',
        )

    def test_unanswered_calls_reenter_twice_daily_then_are_exhausted(self):
        prospect = fixture()
        prospect.assigned_setter_id = 21
        prospect.save()

        def result(index, value='voicemail'):
            return ProspectActivity.objects.create(
                prospect=prospect,
                request_id=uuid4(),
                fingerprint=f'retry-{index}',
                author_portal_id=21,
                author_role='setter',
                kind='call_result',
                body=value,
                changes={'result': value},
            )

        result(1)
        client = APIClient()
        client.credentials(HTTP_AUTHORIZATION='Bearer ' + issue(21, 'isolation', 'setter'))
        active = client.get('/api/work-queue/', {'queue': 'active'}).data['results']
        self.assertIn(prospect.pk, [row['id'] for row in active])

        result(2, 'unreachable')
        active = client.get('/api/work-queue/', {'queue': 'active'}).data['results']
        self.assertNotIn(prospect.pk, [row['id'] for row in active])

    def test_later_call_result_does_not_reopen_a_prospect_declined_earlier(self):
        prospect = fixture()
        prospect.assigned_setter_id = 21
        prospect.save()
        for index, result_value in enumerate(('not_interested', 'voicemail'), 1):
            ProspectActivity.objects.create(
                prospect=prospect,
                request_id=uuid4(),
                fingerprint=f'decline-{index}',
                author_portal_id=21,
                author_role='setter',
                kind='call_result',
                body='Refus conservé',
                changes={'result': result_value},
            )
        client = APIClient()
        client.credentials(HTTP_AUTHORIZATION='Bearer ' + issue(21, 'isolation', 'setter'))
        active = client.get('/api/work-queue/', {'queue': 'active'}).data['results']
        self.assertNotIn(prospect.pk, [row['id'] for row in active])
        all_rows = client.get('/api/work-queue/', {'queue': 'all'}).data['results']
        self.assertEqual(
            next(row for row in all_rows if row['id'] == prospect.pk)['queue_reason'],
            'not_interested',
        )

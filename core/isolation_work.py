"""Scoped central-identity work queue. Legacy admin APIs keep their own guard."""

from dataclasses import dataclass
from datetime import timedelta
from zoneinfo import ZoneInfo
from django.core import signing
from django.db import transaction
from django.db.models import Count, F, Q
from rest_framework import serializers, viewsets
from rest_framework.authentication import BaseAuthentication, get_authorization_header
from rest_framework.decorators import action, api_view, authentication_classes, permission_classes
from rest_framework.exceptions import (
    AuthenticationFailed,
    PermissionDenied,
    ValidationError,
    APIException,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from packages.access.tickets import verify
from packages.access.phone_history import lookup_number
from .workspace_access import audit_support
from packages.access.isolation import verify_owner
from .models import Prospect, AuditEvent, CallSessionProgress, Suppression
from .isolation_activity import ActivityMixin, STATUSES
from .isolation_bulk import BulkAssignmentMixin
from .isolation_lots import LotMixin
from .isolation_phone_calls import IsolationPhoneCallMixin
from .isolation_c2 import C2Mixin
from django.utils import timezone


@dataclass(frozen=True)
class Identity:
    pk: int
    role: str
    is_authenticated: bool = True


class WorkAuthentication(BaseAuthentication):
    roles = ('administrator', 'setter')

    def authenticate_header(self, request):
        return 'Bearer'

    def authenticate(self, request):
        header = get_authorization_header(request).split()
        if not header:
            return None
        if len(header) != 2 or header[0].lower() != b'bearer':
            raise AuthenticationFailed('Jeton Isolation requis')
        try:
            claims = verify(header[1].decode(), 'isolation')
        except (signing.BadSignature, UnicodeDecodeError, ValueError, TypeError):
            raise AuthenticationFailed('Accès Isolation invalide ou expiré')
        if claims['role'] not in self.roles:
            raise PermissionDenied('Rôle non autorisé pour cette ressource Isolation')
        audit_support(request, claims)
        return Identity(int(claims['sub']), claims['role']), claims


class VisitAuthentication(WorkAuthentication):
    roles = ('administrator', 'setter', 'client')


class Conflict(APIException):
    status_code = 409
    default_detail = 'Affectation modifiée : actualisez le prospect'


class ChangeInput(serializers.Serializer):
    revision = serializers.IntegerField(min_value=0)
    reason = serializers.CharField(max_length=1000)
    proof = serializers.CharField(max_length=3000, required=False)

    def validate(self, data):
        if set(self.initial_data) - set(self.fields):
            raise ValidationError('Champs non autorisés')
        return data


class Pager(PageNumberPagination):
    page_size = 25


def visible(user):
    qs = Prospect.objects.select_related('campaign', 'phone')
    return qs if user.role == 'administrator' else qs.filter(assigned_setter_id=user.pk)


def output(row):
    return {
        'id': row.pk,
        'name': row.name,
        'reference': row.reference,
        'raw_phone': row.raw_phone,
        'phone': row.phone.e164 if row.phone_id else None,
        'validity': row.validity,
        'line_status': row.phone.line_status if row.phone_id else 'unknown',
        'campaign': {'id': row.campaign_id, 'name': row.campaign.name},
        'assigned_setter': None
        if row.assigned_setter_id is None
        else {'id': row.assigned_setter_id, 'name': row.assigned_setter_name},
        'revision': row.assignment_revision,
        'commercial_status': row.commercial_status,
        **({'queue_reason': row._queue_reason} if hasattr(row, '_queue_reason') else {}),
        'commercial_label': STATUSES.get(row.commercial_status, row.commercial_status),
        'last_call_result': getattr(row, 'last_call_result', None),
        'last_call_result_label': RESULTS.get(getattr(row, 'last_call_result', None), ''),
        'callback_at': row.callback_at,
        'callback_due': row.callback_at is not None and row.callback_at <= timezone.now(),
    }


from .isolation_followups import FollowUpMixin, RESULTS
from .isolation_export import ExportMixin, with_latest_call_result, filter_call_result_period


class WorkViewSet(
    ExportMixin,
    FollowUpMixin,
    C2Mixin,
    IsolationPhoneCallMixin,
    BulkAssignmentMixin,
    LotMixin,
    ActivityMixin,
    viewsets.GenericViewSet,
):
    authentication_classes = [WorkAuthentication]
    permission_classes = [IsAuthenticated]
    pagination_class = Pager
    serializer_class = ChangeInput
    http_method_names = ['get', 'post', 'head', 'options']

    def get_queryset(self):
        qs = visible(self.request.user).order_by('-pk')
        term = self.request.query_params.get('search', '').strip()[:250]
        if term:
            matches = (
                Q(name__icontains=term)
                | Q(raw_phone__icontains=term)
                | Q(reference__icontains=term)
            )
            digits = lookup_number(term)
            if digits:
                matches |= Q(phone__e164='+' + digits)
            qs = qs.filter(matches)
        owner = self.request.query_params.get('owner', '')
        if owner:
            if owner == 'unassigned':
                qs = qs.filter(assigned_setter_id__isnull=True)
            elif owner == 'me':
                qs = qs.filter(assigned_setter_id=self.request.user.pk)
            elif owner.isdigit():
                qs = qs.filter(assigned_setter_id=int(owner))
            else:
                raise ValidationError('Filtre de responsable invalide')
        status = self.request.query_params.get('commercial_status', '')
        if status:
            if status not in STATUSES:
                raise ValidationError('Statut commercial invalide')
            qs = qs.filter(commercial_status=status)
        call_result = self.request.query_params.get('call_result', '')
        if call_result:
            if call_result not in RESULTS:
                raise ValidationError('Résultat d’appel invalide')
            qs = with_latest_call_result(qs).filter(last_call_result=call_result)
        qs = filter_call_result_period(qs, self.request.query_params)
        if self.request.query_params.get('due') == 'true':
            qs = (
                qs.filter(
                    Q(callback_at__lte=timezone.now())
                    | Q(follow_ups__closed_at__isnull=True, follow_ups__due_at__lte=timezone.now())
                )
                .distinct()
                .order_by('callback_at', 'pk')
            )
        mode = self.request.query_params.get('queue', '')
        if self.action in ('next_in_session', 'session_plan'):
            mode = 'active'
        if mode:
            if mode not in ('active', 'all', 'callbacks'):
                raise ValidationError('File de prospection invalide.')
            from django.db.models import Exists, OuterRef, Subquery, Case, When, Value, CharField
            from django.db.models.fields.json import KeyTextTransform
            from .models import (
                IsolationVisit,
                IsolationUnqualified,
                IsolationClientFollowUp,
                IsolationFollowUp,
                ProspectActivity,
                IsolationVisitResult,
            )

            now = timezone.now()
            quebec_now = now.astimezone(ZoneInfo('America/Toronto'))
            today_start = quebec_now.replace(hour=0, minute=0, second=0, microsecond=0)
            tomorrow_start = today_start + timedelta(days=1)
            retryable = Q(activities__changes__result__in=('voicemail', 'unreachable'))

            qs = qs.annotate(
                _queue_client_followup=Exists(
                    IsolationClientFollowUp.objects.filter(
                        visit__prospect_id=OuterRef('pk'),
                        closed_at__isnull=True,
                    )
                ),
                _queue_unqualified=Exists(
                    IsolationUnqualified.objects.filter(prospect_id=OuterRef('pk'), active=True)
                ),
                _queue_declined=Exists(
                    ProspectActivity.objects.filter(
                        prospect_id=OuterRef('pk'),
                        kind='call_result',
                        changes__result='not_interested',
                    )
                ),
                _queue_attended=Exists(
                    IsolationVisitResult.objects.filter(
                        visit__prospect_id=OuterRef('pk'), performed=True
                    )
                ),
                _queue_setter_followup=Exists(
                    IsolationFollowUp.objects.filter(
                        prospect_id=OuterRef('pk'), closed_at__isnull=True
                    )
                ),
                _queue_booking=Exists(
                    IsolationVisit.objects.filter(
                        prospect_id=OuterRef('pk'), status='scheduled'
                    ).filter(
                        Q(result__isnull=True)
                        | Q(result__performed=True)
                        | ~Q(result__outcome='unqualified')
                    )
                ),
                _queue_call_result=Subquery(
                    ProspectActivity.objects.filter(prospect_id=OuterRef('pk'), kind='call_result')
                    .order_by('-created_at', '-pk')
                    .annotate(_result=KeyTextTransform('result', 'changes'))
                    .values('_result')[:1]
                ),
                _queue_callback_due=Subquery(
                    IsolationFollowUp.objects.filter(prospect_id=OuterRef('pk'))
                    .order_by('-created_at', '-pk')
                    .values('due_at')[:1]
                ),
                _queue_retry_total=Count(
                    'activities',
                    filter=Q(activities__kind='call_result') & retryable,
                    distinct=True,
                ),
                _queue_retry_today=Count(
                    'activities',
                    filter=(
                        Q(activities__kind='call_result')
                        & retryable
                        & Q(activities__created_at__gte=today_start)
                        & Q(activities__created_at__lt=tomorrow_start)
                    ),
                    distinct=True,
                ),
            )
            qs = qs.annotate(
                _queue_reason=Case(
                    When(_queue_client_followup=True, then=Value('client_followup')),
                    When(_queue_unqualified=True, then=Value('unqualified')),
                    When(_queue_declined=True, then=Value('not_interested')),
                    When(_queue_attended=True, then=Value('appointment_attended')),
                    When(_queue_booking=True, then=Value('appointment_booked')),
                    When(commercial_status='non_eligible', then=Value('non_eligible')),
                    When(commercial_status='not_interested', then=Value('not_interested')),
                    When(
                        _queue_call_result='callback',
                        _queue_callback_due__gt=now,
                        then=Value('callback_pending'),
                    ),
                    # A setter callback belongs in the dedicated Rappels
                    # queue, even when its due time has arrived.
                    When(_queue_call_result='callback', then=Value('callback')),
                    When(_queue_setter_followup=True, then=Value('')),
                    When(
                        _queue_call_result__in=('voicemail', 'unreachable'),
                        _queue_retry_total__gte=6,
                        then=Value('retry_exhausted'),
                    ),
                    When(
                        _queue_call_result__in=('voicemail', 'unreachable'),
                        _queue_retry_today__gte=2,
                        then=Value('retry_wait'),
                    ),
                    When(
                        _queue_call_result__in=('voicemail', 'unreachable'),
                        then=Value(''),
                    ),
                    When(_queue_call_result__isnull=False, then=F('_queue_call_result')),
                    default=Value(''),
                    output_field=CharField(),
                )
            )
            if mode == 'active':
                qs = qs.filter(_queue_reason='')
            elif mode == 'callbacks':
                # The dedicated callback queue is driven by the open follow-up
                # task itself.  A missed appointment creates this task without
                # a setter call-result activity, so filtering on the latest
                # call result would silently hide it.
                qs = qs.filter(_queue_setter_followup=True).exclude(
                    Q(commercial_status__in=('not_interested', 'non_eligible'))
                    | Q(_queue_declined=True)
                    | Q(_queue_attended=True)
                )
        # Cards and the prospect drawer must display the recorded outcome, not just
        # the legacy commercial status, which may still be "to_contact".
        return with_latest_call_result(qs) if self.action in ('list', 'retrieve') else qs

    def list(self, request):
        return self.get_paginated_response(
            [output(row) for row in self.paginate_queryset(self.get_queryset())]
        )

    @action(detail=False, methods=['post'], url_path='session-next')
    def next_in_session(self, request):
        if request.query_params:
            raise ValidationError('La session utilise le lot actif du compte.')
        skipped = request.data.get('skipped', [])
        if not isinstance(skipped, list) or any(
            type(pk) is not int or pk <= 0 or pk > 2**63 - 1 for pk in skipped
        ):
            raise ValidationError('Identifiants de session invalides.')
        session = CallSessionProgress.objects.filter(
            portal_user_id=request.user.pk, active=True
        ).first()
        if not session or session.current_prospect_id is not None:
            return Response({'detail': 'La session a changé. Reprenez-la.'}, status=409)
        candidates = self.session_candidates(request)
        if session.planned_ids is not None:
            candidates = candidates.filter(pk__in=session.planned_ids)
        candidate = (
            candidates.exclude(pk__in=set(session.visited_prospect_ids).union(skipped))
            .values('id', 'name')
            .first()
        )
        return Response({'prospect': candidate})

    def session_candidates(self, request):
        return (
            self.get_queryset()
            .filter(
                assigned_setter_id=request.user.pk,
                _queue_setter_followup=False,
                compliance__in=('allowed', 'review'),
                phone__e164__regex=r'^\+1[2-9][0-9]{2}[2-9][0-9]{6}$',
            )
            .exclude(validity='invalid')
            .exclude(phone__e164__in=Suppression.objects.values('e164'))
        )

    @action(detail=False, methods=['post'], url_path='session-plan')
    def session_plan(self, request):
        if request.query_params:
            raise ValidationError('La session utilise le lot actif du compte.')
        with transaction.atomic():
            session = (
                CallSessionProgress.objects.select_for_update()
                .filter(portal_user_id=request.user.pk, active=True)
                .first()
            )
            if not session:
                return Response({'detail': 'Reprenez la session.'}, status=409)
            candidates = (
                self.session_candidates(request)
                .exclude(pk__in=session.visited_prospect_ids)
                .exclude(pk=session.current_prospect_id)
            )
            if session.planned_ids is not None:
                candidates = candidates.filter(pk__in=session.planned_ids)
            rows = list(candidates.values('id', 'name'))
            if session.planned_ids is None:
                session.planned_ids = [row['id'] for row in rows]
                session.save(update_fields=['planned_ids'])
        return Response({'prospects': rows})

    def retrieve(self, request, pk=None):
        return Response(output(self.get_object()))

    def change(self, request, release=False):
        if request.user.role != 'administrator':
            raise PermissionDenied('Affectation réservée aux administrateurs Isolation')
        row = self.get_object()
        serializer = ChangeInput(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        if release:
            if 'proof' in data:
                raise ValidationError('Aucune attestation attendue pour retirer une affectation')
            target_id = None
            target_name = ''
        else:
            try:
                claims = verify_owner(data.get('proof', ''), request.user.pk, row.pk)
            except (signing.BadSignature, TypeError, ValueError):
                raise ValidationError('Attestation de setter invalide ou expirée')
            target_id = claims['setter']
            target_name = claims['name']
        with transaction.atomic():
            if row.assignment_revision != data['revision']:
                raise Conflict()
            if row.assigned_setter_id == target_id:
                raise ValidationError('Affectation déjà identique')
            before = {
                'setter_id': row.assigned_setter_id,
                'setter_name': row.assigned_setter_name,
                'revision': row.assignment_revision,
            }
            if not Prospect.objects.filter(pk=row.pk, assignment_revision=data['revision']).update(
                assigned_setter_id=target_id,
                assigned_setter_name=target_name,
                assignment_revision=F('assignment_revision') + 1,
            ):
                raise Conflict()
            AuditEvent.objects.create(
                action='isolation.prospect.assigned',
                object_id=str(row.pk),
                metadata={
                    'actor_portal_id': request.user.pk,
                    'before': before,
                    'after': {
                        'setter_id': target_id,
                        'setter_name': target_name,
                        'revision': data['revision'] + 1,
                    },
                    'reason': data['reason'],
                },
            )
        row.refresh_from_db()
        return Response(output(row))

    @action(detail=True, methods=['post'])
    def assign(self, request, pk=None):
        return self.change(request)

    @action(detail=True, methods=['post'])
    def unassign(self, request, pk=None):
        return self.change(request, release=True)

    @action(detail=True, methods=['get'])
    def history(self, request, pk=None):
        if request.user.role != 'administrator':
            raise PermissionDenied('Historique administratif uniquement')
        row = self.get_object()
        qs = AuditEvent.objects.filter(
            object_id=str(row.pk), action='isolation.prospect.assigned'
        ).order_by('-pk')
        return self.get_paginated_response(
            [
                {'id': e.pk, 'created_at': e.created_at, 'metadata': e.metadata}
                for e in self.paginate_queryset(qs)
            ]
        )


@api_view(['GET'])
@authentication_classes([WorkAuthentication])
@permission_classes([IsAuthenticated])
def dashboard(request):
    qs = visible(request.user)
    from .isolation_payable import setter_payable

    return Response(
        {
            'role': request.user.role,
            **(
                {'weekly_payable': setter_payable(request.user.pk)}
                if request.user.role == 'setter'
                else {}
            ),
            'prospects': qs.count(),
            'unassigned': qs.filter(assigned_setter_id__isnull=True).count(),
            'callbacks_due': qs.filter(
                Q(callback_at__lte=timezone.now())
                | Q(follow_ups__closed_at__isnull=True, follow_ups__due_at__lte=timezone.now())
            )
            .distinct()
            .count(),
            'open_follow_ups': qs.filter(
                follow_ups__closed_at__isnull=True, follow_ups__isnull=False
            )
            .values('follow_ups')
            .count(),
        }
    )

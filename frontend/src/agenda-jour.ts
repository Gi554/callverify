import { dayKey, gridWindow } from './calendar-grid'
// One line of a list: a time or date, a name, and what matters about it.
export type Ligne = {
  id: number
  time?: string
  name: string
  detail?: string
  alert?: boolean
  first?: boolean
}
export const wideScreen = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(min-width: 861px)').matches
export function heure(value: string, zone: string) {
  return new Intl.DateTimeFormat('fr-CA', {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}
export function jourOuHeure(value: string, zone: string) {
  return dayKey(value, zone) === dayKey(new Date(), zone)
    ? heure(value, zone)
    : new Intl.DateTimeFormat('fr-CA', { timeZone: zone, day: 'numeric', month: 'short' }).format(
        new Date(value),
      )
}
export function dateComplete(value: string, zone: string) {
  const day =
    dayKey(value, zone) === dayKey(new Date(), zone)
      ? 'Aujourd’hui'
      : new Intl.DateTimeFormat('fr-CA', {
          timeZone: zone,
          weekday: 'long',
          day: 'numeric',
          month: 'long',
        }).format(new Date(value))
  return `${day}, ${heure(value, zone)}`
}
/** Today's meetings in order, then those waiting for a result, then the next ones. */
export async function loadAgenda(
  request: (path: string) => Promise<any>,
  path: 'visits' | 'appointments',
  zone = 'America/Toronto',
) {
  const today = dayKey(new Date(), zone)
  const window = new URLSearchParams({ ...gridWindow([today], zone), page_size: '100' })
  const [day, due, next] = await Promise.all([
    request(`${path}/?${window}`),
    request(`${path}/?${path === 'visits' ? 'result_due=true' : 'business_status=report_due'}`),
    request(`${path}/?period=upcoming&status=scheduled`),
  ])
  const scheduled = (rows: any[]) => rows.filter((row) => row.status === 'scheduled')
  const current = scheduled(day.results).filter((row) => dayKey(row.starts_at, zone) === today)
  const rows = new Map<number, any>()
  for (const row of [...current, ...scheduled(due.results), ...scheduled(next.results)])
    if (!rows.has(row.id)) rows.set(row.id, row)
  return {
    today: current.length,
    due: new Set<number>(due.results.map((row: any) => row.id)),
    rows: [...rows.values()],
    nextId: [...rows.values()].find((row) => Date.parse(row.ends_at) > Date.now())?.id as
      | number
      | undefined,
  }
}

import { localDay } from './journal'

function toDate(day: string): Date {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number)
  return new Date(year, month - 1, date)
}

/** "Today", "Tomorrow", or a short weekday and date like "Wed 2". */
export function dayLabel(day: string, today = localDay()): string {
  if (day === today) return 'Today'
  const tomorrow = toDate(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  if (localDay(tomorrow) === day) return 'Tomorrow'
  // Built by hand: some locales put the date first ("1 Tue").
  const date = toDate(day)
  return `${date.toLocaleDateString(undefined, { weekday: 'short' })} ${String(date.getDate())}`
}

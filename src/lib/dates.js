// Due dates are plain calendar dates ("2026-10-20"), so they are parsed as LOCAL dates.
// new Date("2026-10-20") would be read as UTC and can show the previous day in some time zones.

const MS_PER_DAY = 86_400_000

export function startOfToday() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export function parseDate(value) {
  if (!value) return null
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function toISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function isoDateFromToday(offsetDays) {
  const d = startOfToday()
  d.setDate(d.getDate() + offsetDays)
  return toISODate(d)
}

// Whole days between today and the date. Negative = in the past.
export function daysFromToday(value) {
  const date = parseDate(value)
  return date ? Math.round((date - startOfToday()) / MS_PER_DAY) : null
}

export function formatShort(value) {
  const date = parseDate(value)
  if (!date) return ''
  const sameYear = date.getFullYear() === new Date().getFullYear()
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(date)
}

export function formatLong(date = new Date()) {
  return new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' }).format(date)
}

export function formatDateTime(ms) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(ms))
}

export function greeting(date = new Date()) {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

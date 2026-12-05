import { padTwoDigits } from '@/pages/tenant-downtimes/utils/downtimeDateRanges'

// Converts an ISO timestamp to a form value in UTC: yyyy-MM-ddTHH:mm:ss
export const toDatetimeLocalUTC = (isoString?: string): string => {
  const text = isoString?.trim()
  if (!text) {
    return ''
  }
  const date = new Date(text)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  return `${date.getUTCFullYear()}-${padTwoDigits(date.getUTCMonth() + 1)}-${padTwoDigits(date.getUTCDate())}T${padTwoDigits(date.getUTCHours())}:${padTwoDigits(date.getUTCMinutes())}:${padTwoDigits(date.getUTCSeconds())}`
}

// A form value has seconds when it is longer than yyyy-MM-ddTHH:mm
const hasSeconds = (value: string): boolean => value.length > 16

export const toApiTimestamp = (value: string): string => {
  if (!value) {
    return ''
  }
  return hasSeconds(value) ? `${value}Z` : `${value}:00Z`
}

export const getTodayPeriod = (): { start: string; end: string } => {
  const now = new Date()
  const day = `${now.getUTCFullYear()}-${padTwoDigits(now.getUTCMonth() + 1)}-${padTwoDigits(now.getUTCDate())}`
  return { start: `${day}T00:00:00`, end: `${day}T23:59:59` }
}

export const parseDatetimeLocalUTC = (value: string): number =>
  value ? Date.parse(toApiTimestamp(value)) : Number.NaN

export const isValidPeriod = (start: string, end: string): boolean => {
  const startMs = parseDatetimeLocalUTC(start)
  const endMs = parseDatetimeLocalUTC(end)
  return !Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs > startMs
}

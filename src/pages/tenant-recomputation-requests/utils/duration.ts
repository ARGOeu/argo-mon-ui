const minute = 60 * 1000
const hour = 60 * minute
const day = 24 * hour

const pluralize = (count: number, unit: string): string =>
  `${count} ${unit}${count === 1 ? '' : 's'}`

// Converts milliseconds to readable text, showing at most the two biggest
// non-zero units ("1 day 4 hours")
const formatDuration = (milliseconds: number): string => {
  if (!Number.isFinite(milliseconds) || milliseconds <= 0) {
    return ''
  }

  const days = Math.floor(milliseconds / day)
  const hours = Math.floor((milliseconds % day) / hour)
  const minutes = Math.floor((milliseconds % hour) / minute)

  const parts = [
    days > 0 ? pluralize(days, 'day') : '',
    hours > 0 ? pluralize(hours, 'hour') : '',
    minutes > 0 ? pluralize(minutes, 'minute') : '',
  ].filter(Boolean)

  return parts.length > 0 ? parts.slice(0, 2).join(' ') : 'Less than a minute'
}

export const formatPeriodDuration = (start: string, end: string): string =>
  formatDuration(Date.parse(end) - Date.parse(start))

import { toDatetimeLocalUTC } from './recomputationDates'
export interface ParsedDateTimeText {
  value: string
  error: string
  isComplete: boolean
}

export const dateTimeTextFormat = 'dd/mm/yyyy hh:mm:ss'

// The parts of the text in the order they are typed
const parts = [
  { length: 2, prefix: '', canPad: true },
  { length: 2, prefix: '/', canPad: true },
  { length: 4, prefix: '/', canPad: false },
  { length: 2, prefix: ' ', canPad: true },
  { length: 2, prefix: ':', canPad: true },
  { length: 2, prefix: ':', canPad: true },
]
const separators = ' /:.-'
const minYear = 1970

const textPattern = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})(?::(\d{2}))?$/
const valuePattern = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/
const isoPattern =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/

const toSecondsSuffix = (second?: string): string =>
  second ? `:${second}` : ''

const isValidDateTime = (match: RegExpExecArray): boolean => {
  const [day, month, year, hour, minute, second] = match
    .slice(1)
    .map((part) => Number(part ?? 0))
  const date = new Date(Date.UTC(year, month - 1, day, hour, minute, second))

  return (
    year >= minYear &&
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day &&
    date.getUTCHours() === hour &&
    date.getUTCMinutes() === minute &&
    date.getUTCSeconds() === second
  )
}

// Keeps only digits and separators and puts each one in its place, for example 01122026 becomes 01/12/2026
export const maskDateTimeText = (raw: string): string => {
  const typed = ['']

  for (const char of raw) {
    const index = typed.length - 1
    const { length, canPad } = parts[index]
    const isLastPart = index === parts.length - 1

    if (char >= '0' && char <= '9') {
      if (typed[index].length < length) {
        typed[index] += char
      } else if (!isLastPart) {
        typed.push(char)
      }
    } else if (
      separators.includes(char) &&
      !isLastPart &&
      typed[index] &&
      (canPad || typed[index].length === length)
    ) {
      typed[index] = typed[index].padStart(length, '0')
      typed.push('')
    }
  }

  return typed.map((digits, index) => parts[index].prefix + digits).join('')
}

export const formatDateTimeText = (value: string): string => {
  const match = valuePattern.exec(value)
  if (!match) {
    return ''
  }

  const [, year, month, day, hour, minute, second] = match
  return `${day}/${month}/${year} ${hour}:${minute}${toSecondsSuffix(second)}`
}

export const parseDateTimeText = (text: string): ParsedDateTimeText => {
  if (!text) {
    return { value: '', error: '', isComplete: false }
  }

  const match = textPattern.exec(text)
  if (!match) {
    return {
      value: '',
      error: `Use the format ${dateTimeTextFormat}`,
      isComplete: false,
    }
  }

  if (!isValidDateTime(match)) {
    return { value: '', error: 'Enter a valid date and time', isComplete: true }
  }

  const [, day, month, year, hour, minute, second] = match
  return {
    value: `${year}-${month}-${day}T${hour}:${minute}${toSecondsSuffix(second)}`,
    error: '',
    isComplete: true,
  }
}

export const formatApiDateTime = (value?: string): string => {
  const isoText = (value ?? '')
    .trim()
    .replace(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2})$/, '$1T$2Z')

  return formatDateTimeText(toDatetimeLocalUTC(isoText))
}

// Reads a pasted ISO date or date and time as dd/mm/yyyy hh:mm[:ss] in UTC
export const normalizePastedDateTime = (raw: string): string | null => {
  const match = isoPattern.exec(raw.trim())
  if (!match) {
    return null
  }

  const [, year, month, day, hour, minute, second, offset = 'Z'] = match
  if (!hour) {
    return `${day}/${month}/${year}`
  }

  const utc = toDatetimeLocalUTC(
    `${year}-${month}-${day}T${hour}:${minute}:${second ?? '00'}${offset}`,
  )
  if (!utc) {
    return null
  }

  const text = formatDateTimeText(utc)
  return second === undefined ? text.slice(0, -3) : text
}

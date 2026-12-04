import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CalendarDaysIcon } from '@heroicons/react/16/solid'
import IconButton from '@/components/IconButton'
import {
  dateTimeTextFormat,
  formatDateTimeText,
  maskDateTimeText,
  normalizePastedDateTime,
  parseDateTimeText,
} from './utils/dateTimeText'

interface DateTimeInputProps {
  id: string
  name?: string
  value: string
  error?: string
  disabled?: boolean
  onChange?: (value: string) => void
}

const canOpenCalendar =
  typeof HTMLInputElement !== 'undefined' &&
  'showPicker' in HTMLInputElement.prototype

const countDigits = (text: string): number => text.replace(/\D/g, '').length

const getCaretAfterDigits = (text: string, count: number): number => {
  if (count === 0) {
    return 0
  }
  let seen = 0
  for (let index = 0; index < text.length; index++) {
    if (text[index] >= '0' && text[index] <= '9') {
      seen++
      if (seen === count) {
        return index + 1
      }
    }
  }
  return text.length
}

const DateTimeInput = ({
  id,
  name,
  value,
  error,
  disabled = false,
  onChange,
}: DateTimeInputProps) => {
  const hasCalendar = canOpenCalendar && !disabled
  const [text, setText] = useState(() => formatDateTimeText(value))
  const [isTouched, setIsTouched] = useState(false)
  // Counts the requests to move the caret, so every request is followed by a render
  const [, setCaretRequests] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const calendarRef = useRef<HTMLInputElement>(null)
  const caretRef = useRef<number | null>(null)

  useEffect(() => {
    setText((current) =>
      parseDateTimeText(current).value === value
        ? current
        : formatDateTimeText(value),
    )
  }, [value])

  useLayoutEffect(() => {
    if (caretRef.current !== null) {
      inputRef.current?.setSelectionRange(caretRef.current, caretRef.current)
      caretRef.current = null
    }
  })

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value
    const inputType = (e.nativeEvent as InputEvent).inputType
    const isPaste =
      inputType === 'insertFromPaste' || inputType === 'insertFromDrop'
    const next =
      (isPaste ? normalizePastedDateTime(raw) : null) ?? maskDateTimeText(raw)

    if (next !== raw) {
      const caret = e.target.selectionStart ?? raw.length
      caretRef.current =
        caret >= raw.length
          ? next.length
          : getCaretAfterDigits(next, countDigits(raw.slice(0, caret)))
      setCaretRequests((count) => count + 1)
    }

    setText(next)
    const nextValue = parseDateTimeText(next).value
    if (nextValue !== value) {
      onChange?.(nextValue)
    }
  }

  const handleCalendarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      setText(formatDateTimeText(e.target.value))
      onChange?.(e.target.value)
    }
  }

  const handleCalendarOpen = () => {
    try {
      calendarRef.current?.showPicker()
    } catch {
      // The calendar could not open
    }
  }

  const parsed = parseDateTimeText(text)
  const shownError =
    text === ''
      ? (error ?? '')
      : parsed.isComplete
        ? parsed.error || (error ?? '')
        : isTouched
          ? parsed.error
          : ''

  return (
    <div>
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={dateTimeTextFormat}
          value={text}
          disabled={disabled}
          onChange={handleTextChange}
          onBlur={() => setIsTouched(true)}
          aria-invalid={!!shownError}
          aria-describedby={shownError ? `${id}-error` : undefined}
          className={`w-full ${hasCalendar ? 'pr-10' : ''}`}
        />
        {hasCalendar && (
          <>
            <input
              ref={calendarRef}
              type="datetime-local"
              tabIndex={-1}
              aria-hidden="true"
              value={value}
              onChange={handleCalendarChange}
              className="absolute inset-x-0 bottom-0 h-px p-0 border-0 opacity-0 pointer-events-none"
            />
            <div className="absolute inset-y-0 right-1 flex items-center">
              <IconButton
                icon={<CalendarDaysIcon className="size-4" />}
                label="Open calendar"
                onClick={handleCalendarOpen}
                className="text-muted hover:bg-surface-strong max-xl:tooltip-left"
              />
            </div>
          </>
        )}
      </div>
      {shownError && (
        <p id={`${id}-error`} className="text-red-600 text-sm mt-1">
          {shownError}
        </p>
      )}
    </div>
  )
}

export default DateTimeInput

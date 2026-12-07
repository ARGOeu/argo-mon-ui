import { useMemo } from 'react'
import MultiSelectDropdown from '@/components/MultiSelectDropdown'

interface ElementMultiSelectProps {
  label: string
  value: string[]
  values: string[]
  placeholder: string
  disabled?: boolean
  getLabel?: (value: string) => string
  onChange: (value: string[]) => void
}

const keepValue = (value: string): string => value

const lockedClass =
  'pointer-events-none [&_button]:hidden [&_.opacity-70]:opacity-100 [&_span.rounded-full]:bg-line [&_span.rounded-full]:pr-2.5'

const ElementMultiSelect = ({
  label,
  value,
  values,
  placeholder,
  disabled = false,
  getLabel = keepValue,
  onChange,
}: ElementMultiSelectProps) => {
  const options = useMemo(() => {
    const offered = new Set(values)
    return [...value.filter((item) => !offered.has(item)), ...values].map(
      (item) => ({ value: item, label: getLabel(item) }),
    )
  }, [value, values, getLabel])

  const handleChange = (next: string[]) => {
    if (!disabled) {
      onChange(next)
    }
  }

  return (
    <div className={`flex flex-col min-w-0 ${disabled ? lockedClass : ''}`}>
      <label className="text-sm font-medium text-body mb-1">{label}</label>
      <MultiSelectDropdown
        value={value}
        onChange={handleChange}
        options={options}
        placeholder={placeholder}
        disabled={disabled}
        searchable
      />
    </div>
  )
}

export default ElementMultiSelect

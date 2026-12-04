import { useMemo } from 'react'
import MultiSelectDropdown from '@/components/MultiSelectDropdown'

interface ElementMultiSelectProps {
  label: string
  value: string[]
  values: string[]
  placeholder: string
  disabled?: boolean
  onChange: (value: string[]) => void
}

const ElementMultiSelect = ({
  label,
  value,
  values,
  placeholder,
  disabled = false,
  onChange,
}: ElementMultiSelectProps) => {
  const options = useMemo(() => {
    const offered = new Set(values)
    return [...value.filter((item) => !offered.has(item)), ...values].map(
      (item) => ({ value: item, label: item }),
    )
  }, [value, values])

  const handleChange = (next: string[]) => {
    if (!disabled) {
      onChange(next)
    }
  }

  return (
    <div
      className={`flex flex-col min-w-0 ${disabled ? 'pointer-events-none' : ''}`}
    >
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

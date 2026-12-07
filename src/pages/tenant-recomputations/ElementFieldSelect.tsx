import SelectDropdown from '@/components/SelectDropdown'

interface ElementFieldSelectProps {
  label: string
  value: string
  values: string[]
  anyLabel?: string
  placeholder?: string
  required?: boolean
  disabled?: boolean
  onChange: (value: string) => void
}

const lockedClass =
  'pointer-events-none [&_input]:opacity-100 [&_input]:text-body [&_input]:pr-3 [&_svg]:hidden'

const ElementFieldSelect = ({
  label,
  value,
  values,
  anyLabel,
  placeholder,
  required = false,
  disabled = false,
  onChange,
}: ElementFieldSelectProps) => {
  const allValues =
    value && !values.includes(value) ? [value, ...values] : values

  const options = [
    ...(anyLabel ? [{ value: '', label: anyLabel }] : []),
    ...allValues.map((item) => ({ value: item, label: item })),
  ]

  return (
    <div className={`flex flex-col min-w-0 ${disabled ? lockedClass : ''}`}>
      <label className="text-sm font-medium text-body mb-1">
        {label} {required && <span className="required">*</span>}
      </label>
      <SelectDropdown
        value={value}
        onChange={onChange}
        options={options}
        placeholder={placeholder}
        disabled={disabled}
        searchable
      />
    </div>
  )
}

export default ElementFieldSelect

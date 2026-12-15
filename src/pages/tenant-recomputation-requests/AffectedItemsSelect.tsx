import { useMemo } from 'react'
import MultiSelectDropdown from '@/components/MultiSelectDropdown'
import { fromItemKey, getItemLabel } from './utils/affectedItems'
import type { SelectOption } from '@/components/SelectDropdown'

interface AffectedItemsSelectProps {
  value: string[]
  offered: string[]
  placeholder: string
  disabled: boolean
  onChange: (value: string[]) => void
}

const servicesTitle: SelectOption = {
  value: 'title-services',
  label: 'Services',
  disabled: true,
}

const hostnamesTitle: SelectOption = {
  value: 'title-hostnames',
  label: 'Hostnames',
  disabled: true,
}

const toOption = (key: string): SelectOption => ({
  value: key,
  label: getItemLabel(key),
})

const AffectedItemsSelect = ({
  value,
  offered,
  placeholder,
  disabled,
  onChange,
}: AffectedItemsSelectProps) => {
  const options = useMemo(() => {
    const offeredSet = new Set(offered)
    const keys = [...value.filter((key) => !offeredSet.has(key)), ...offered]
    const services = keys
      .filter((key) => !fromItemKey(key).hostname)
      .map(toOption)
    const hostnames = keys
      .filter((key) => fromItemKey(key).hostname)
      .map(toOption)
    return [
      ...(services.length > 0 ? [servicesTitle, ...services] : []),
      ...(hostnames.length > 0 ? [hostnamesTitle, ...hostnames] : []),
    ]
  }, [value, offered])

  return (
    <MultiSelectDropdown
      value={value}
      onChange={onChange}
      options={options}
      placeholder={placeholder}
      disabled={disabled}
      searchable
    />
  )
}

export default AffectedItemsSelect

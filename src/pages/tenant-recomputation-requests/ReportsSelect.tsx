import { useMemo } from 'react'
import MultiSelectDropdown from '@/components/MultiSelectDropdown'
import type { ReportListItem } from '@/types/tenants'

export type ReportChoice = Pick<ReportListItem, 'id' | 'name'> &
  Partial<Pick<ReportListItem, 'disabled'>>

interface ReportsSelectProps {
  reports: ReportChoice[]
  value: string[]
  onChange: (value: string[]) => void
}

const searchableFrom = 5

const ReportsSelect = ({ reports, value, onChange }: ReportsSelectProps) => {
  const options = useMemo(
    () =>
      reports.map((report) => ({
        value: report.id,
        label: report.disabled ? `${report.name} (disabled)` : report.name,
      })),
    [reports],
  )

  return (
    <MultiSelectDropdown
      value={value}
      onChange={onChange}
      options={options}
      placeholder={reports.length === 0 ? 'No reports' : 'Choose reports'}
      disabled={reports.length === 0}
      searchable={reports.length >= searchableFrom}
    />
  )
}

export default ReportsSelect

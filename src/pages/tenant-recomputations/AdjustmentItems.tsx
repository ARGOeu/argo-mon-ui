import { stripIdSuffix } from '@/utils/cleanup'
import { getStatusClass } from '@/utils/status'
import Badge from '@/components/Badge'
import DataTable, { tdBase, thBase } from '@/components/DataTable'
import FilterableList from './FilterableList'
import { formatApiDateTime } from './utils/dateTimeText'
import type { ReactNode } from 'react'
import type { Recomputation } from '@/types/recomputations'
import type { AdjustmentCategory } from './utils/recomputationForm'

interface AdjustmentItemsProps {
  category: AdjustmentCategory
  recomputation: Recomputation
}

interface ItemsTableProps {
  headers: string[]
  children: ReactNode
}

const ItemsTable = ({ headers, children }: ItemsTableProps) => (
  <DataTable tableClassName="min-w-160">
    <thead className="bg-surface-strong border-b border-line">
      <tr>
        {headers.map((header) => (
          <th key={header} className={thBase}>
            {header}
          </th>
        ))}
      </tr>
    </thead>
    <tbody className="divide-y divide-gray-100">{children}</tbody>
  </DataTable>
)

const scopeValue = (value?: string): ReactNode =>
  value || <span className="text-subtle italic">Any</span>

const filterText = (item: object): string => Object.values(item).join(' ')

const AdjustmentItems = ({ category, recomputation }: AdjustmentItemsProps) => {
  if (category === 'groups') {
    const rows = (recomputation.exclude ?? []).map((group, index) => ({
      text: group,
      node: (
        <Badge
          key={`${group}-${index}`}
          size="sm"
          className="max-w-full bg-surface-strong text-body"
        >
          <span className="truncate" title={group}>
            {group}
          </span>
        </Badge>
      ),
    }))

    return (
      <FilterableList rows={rows}>
        {(badges) => <div className="flex flex-wrap gap-1.5">{badges}</div>}
      </FilterableList>
    )
  }

  if (category === 'nodes') {
    const rows = (recomputation.exclude_monitoring_source ?? []).map(
      (source, index) => ({
        text: filterText(source),
        node: (
          <tr key={`${source.host}-${index}`}>
            <td className={`${tdBase} break-all`}>{source.host}</td>
            <td className={`${tdBase} whitespace-nowrap`}>
              {formatApiDateTime(source.start_time)}
            </td>
            <td className={`${tdBase} whitespace-nowrap`}>
              {formatApiDateTime(source.end_time)}
            </td>
          </tr>
        ),
      }),
    )

    return (
      <FilterableList rows={rows}>
        {(tableRows) => (
          <ItemsTable headers={['Monitoring node', 'From (UTC)', 'To (UTC)']}>
            {tableRows}
          </ItemsTable>
        )}
      </FilterableList>
    )
  }

  if (category === 'checks') {
    const rows = (recomputation.exclude_metrics ?? []).map((check, index) => ({
      text: filterText(check),
      node: (
        <tr key={`${check.metric}-${index}`}>
          <td className={`${tdBase} break-words`}>{check.metric}</td>
          <td className={tdBase}>{scopeValue(check.group)}</td>
          <td className={tdBase}>{scopeValue(check.service)}</td>
          <td className={`${tdBase} break-all`}>
            {scopeValue(check.hostname && stripIdSuffix(check.hostname))}
          </td>
        </tr>
      ),
    }))

    return (
      <FilterableList rows={rows}>
        {(tableRows) => (
          <ItemsTable headers={['Metric', 'Group', 'Service', 'Hostname']}>
            {tableRows}
          </ItemsTable>
        )}
      </FilterableList>
    )
  }

  const rows = (recomputation.applied_status_changes ?? []).map(
    (change, index) => ({
      text: filterText(change),
      node: (
        <tr key={`${change.state}-${index}`}>
          <td className={tdBase}>
            <span className="inline-flex items-center gap-2 text-xs font-semibold">
              <span
                className={`status ${getStatusClass(change.state)}`}
                aria-hidden="true"
              />
              {change.state}
            </span>
          </td>
          <td className={`${tdBase} break-words`}>
            {scopeValue(change.metric)}
          </td>
          <td className={tdBase}>{scopeValue(change.group)}</td>
          <td className={tdBase}>{scopeValue(change.service)}</td>
          <td className={`${tdBase} break-all`}>
            {scopeValue(change.hostname && stripIdSuffix(change.hostname))}
          </td>
        </tr>
      ),
    }),
  )

  return (
    <FilterableList rows={rows}>
      {(tableRows) => (
        <ItemsTable
          headers={['Status', 'Metric', 'Group', 'Service', 'Hostname']}
        >
          {tableRows}
        </ItemsTable>
      )}
    </FilterableList>
  )
}

export default AdjustmentItems

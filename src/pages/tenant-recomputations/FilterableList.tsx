import { useState } from 'react'
import SearchInput from '@/components/SearchInput'
import type { ReactNode } from 'react'

const collapsedCount = 10

interface FilterableRow {
  text: string
  node: ReactNode
}

interface FilterableListProps {
  rows: FilterableRow[]
  children: (visibleNodes: ReactNode[]) => ReactNode
}

const FilterableList = ({ rows, children }: FilterableListProps) => {
  const [query, setQuery] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)

  const isLong = rows.length > collapsedCount
  const normalizedQuery = query.trim().toLowerCase()
  const matches = normalizedQuery
    ? rows.filter((row) => row.text.toLowerCase().includes(normalizedQuery))
    : rows
  const visibleRows =
    isExpanded || normalizedQuery ? matches : matches.slice(0, collapsedCount)

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">
          {matches.length === rows.length
            ? `${rows.length} ${rows.length === 1 ? 'item' : 'items'}`
            : `${matches.length} of ${rows.length} items`}
        </p>
        {isLong && (
          <SearchInput
            value={query}
            onChange={setQuery}
            onClear={() => setQuery('')}
            placeholder="Filter items"
            className="!mb-0 w-full sm:w-64"
          />
        )}
      </div>

      {matches.length > 0 ? (
        children(visibleRows.map((row) => row.node))
      ) : (
        <p className="text-sm text-muted text-center mt-1">No results found</p>
      )}

      {isLong && !normalizedQuery && (
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="self-start text-sm font-medium text-brand hover:underline cursor-pointer"
        >
          {isExpanded ? 'Show fewer' : `Show all ${rows.length}`}
        </button>
      )}
    </div>
  )
}

export default FilterableList

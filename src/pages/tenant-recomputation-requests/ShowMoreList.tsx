import { useState } from 'react'
import type { ReactNode } from 'react'

interface ShowMoreListProps {
  items: ReactNode[]
  collapsedCount: number
  children: (visibleItems: ReactNode[]) => ReactNode
}

const ShowMoreList = ({
  items,
  collapsedCount,
  children,
}: ShowMoreListProps) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const isLong = items.length > collapsedCount

  return (
    <div className="flex flex-col gap-1.5">
      {children(isLong && !isExpanded ? items.slice(0, collapsedCount) : items)}
      {isLong && (
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="self-start text-sm font-medium text-brand hover:underline cursor-pointer"
        >
          {isExpanded ? 'Show fewer' : `Show all ${items.length}`}
        </button>
      )}
    </div>
  )
}

export default ShowMoreList

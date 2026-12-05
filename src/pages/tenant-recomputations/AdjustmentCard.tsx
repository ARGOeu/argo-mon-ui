import { useId } from 'react'
import type { ReactNode } from 'react'

interface AdjustmentCardProps {
  title: string
  description: string
  meta?: ReactNode
  addControl?: ReactNode
  children?: ReactNode
}

const AdjustmentCard = ({
  title,
  description,
  meta,
  addControl,
  children,
}: AdjustmentCardProps) => {
  const titleId = useId()

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className="flex flex-col gap-3 mt-1 pt-4 border-t border-line"
    >
      <div className="flex flex-wrap items-start gap-2">
        <div className="flex-1 min-w-60">
          <h3 id={titleId} className="text-sm font-semibold text-foreground">
            {title}
          </h3>
          <p className="section-description">{description}</p>
        </div>
        {meta}
      </div>
      {children}
      {addControl}
    </div>
  )
}

export default AdjustmentCard

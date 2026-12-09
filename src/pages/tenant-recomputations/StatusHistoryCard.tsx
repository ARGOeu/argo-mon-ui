import { recomputationStatusBadgeClass } from '@/utils/badges'
import Badge from '@/components/Badge'
import Card from '@/components/Card'
import { formatApiDateTime } from './utils/dateTimeText'
import type { ReactNode } from 'react'
import type { Recomputation } from '@/types/recomputations'

interface StatusHistoryCardProps {
  recomputation: Recomputation
}

interface TimelineItemProps {
  isLast: boolean
  isCurrent?: boolean
  children: ReactNode
}

const statusBadgeClass = (status: string): string =>
  `capitalize ${recomputationStatusBadgeClass[status] ?? 'bg-surface-strong text-muted'}`

const TimelineItem = ({
  isLast,
  isCurrent = false,
  children,
}: TimelineItemProps) => (
  <li className="flex gap-3">
    <div className="flex flex-col items-center">
      <span
        className={`mt-1.75 size-2.5 shrink-0 rounded-full ${
          isCurrent ? 'bg-brand ring-4 ring-brand-muted' : 'bg-line-strong'
        }`}
      />
      {!isLast && <span className="my-1.5 w-0.5 flex-1 bg-line" />}
    </div>
    <div className={`flex flex-col text-sm ${isLast ? '' : 'pb-4'}`}>
      {children}
    </div>
  </li>
)

const StatusHistoryCard = ({ recomputation }: StatusHistoryCardProps) => {
  const created = formatApiDateTime(recomputation.timestamp)

  const steps = recomputation.history ?? []

  return (
    <aside
      aria-label="Status history"
      className="xl:w-[clamp(24rem,35%,27.5rem)] @7xl:w-128 xl:shrink-0 xl:sticky xl:top-6"
    >
      <Card>
        <section className="flex flex-col gap-3 px-6 pt-4 pb-5">
          <h2 className="section-title">Status history</h2>

          <ol>
            <TimelineItem isLast={steps.length === 0}>
              <div className="flex h-6 items-center">
                <span className="font-medium text-foreground">Created</span>
              </div>
              <span className="tabular-nums text-muted">{created}</span>
            </TimelineItem>
            {steps.map((step, index) => {
              const isLast = index === steps.length - 1

              return (
                <TimelineItem
                  key={`${step.status}-${index}`}
                  isLast={isLast}
                  isCurrent={isLast}
                >
                  <div className="flex h-6 items-center gap-2">
                    <Badge className={statusBadgeClass(step.status)}>
                      {step.status}
                    </Badge>
                    {isLast && (
                      <span className="text-xs font-medium text-muted">
                        Current
                      </span>
                    )}
                  </div>
                  <span className="tabular-nums text-muted">
                    {formatApiDateTime(step.timestamp)}
                  </span>
                </TimelineItem>
              )
            })}
          </ol>
        </section>
      </Card>
    </aside>
  )
}

export default StatusHistoryCard

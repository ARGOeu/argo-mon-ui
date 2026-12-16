import { recomputationRequestStatusBadgeClass } from '@/utils/badges'
import Badge from '@/components/Badge'
import Card from '@/components/Card'
import { formatApiDateTime } from '@/pages/tenant-recomputations/utils/dateTimeText'
import { getStatusLabel } from './utils/requestStatus'
import type { ReactNode } from 'react'
import type { RecomputationRequest } from '@/types/recomputationRequests'

interface RequestTimelineCardProps {
  request: RecomputationRequest
}

interface TimelineItemProps {
  isLast: boolean
  isCurrent?: boolean
  children: ReactNode
}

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

const RequestTimelineCard = ({ request }: RequestTimelineCardProps) => {
  const steps = [...request.activities].sort((a, b) =>
    a.created_at.localeCompare(b.created_at),
  )

  return (
    <aside
      aria-label="Status timeline"
      className="xl:w-[clamp(22rem,32%,26rem)] xl:shrink-0 xl:sticky xl:top-6"
    >
      <Card>
        <section className="flex flex-col gap-3 px-6 pt-4 pb-5">
          <h2 className="section-title">Status timeline</h2>

          <ol>
            {steps.map((step, index) => {
              const isLast = index === steps.length - 1

              return (
                <TimelineItem
                  key={`${step.new_status}-${step.created_at}`}
                  isLast={isLast}
                  isCurrent={isLast}
                >
                  <div className="flex h-6 items-center gap-2">
                    <Badge
                      className={
                        recomputationRequestStatusBadgeClass[step.new_status]
                      }
                    >
                      {getStatusLabel(step.new_status)}
                    </Badge>
                    {isLast && (
                      <span className="text-xs font-medium text-muted">
                        Current
                      </span>
                    )}
                  </div>
                  <span className="tabular-nums text-muted">
                    {formatApiDateTime(step.created_at)}
                  </span>
                  {step.changed_by && (
                    <span className="text-muted">by {step.changed_by}</span>
                  )}
                  {step.status_description && (
                    <p
                      title={step.status_description}
                      className="mt-1 line-clamp-3 whitespace-pre-wrap break-words text-body"
                    >
                      {step.status_description}
                    </p>
                  )}
                </TimelineItem>
              )
            })}
          </ol>
        </section>
      </Card>
    </aside>
  )
}

export default RequestTimelineCard

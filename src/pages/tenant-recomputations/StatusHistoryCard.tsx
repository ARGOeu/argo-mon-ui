import { recomputationStatusBadgeClass } from '@/utils/badges'
import Badge from '@/components/Badge'
import Card from '@/components/Card'
import { formatApiDateTime } from './utils/dateTimeText'
import type { Recomputation } from '@/types/recomputations'

interface StatusHistoryCardProps {
  recomputation: Recomputation
}

const statusBadgeClass = (status: string): string =>
  `capitalize ${recomputationStatusBadgeClass[status] ?? 'bg-surface-strong text-muted'}`

const rowClass = 'grid grid-cols-[6.5rem_1fr] items-center gap-2 text-sm'

const StatusHistoryCard = ({ recomputation }: StatusHistoryCardProps) => {
  const created = formatApiDateTime(recomputation.timestamp)

  const steps = (recomputation.history ?? []).filter(
    (step) =>
      !(
        step.status === 'pending' &&
        formatApiDateTime(step.timestamp) === created
      ),
  )

  return (
    <aside
      aria-label="Status history"
      className="xl:w-[clamp(24rem,35%,27.5rem)] @7xl:w-128 xl:shrink-0 xl:sticky xl:top-6"
    >
      <Card>
        <section className="flex flex-col gap-2 px-6 pt-4 pb-5">
          <h2 className="section-title">Status history</h2>

          <ol className="flex flex-col gap-2.5">
            <li className={rowClass}>
              <span className="text-muted">Current status</span>
              <span>
                <Badge className={statusBadgeClass(recomputation.status)}>
                  {recomputation.status}
                </Badge>
              </span>
            </li>
            <li className={rowClass}>
              <span className="text-muted">Created</span>
              <span className="tabular-nums text-body">{created}</span>
            </li>
            {steps.map((step, index) => (
              <li key={`${step.status}-${index}`} className={rowClass}>
                <span>
                  <Badge className={statusBadgeClass(step.status)}>
                    {step.status}
                  </Badge>
                </span>
                <span className="tabular-nums text-body">
                  {formatApiDateTime(step.timestamp)}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </Card>
    </aside>
  )
}

export default StatusHistoryCard

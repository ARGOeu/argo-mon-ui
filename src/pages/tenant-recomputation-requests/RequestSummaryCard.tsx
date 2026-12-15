import Badge from '@/components/Badge'
import Card from '@/components/Card'
import DetailField from '@/pages/tenant-recomputations/DetailField'
import { formatApiDateTime } from '@/pages/tenant-recomputations/utils/dateTimeText'
import { getItemLabel, toItemKey } from './utils/affectedItems'
import { formatPeriodDuration } from './utils/duration'
import type { ReactNode } from 'react'
import type { RecomputationRequest } from '@/types/recomputationRequests'

interface RequestSummaryCardProps {
  request: RecomputationRequest
  reportNames: string[]
}

interface ChipListProps {
  items: string[]
  emptyText: string
}

const ChipList = ({ items, emptyText }: ChipListProps): ReactNode =>
  items.length === 0 ? (
    <span className="text-muted">{emptyText}</span>
  ) : (
    <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto">
      {items.map((item) => (
        <Badge
          key={item}
          size="sm"
          className="max-w-full bg-white border border-line text-body"
        >
          <span className="truncate" title={item}>
            {item}
          </span>
        </Badge>
      ))}
    </div>
  )

const RequestSummaryCard = ({
  request,
  reportNames,
}: RequestSummaryCardProps) => {
  const duration = formatPeriodDuration(
    request.period_start,
    request.period_end,
  )
  const wasUpdated = request.updated_at !== request.created_at

  const affectedItemLabels = Array.from(
    new Set(
      request.affected_items.map((item) => getItemLabel(toItemKey(item))),
    ),
  )

  return (
    <Card>
      <section className="flex flex-col gap-2 px-6 pt-4 pb-5">
        <DetailField label="Problem description" multiline>
          {request.description}
        </DetailField>
        <DetailField label="Reports">
          <ChipList items={reportNames} emptyText="No reports" />
        </DetailField>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <DetailField label="Period start (UTC)">
            {formatApiDateTime(request.period_start)}
          </DetailField>
          <DetailField label="Period end (UTC)">
            {formatApiDateTime(request.period_end)}
          </DetailField>
        </div>
        {duration && (
          <p className="text-xs text-muted -mt-1">Duration: {duration}</p>
        )}
        <DetailField label="Affected services and hostnames">
          <ChipList items={affectedItemLabels} emptyText="None" />
        </DetailField>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <DetailField label="Requester name">
            {request.requester_name}
          </DetailField>
          <DetailField label="Requester email">
            {request.requester_email}
          </DetailField>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <DetailField label="Submitted (UTC)">
            {formatApiDateTime(request.created_at)}
          </DetailField>
          {wasUpdated && (
            <DetailField label="Last updated (UTC)">
              {formatApiDateTime(request.updated_at)}
              {request.updated_by && (
                <span className="text-muted"> by {request.updated_by}</span>
              )}
            </DetailField>
          )}
        </div>
      </section>
    </Card>
  )
}

export default RequestSummaryCard

import { useAuth } from '@/auth/useAuth'
import Badge from '@/components/Badge'
import Card from '@/components/Card'
import ClampedText from '@/components/ClampedText'
import DetailField from '@/pages/tenant-recomputations/DetailField'
import { formatApiDateTime } from '@/pages/tenant-recomputations/utils/dateTimeText'
import { getItemLabel, toItemKey } from './utils/affectedItems'
import LinkedRecomputations from './LinkedRecomputations'
import ShowMoreList from './ShowMoreList'
import { formatPeriodDuration } from './utils/duration'
import type { ReactNode } from 'react'
import type { RecomputationRequest } from '@/types/recomputationRequests'

const collapsedChipCount = 10

interface RequestSummaryCardProps {
  tenantId: string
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
    <ShowMoreList
      items={items.map((item) => (
        <Badge
          key={item}
          size="sm"
          className="max-w-full bg-surface-strong text-body"
        >
          <span className="truncate" title={item}>
            {item}
          </span>
        </Badge>
      ))}
      collapsedCount={collapsedChipCount}
    >
      {(visibleItems) => (
        <div className="flex flex-wrap gap-2">{visibleItems}</div>
      )}
    </ShowMoreList>
  )

const RequestSummaryCard = ({
  tenantId,
  request,
  reportNames,
}: RequestSummaryCardProps) => {
  const { isSuperAdmin } = useAuth()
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
      <section className="flex flex-col gap-3 px-6 pt-5 pb-6">
        <DetailField label="Problem description">
          <ClampedText
            text={request.description}
            lines={4}
            className="whitespace-pre-wrap"
          />
        </DetailField>
        <DetailField label="Reports">
          <ChipList items={reportNames} emptyText="No reports" />
        </DetailField>
        <div className="flex flex-col gap-1.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            <DetailField label="Period start (UTC)">
              {formatApiDateTime(request.period_start)}
            </DetailField>
            <DetailField label="Period end (UTC)">
              {formatApiDateTime(request.period_end)}
            </DetailField>
          </div>
          {duration && (
            <p className="text-xs text-muted">Duration: {duration}</p>
          )}
        </div>
        <DetailField label="Affected services and hostnames">
          <ChipList items={affectedItemLabels} emptyText="None" />
        </DetailField>
        {isSuperAdmin && (
          <DetailField label="Associated recomputations">
            <LinkedRecomputations
              tenantId={tenantId}
              recomputationIds={request.recomputation_definition_ids ?? []}
            />
          </DetailField>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
          <DetailField label="Requester name">
            {request.requester_name}
          </DetailField>
          <DetailField label="Requester email">
            {request.requester_email}
          </DetailField>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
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

import { useParams } from 'react-router-dom'
import { useGetRecomputationRequest } from '@/hooks/useRecomputationRequests'
import ArrowLink from '@/components/ArrowLink'
import Card from '@/components/Card'
import ClampedText from '@/components/ClampedText'
import DetailField from './DetailField'
import { formatApiDateTime } from './utils/dateTimeText'
import { getRequestLabel } from './utils/requestLabel'
import type { Recomputation } from '@/types/recomputations'

interface RecomputationSummaryCardProps {
  recomputation: Recomputation
}

const RecomputationSummaryCard = ({
  recomputation,
}: RecomputationSummaryCardProps) => {
  const { id: tenantId } = useParams<{ id: string }>()
  const requestId = recomputation.recomputation_request_id ?? ''
  const { data: request } = useGetRecomputationRequest(
    tenantId ?? '',
    requestId,
    !!requestId,
  )

  return (
    <Card>
      <section className="flex flex-col gap-3 px-6 pt-4 pb-6">
        <h2 className="section-title">Recomputation details</h2>

        <DetailField label="Report">{recomputation.report}</DetailField>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
          <DetailField label="Period start (UTC)">
            {formatApiDateTime(recomputation.start_time)}
          </DetailField>
          <DetailField label="Period end (UTC)">
            {formatApiDateTime(recomputation.end_time)}
          </DetailField>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
          <DetailField label="Requester name">
            {recomputation.requester_name}
          </DetailField>
          <DetailField label="Requester email">
            {recomputation.requester_email}
          </DetailField>
        </div>
        <DetailField label="Reason">
          <ClampedText
            text={recomputation.reason}
            lines={4}
            className="whitespace-pre-wrap"
          />
        </DetailField>
        <DetailField label="Associated request">
          {requestId ? (
            <ArrowLink
              to={`/tenants/${tenantId}/recomputations/requests/${requestId}`}
            >
              {request ? getRequestLabel(request) : requestId}
            </ArrowLink>
          ) : (
            <span className="text-muted">None</span>
          )}
        </DetailField>
      </section>
    </Card>
  )
}

export default RecomputationSummaryCard

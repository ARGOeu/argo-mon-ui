import Card from '@/components/Card'
import DetailField from './DetailField'
import { formatApiDateTime } from './utils/dateTimeText'
import type { Recomputation } from '@/types/recomputations'

interface RecomputationSummaryCardProps {
  recomputation: Recomputation
}

const RecomputationSummaryCard = ({
  recomputation,
}: RecomputationSummaryCardProps) => (
  <Card>
    <section className="flex flex-col gap-2 px-6 pt-4 pb-5">
      <h2 className="section-title">Recomputation details</h2>

      <DetailField label="Report">{recomputation.report}</DetailField>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <DetailField label="Period start (UTC)">
          {formatApiDateTime(recomputation.start_time)}
        </DetailField>
        <DetailField label="Period end (UTC)">
          {formatApiDateTime(recomputation.end_time)}
        </DetailField>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <DetailField label="Requester name">
          {recomputation.requester_name}
        </DetailField>
        <DetailField label="Requester email">
          {recomputation.requester_email}
        </DetailField>
      </div>
      <DetailField label="Reason" multiline>
        {recomputation.reason}
      </DetailField>
    </section>
  </Card>
)

export default RecomputationSummaryCard

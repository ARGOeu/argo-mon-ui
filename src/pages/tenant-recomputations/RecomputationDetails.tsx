import { useState } from 'react'
import { useGetRecomputation } from '@/hooks/useRecomputations'
import { recomputationStatusBadgeClass } from '@/utils/badges'
import { useParams } from 'react-router-dom'
import Badge from '@/components/Badge'
import Button from '@/components/Button'
import ErrorDisplay from '@/components/ErrorDisplay'
import LoadingSpinner from '@/components/LoadingSpinner'
import PageHeader from '@/components/PageHeader'
import AdjustmentSummaryCard from './AdjustmentSummaryCard'
import ChangeStatusDialog from './ChangeStatusDialog'
import RecomputationSummaryCard from './RecomputationSummaryCard'
import StatusHistoryCard from './StatusHistoryCard'

const RecomputationDetails = () => {
  const { id: tenantId, recomputationId } = useParams<{
    id: string
    recomputationId: string
  }>()
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)

  const {
    data: recomputation,
    isLoading,
    error,
  } = useGetRecomputation(tenantId ?? '', recomputationId ?? '')

  const listPath = `/tenants/${tenantId}/recomputations`

  return (
    <div className="page-container mb-8">
      {statusDialogOpen && recomputation && (
        <ChangeStatusDialog
          tenantId={tenantId ?? ''}
          recomputation={recomputation}
          onClose={() => setStatusDialogOpen(false)}
        />
      )}

      <PageHeader
        className="flex-wrap gap-3 !items-end"
        title={
          <span className="inline-flex items-center gap-3">
            Recomputation details
            {recomputation && (
              <Badge
                size="lg"
                className={`capitalize ${recomputationStatusBadgeClass[recomputation.status] ?? ''}`}
              >
                {recomputation.status}
              </Badge>
            )}
          </span>
        }
        subtitle="Review what was recalculated and how it progressed"
        navigateTo={{ label: 'Back to recomputations', to: listPath }}
      >
        {recomputation && (
          <>
            <Button
              variant="outline-secondary"
              size="md"
              onClick={() => setStatusDialogOpen(true)}
            >
              Change status
            </Button>
            <Button
              variant="outline-secondary"
              size="md"
              href={`${listPath}/${recomputationId}/edit`}
            >
              Edit
            </Button>
          </>
        )}
      </PageHeader>

      {isLoading ? (
        <div className="loading-container">
          <LoadingSpinner size="md" />
        </div>
      ) : error ? (
        <div className="mt-6">
          <ErrorDisplay error={error} context="recomputation" />
        </div>
      ) : (
        recomputation && (
          <div className="@container mt-4">
            <div className="flex flex-col xl:flex-row xl:items-start gap-6 @7xl:gap-12 @[84rem]:gap-16">
              <div className="flex flex-col gap-5 flex-1 min-w-0 @7xl:max-w-5xl">
                <RecomputationSummaryCard recomputation={recomputation} />
                <AdjustmentSummaryCard recomputation={recomputation} />
              </div>
              <StatusHistoryCard recomputation={recomputation} />
            </div>
          </div>
        )
      )}
    </div>
  )
}

export default RecomputationDetails

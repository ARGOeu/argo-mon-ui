import { useEffect, useState } from 'react'
import { useGetRecomputationRequest } from '@/hooks/useRecomputationRequests'
import { useGetTenantReports } from '@/hooks/useTenants'
import { recomputationRequestStatusBadgeClass } from '@/utils/badges'
import { isNotFoundError } from '@/utils/isNotFoundError'
import { useLocation, useParams } from 'react-router-dom'
import Badge from '@/components/Badge'
import Button from '@/components/Button'
import ErrorDisplay from '@/components/ErrorDisplay'
import LoadingSpinner from '@/components/LoadingSpinner'
import NotFoundMessage from '@/components/NotFoundMessage'
import PageHeader from '@/components/PageHeader'
import { formatApiDateTime } from '@/pages/tenant-recomputations/utils/dateTimeText'
import ChangeRequestStatusDialog from './ChangeRequestStatusDialog'
import RequestCommentsCard from './RequestCommentsCard'
import RequestSummaryCard from './RequestSummaryCard'
import RequestTimelineCard from './RequestTimelineCard'
import { useRequestPermissions } from './useRequestPermissions'
import { getStatusLabel } from './utils/requestStatus'

const RecomputationRequestDetails = () => {
  const { id: tenantId, requestId } = useParams<{
    id: string
    requestId: string
  }>()
  const { canManage } = useRequestPermissions()
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)

  const {
    data: request,
    isLoading,
    error,
  } = useGetRecomputationRequest(tenantId ?? '', requestId ?? '')
  const { data: reports } = useGetTenantReports(tenantId ?? '')
  const { hash } = useLocation()
  const isRequestLoaded = !!request

  useEffect(() => {
    if (hash === '#comments' && isRequestLoaded) {
      document.getElementById('comments')?.scrollIntoView({ block: 'start' })
    }
  }, [hash, isRequestLoaded])

  const listPath = `/tenants/${tenantId}/recomputations/requests`
  const reportNames = (request?.report_ids ?? []).map(
    (id) => reports?.find((report) => report.id === id)?.name ?? id,
  )

  return (
    <div className="page-container mb-8">
      {statusDialogOpen && request && (
        <ChangeRequestStatusDialog
          tenantId={tenantId ?? ''}
          request={request}
          onClose={() => setStatusDialogOpen(false)}
        />
      )}

      <PageHeader
        className="flex-wrap gap-3 !items-end"
        title={
          <span className="inline-flex items-center gap-3">
            Recomputation request
            {request && (
              <Badge
                size="lg"
                className={recomputationRequestStatusBadgeClass[request.status]}
              >
                {getStatusLabel(request.status)}
              </Badge>
            )}
          </span>
        }
        subtitle={
          request
            ? `Reported by ${request.requester_name} on ${formatApiDateTime(request.created_at)} (UTC)`
            : 'Follow the progress of the request'
        }
        navigateTo={{ label: 'Back to requests', to: listPath }}
      >
        {request && canManage && (
          <Button
            variant="outline-primary"
            size="md"
            onClick={() => setStatusDialogOpen(true)}
          >
            Change status
          </Button>
        )}
      </PageHeader>

      {isLoading ? (
        <div className="loading-container">
          <LoadingSpinner size="md" />
        </div>
      ) : isNotFoundError(error) ? (
        <NotFoundMessage message="Recomputation request not found" />
      ) : error ? (
        <div className="mt-6">
          <ErrorDisplay error={error} context="request" />
        </div>
      ) : (
        request && (
          <div className="@container mt-4">
            <div className="flex flex-col xl:flex-row xl:items-start gap-6 @7xl:gap-12 @[84rem]:gap-16 @[90rem]:gap-24">
              <div className="flex flex-col gap-5 flex-1 min-w-0">
                <RequestSummaryCard
                  tenantId={tenantId ?? ''}
                  request={request}
                  reportNames={reportNames}
                />
                <RequestCommentsCard
                  tenantId={tenantId ?? ''}
                  request={request}
                />
              </div>
              <RequestTimelineCard request={request} />
            </div>
          </div>
        )
      )}
    </div>
  )
}

export default RecomputationRequestDetails

import { useEffect, useRef, useState } from 'react'
import {
  useDeleteRecomputationRequestMutation,
  useGetRecomputationRequests,
} from '@/hooks/useRecomputationRequests'
import { useGetTenantReports } from '@/hooks/useTenants'
import { useAuth } from '@/auth/useAuth'
import { useParams } from 'react-router-dom'
import { toast } from 'sonner'
import Button from '@/components/Button'
import ConfirmDialog from '@/components/ConfirmDialog'
import DataTable, { SortableColumnHeader, thBase } from '@/components/DataTable'
import ErrorDisplay from '@/components/ErrorDisplay'
import LoadingSpinner from '@/components/LoadingSpinner'
import PageHeader from '@/components/PageHeader'
import Pagination from '@/components/Pagination'
import SearchInput from '@/components/SearchInput'
import RecomputationTabs from '@/pages/tenant-recomputations/RecomputationTabs'
import ChangeRequestStatusDialog from './ChangeRequestStatusDialog'
import RecomputationRequestRow from './RecomputationRequestRow'
import { useRequestPermissions } from './useRequestPermissions'
import type {
  RecomputationRequest,
  RecomputationRequestSort,
  RecomputationRequestSortField,
} from '@/types/recomputationRequests'

const pageSize = 10

const defaultRequestSort: RecomputationRequestSort = {
  field: 'createdAt',
  order: 'DESC',
}

const getNextRequestSort = (
  current: RecomputationRequestSort | null,
  clickedField: RecomputationRequestSortField,
): RecomputationRequestSort | null => {
  if (current?.field !== clickedField) {
    return { field: clickedField, order: 'ASC' }
  }
  return current.order === 'ASC' ? { field: clickedField, order: 'DESC' } : null
}

const TenantRecomputationRequests = () => {
  const { id: tenantId } = useParams<{ id: string }>()
  const { isSuperAdmin } = useAuth()
  const { canManage, canModify } = useRequestPermissions()
  const [currentPage, setCurrentPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [sort, setSort] = useState<RecomputationRequestSort | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [requestToDelete, setRequestToDelete] =
    useState<RecomputationRequest | null>(null)
  const [requestToChangeStatus, setRequestToChangeStatus] =
    useState<RecomputationRequest | null>(null)
  const isDeletingRef = useRef(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim())
      setCurrentPage(1)
    }, 500)
    return () => clearTimeout(timer)
  }, [searchInput])

  const { data: reports } = useGetTenantReports(tenantId ?? '')
  const requestedSort = sort ?? defaultRequestSort
  const { data, isLoading, error } = useGetRecomputationRequests(
    tenantId ?? '',
    currentPage,
    pageSize,
    searchQuery,
    requestedSort.field,
    requestedSort.order,
  )
  const deleteMutation = useDeleteRecomputationRequestMutation()

  const getReportNames = (request: RecomputationRequest): string[] =>
    request.report_ids.map(
      (id) => reports?.find((report) => report.id === id)?.name ?? id,
    )

  const handleSortClick = (field: RecomputationRequestSortField) => {
    setSort((prev) => getNextRequestSort(prev, field))
    setCurrentPage(1)
  }

  const handleDeleteClick = (request: RecomputationRequest) => {
    setRequestToDelete(request)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (!requestToDelete || !tenantId || isDeletingRef.current) {
      return
    }
    isDeletingRef.current = true

    deleteMutation.mutate(
      { tenantId, requestId: requestToDelete.id },
      {
        onSettled: () => {
          isDeletingRef.current = false
        },
        onSuccess: (message) => {
          toast.success(message || 'Request deleted successfully!')
          setDeleteDialogOpen(false)
          setRequestToDelete(null)
          if (data?.content.length === 1 && currentPage > 1) {
            setCurrentPage((prev) => prev - 1)
          }
        },
        onError: (err) => {
          toast.error(`Failed to delete request: ${err.message}`)
        },
      },
    )
  }

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false)
    setRequestToDelete(null)
  }

  const requests = data?.content ?? []

  return (
    <div className="page-container">
      {requestToChangeStatus && (
        <ChangeRequestStatusDialog
          tenantId={tenantId ?? ''}
          request={requestToChangeStatus}
          onClose={() => setRequestToChangeStatus(null)}
        />
      )}

      <ConfirmDialog
        isOpen={deleteDialogOpen}
        title="Delete Request"
        message={
          requestToDelete ? (
            <>
              Are you sure you want to delete the request from{' '}
              <strong>{requestToDelete.requester_name}</strong>?
              <br />
              <span className="text-amber-600 font-medium">
                This action cannot be undone.
              </span>
            </>
          ) : (
            ''
          )
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isPending={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />

      <PageHeader
        title={isSuperAdmin ? 'Recomputations' : 'Recomputation requests'}
        subtitle="Report a problem and ask for results to be recalculated. Follow each request here."
        className="mb-4"
      >
        {canManage && (
          <Button
            variant="primary"
            size="md"
            href={`/tenants/${tenantId}/recomputations/requests/create`}
          >
            New request
          </Button>
        )}
      </PageHeader>

      {isSuperAdmin && (
        <RecomputationTabs
          tenantId={tenantId ?? ''}
          activeTab="requests"
          className="mb-4"
        />
      )}

      <SearchInput
        value={searchInput}
        onChange={setSearchInput}
        onClear={() => setSearchInput('')}
        placeholder="Search by requester, service or hostname"
        maxWidth="max-w-md"
        className="mb-3"
      />

      {isLoading ? (
        <div className="loading-container">
          <LoadingSpinner size="md" />
        </div>
      ) : error ? (
        <ErrorDisplay error={error} context="requests" />
      ) : (
        <>
          <DataTable
            tableClassName="min-w-275"
            isEmpty={requests.length === 0}
            emptyMessage="No requests found"
            emptyColSpan={7}
          >
            <thead className="bg-surface-strong border-b border-line">
              <tr>
                <th className={thBase}>Request</th>
                <th className={thBase}>
                  <SortableColumnHeader
                    isActive={sort?.field === 'requesterName'}
                    isAscending={sort?.order === 'ASC'}
                    onClick={() => handleSortClick('requesterName')}
                  >
                    Requester
                  </SortableColumnHeader>
                </th>
                <th className={thBase}>Reports</th>
                <th className={thBase}>
                  <SortableColumnHeader
                    isActive={sort?.field === 'periodStart'}
                    isAscending={sort?.order === 'ASC'}
                    onClick={() => handleSortClick('periodStart')}
                  >
                    Period (UTC)
                  </SortableColumnHeader>
                </th>
                <th className={thBase}>
                  <SortableColumnHeader
                    isActive={sort?.field === 'status'}
                    isAscending={sort?.order === 'ASC'}
                    onClick={() => handleSortClick('status')}
                  >
                    Status
                  </SortableColumnHeader>
                </th>
                <th className={thBase}>
                  <SortableColumnHeader
                    isActive={sort?.field === 'createdAt'}
                    isAscending={sort?.order === 'ASC'}
                    onClick={() => handleSortClick('createdAt')}
                  >
                    Created (UTC)
                  </SortableColumnHeader>
                </th>
                <th className={thBase}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {requests.map((request) => (
                <RecomputationRequestRow
                  key={request.id}
                  request={request}
                  tenantId={tenantId ?? ''}
                  reportNames={getReportNames(request)}
                  canModify={canModify(request)}
                  canChangeStatus={canManage}
                  onChangeStatusClick={setRequestToChangeStatus}
                  onDeleteClick={handleDeleteClick}
                />
              ))}
            </tbody>
          </DataTable>

          <Pagination
            currentPage={currentPage}
            totalPages={data?.total_pages ?? 0}
            totalElements={data?.total_elements ?? 0}
            itemLabel="requests"
            className="py-1 my-2"
            onPrev={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            onNext={() =>
              setCurrentPage((prev) =>
                Math.min(data?.total_pages ?? 1, prev + 1),
              )
            }
          />
        </>
      )}
    </div>
  )
}

export default TenantRecomputationRequests

import { useRef, useState } from 'react'
import {
  useDeleteRecomputationMutation,
  useGetRecomputations,
} from '@/hooks/useRecomputations'
import { useGetTenantReports } from '@/hooks/useTenants'
import { useParams } from 'react-router-dom'
import { toast } from 'sonner'
import Button from '@/components/Button'
import ConfirmDialog from '@/components/ConfirmDialog'
import DataTable, { SortableColumnHeader, thBase } from '@/components/DataTable'
import ErrorDisplay from '@/components/ErrorDisplay'
import LoadingSpinner from '@/components/LoadingSpinner'
import PageHeader from '@/components/PageHeader'
import Pagination from '@/components/Pagination'
import SelectDropdown from '@/components/SelectDropdown'
import ChangeStatusDialog from './ChangeStatusDialog'
import RecomputationRow from './RecomputationRow'
import RecomputationTabs from './RecomputationTabs'
import { formatApiDateTime } from './utils/dateTimeText'
import {
  defaultRecomputationSort,
  getNextRecomputationSort,
} from './utils/recomputationSort'
import type { SelectOption } from '@/components/SelectDropdown'
import type {
  Recomputation,
  RecomputationSort,
  RecomputationSortField,
} from '@/types/recomputations'

const pageSize = 10

const TenantRecomputations = () => {
  const { id: tenantId } = useParams<{ id: string }>()
  const [currentPage, setCurrentPage] = useState(1)
  const [reportId, setReportId] = useState('')
  const [sort, setSort] = useState<RecomputationSort | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [recomputationToDelete, setRecomputationToDelete] =
    useState<Recomputation | null>(null)
  const [recomputationToChangeStatus, setRecomputationToChangeStatus] =
    useState<Recomputation | null>(null)
  const isDeletingRef = useRef(false)

  const { data: reports } = useGetTenantReports(tenantId ?? '')
  const reportOptions: SelectOption[] = [
    { value: '', label: 'All reports' },
    ...(reports ?? []).map((report) => ({
      value: report.id,
      label: report.disabled ? `${report.name} (disabled)` : report.name,
    })),
  ]

  const requestedSort = sort ?? defaultRecomputationSort
  const { data, isLoading, error } = useGetRecomputations(
    tenantId ?? '',
    currentPage,
    pageSize,
    reportId,
    requestedSort.field,
    requestedSort.order,
  )
  const deleteMutation = useDeleteRecomputationMutation()

  const handleReportChange = (value: string) => {
    setReportId(value)
    setCurrentPage(1)
  }

  const handleSortClick = (field: RecomputationSortField) => {
    setSort((prev) => getNextRecomputationSort(prev, field))
    setCurrentPage(1)
  }

  const handleDeleteClick = (recomputation: Recomputation) => {
    setRecomputationToDelete(recomputation)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (!recomputationToDelete || !tenantId || isDeletingRef.current) {
      return
    }
    isDeletingRef.current = true

    deleteMutation.mutate(
      { tenantId, recomputationId: recomputationToDelete.id },
      {
        onSettled: () => {
          isDeletingRef.current = false
        },
        onSuccess: (message) => {
          toast.success(message || 'Recomputation deleted successfully!')
          setDeleteDialogOpen(false)
          setRecomputationToDelete(null)
          if (data?.content.length === 1 && currentPage > 1) {
            setCurrentPage((prev) => prev - 1)
          }
        },
        onError: (err) => {
          toast.error(`Failed to delete recomputation: ${err.message}`)
        },
      },
    )
  }

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false)
    setRecomputationToDelete(null)
  }

  const recomputations = data?.content ?? []

  return (
    <div className="page-container">
      {recomputationToChangeStatus && (
        <ChangeStatusDialog
          tenantId={tenantId ?? ''}
          recomputation={recomputationToChangeStatus}
          onClose={() => setRecomputationToChangeStatus(null)}
        />
      )}

      <ConfirmDialog
        isOpen={deleteDialogOpen}
        title="Delete Recomputation"
        message={
          recomputationToDelete ? (
            <>
              Are you sure you want to delete the recomputation
              {recomputationToDelete.report && (
                <>
                  {' '}
                  of the report <strong>{recomputationToDelete.report}</strong>
                </>
              )}
              {recomputationToDelete.start_time &&
                recomputationToDelete.end_time && (
                  <>
                    {' '}
                    for the period{' '}
                    <strong>
                      {formatApiDateTime(recomputationToDelete.start_time)}
                    </strong>{' '}
                    to{' '}
                    <strong>
                      {formatApiDateTime(recomputationToDelete.end_time)}
                    </strong>
                  </>
                )}
              ?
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
        title="Recomputations"
        subtitle="Recalculate availability and reliability results for a past period"
        className="mb-4"
      >
        <Button
          variant="primary"
          size="md"
          href={`/tenants/${tenantId}/recomputations/create`}
        >
          Declare recomputation
        </Button>
      </PageHeader>

      <RecomputationTabs
        tenantId={tenantId ?? ''}
        activeTab="recomputations"
        className="mb-4"
      />

      <div className="mb-3">
        <SelectDropdown
          value={reportId}
          onChange={handleReportChange}
          options={reportOptions}
          searchable
          className="w-64"
        />
      </div>

      {isLoading ? (
        <div className="loading-container">
          <LoadingSpinner size="md" />
        </div>
      ) : error ? (
        <ErrorDisplay error={error} context="recomputations" />
      ) : (
        <>
          <DataTable
            tableClassName="min-w-275"
            isEmpty={recomputations.length === 0}
            emptyMessage="No recomputations found"
            emptyColSpan={7}
          >
            <thead className="bg-surface-strong border-b border-line">
              <tr>
                <th className={thBase}>Report</th>
                <th className={thBase}>
                  <SortableColumnHeader
                    isActive={sort?.field === 'start_time'}
                    isAscending={sort?.order === 'ASC'}
                    onClick={() => handleSortClick('start_time')}
                  >
                    Period (UTC)
                  </SortableColumnHeader>
                </th>
                <th className={thBase}>Reason</th>
                <th className={thBase}>Requester</th>
                <th className={thBase}>
                  <SortableColumnHeader
                    isActive={sort?.field === 'timestamp'}
                    isAscending={sort?.order === 'ASC'}
                    onClick={() => handleSortClick('timestamp')}
                  >
                    Created (UTC)
                  </SortableColumnHeader>
                </th>
                <th className={thBase}>Status</th>
                <th className={thBase}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recomputations.map((recomputation, index) => (
                <RecomputationRow
                  key={recomputation.id || `no-id-${index}`}
                  recomputation={recomputation}
                  tenantId={tenantId ?? ''}
                  onChangeStatusClick={setRecomputationToChangeStatus}
                  onDeleteClick={handleDeleteClick}
                />
              ))}
            </tbody>
          </DataTable>

          <Pagination
            currentPage={currentPage}
            totalPages={data?.total_pages ?? 0}
            totalElements={data?.total_elements ?? 0}
            itemLabel="recomputations"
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

export default TenantRecomputations

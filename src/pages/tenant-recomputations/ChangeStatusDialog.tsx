import { useState } from 'react'
import {
  useGetRecomputationStatuses,
  useUpdateRecomputationStatusMutation,
} from '@/hooks/useRecomputations'
import { toast } from 'sonner'
import ConfirmDialog from '@/components/ConfirmDialog'
import ErrorDisplay from '@/components/ErrorDisplay'
import LoadingSpinner from '@/components/LoadingSpinner'
import type { Recomputation, RecomputationStatus } from '@/types/recomputations'

interface StatusOptionProps {
  status: RecomputationStatus
  isSelected: boolean
  isCurrent: boolean
  onSelect: (status: RecomputationStatus) => void
}

const StatusOption = ({
  status,
  isSelected,
  isCurrent,
  onSelect,
}: StatusOptionProps) => (
  <label
    className={`flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-sm ${
      isSelected
        ? 'border-brand text-foreground'
        : 'border-line text-body hover:bg-surface-muted'
    }`}
  >
    <input
      type="radio"
      name="recomputation-status"
      value={status}
      checked={isSelected}
      onChange={() => onSelect(status)}
      className="size-4 shrink-0 accent-brand"
    />
    <span className="capitalize">{status}</span>
    {isCurrent && <span className="text-muted">(current)</span>}
  </label>
)

interface ChangeStatusDialogProps {
  tenantId: string
  recomputation: Recomputation
  onClose: () => void
}

const ChangeStatusDialog = ({
  tenantId,
  recomputation,
  onClose,
}: ChangeStatusDialogProps) => {
  const [selectedStatus, setSelectedStatus] = useState<RecomputationStatus>(
    recomputation.status,
  )
  const { data: statuses, isLoading, error } = useGetRecomputationStatuses()
  const updateMutation = useUpdateRecomputationStatusMutation()
  const isUnchanged = selectedStatus === recomputation.status

  const handleConfirm = () => {
    if (isUnchanged || updateMutation.isPending) {
      return
    }

    updateMutation.mutate(
      {
        tenantId,
        recomputationId: recomputation.id,
        data: { status: selectedStatus },
      },
      {
        onSuccess: (message) => {
          toast.success(message || 'Recomputation status updated successfully!')
          onClose()
        },
        onError: (err) => {
          toast.error(`Failed to update the status: ${err.message}`)
        },
      },
    )
  }

  return (
    <ConfirmDialog
      isOpen
      size="sm"
      title="Change Recomputation Status"
      message={
        <div className="flex flex-col gap-3">
          {isLoading ? (
            <div className="loading-container">
              <LoadingSpinner size="md" />
            </div>
          ) : error ? (
            <ErrorDisplay error={error} context="statuses" />
          ) : (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-base font-medium text-body">
                New status
              </legend>
              {statuses?.map((status) => (
                <StatusOption
                  key={status}
                  status={status}
                  isSelected={selectedStatus === status}
                  isCurrent={recomputation.status === status}
                  onSelect={setSelectedStatus}
                />
              ))}
            </fieldset>
          )}
        </div>
      }
      confirmLabel="Change status"
      cancelLabel="Cancel"
      confirmDisabled={isUnchanged}
      isPending={updateMutation.isPending}
      onConfirm={handleConfirm}
      onCancel={onClose}
    />
  )
}

export default ChangeStatusDialog

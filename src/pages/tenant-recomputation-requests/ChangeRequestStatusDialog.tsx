import { useState } from 'react'
import { useUpdateRequestStatusMutation } from '@/hooks/useRecomputationRequests'
import { toast } from 'sonner'
import ConfirmDialog from '@/components/ConfirmDialog'
import { getStatusLabel, orderedRequestStatuses } from './utils/requestStatus'
import type {
  RecomputationRequest,
  RecomputationRequestStatus,
} from '@/types/recomputationRequests'

interface StatusOptionProps {
  status: RecomputationRequestStatus
  isSelected: boolean
  isCurrent: boolean
  onSelect: (status: RecomputationRequestStatus) => void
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
      name="request-status"
      value={status}
      checked={isSelected}
      onChange={() => onSelect(status)}
      className="size-4 shrink-0 accent-brand"
    />
    <span>
      {getStatusLabel(status)}
      {isCurrent && <span className="text-muted"> (current)</span>}
    </span>
  </label>
)

interface ChangeRequestStatusDialogProps {
  tenantId: string
  request: RecomputationRequest
  onClose: () => void
}

const ChangeRequestStatusDialog = ({
  tenantId,
  request,
  onClose,
}: ChangeRequestStatusDialogProps) => {
  const [selectedStatus, setSelectedStatus] =
    useState<RecomputationRequestStatus>(request.status)
  const [comment, setComment] = useState('')
  const updateMutation = useUpdateRequestStatusMutation()
  const isUnchanged = selectedStatus === request.status

  const handleConfirm = () => {
    if (isUnchanged || updateMutation.isPending) {
      return
    }

    updateMutation.mutate(
      {
        tenantId,
        requestId: request.id,
        data: { status: selectedStatus, comment: comment.trim() || undefined },
      },
      {
        onSuccess: () => {
          toast.success('Request status updated successfully!')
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
      title="Change Request Status"
      message={
        <div className="flex flex-col gap-3">
          <fieldset>
            <legend className="mb-2 text-base font-medium text-body">
              New status
            </legend>
            <div className="flex flex-col gap-2">
              {orderedRequestStatuses.map((status) => (
                <StatusOption
                  key={status}
                  status={status}
                  isSelected={selectedStatus === status}
                  isCurrent={request.status === status}
                  onSelect={setSelectedStatus}
                />
              ))}
            </div>
          </fieldset>
          <div className="flex flex-col">
            <label
              htmlFor="request-status-comment"
              className="mb-1 text-base font-medium text-body"
            >
              Reason for the change
            </label>
            <textarea
              id="request-status-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a reason for the change"
              rows={2}
            />
          </div>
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

export default ChangeRequestStatusDialog

import { useState } from 'react'
import { useUpdateRequestCommentMutation } from '@/hooks/useRecomputationRequests'
import {
  EllipsisVerticalIcon,
  PencilSquareIcon,
  TrashIcon,
} from '@heroicons/react/16/solid'
import { toast } from 'sonner'
import ActionMenu from '@/components/ActionMenu'
import Button from '@/components/Button'
import ClampedText from '@/components/ClampedText'
import { formatApiDateTime } from '@/pages/tenant-recomputations/utils/dateTimeText'
import type { ActionMenuItem } from '@/components/ActionMenu'
import type { RecomputationRequestComment } from '@/types/recomputationRequests'

interface RequestCommentItemProps {
  tenantId: string
  requestId: string
  comment: RecomputationRequestComment
  canEdit: boolean
  canDelete: boolean
  reserveActionsSpace?: boolean
  onDeleteClick: (comment: RecomputationRequestComment) => void
}

const RequestCommentItem = ({
  tenantId,
  requestId,
  comment,
  canEdit,
  canDelete,
  reserveActionsSpace = false,
  onDeleteClick,
}: RequestCommentItemProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(comment.comment)
  const updateMutation = useUpdateRequestCommentMutation()

  const trimmedDraft = draft.trim()
  const isSaveDisabled =
    !trimmedDraft ||
    trimmedDraft === comment.comment ||
    updateMutation.isPending

  const handleEditClick = () => {
    setDraft(comment.comment)
    setIsEditing(true)
  }

  const handleSave = () => {
    if (isSaveDisabled) {
      return
    }

    updateMutation.mutate(
      {
        tenantId,
        requestId,
        commentId: comment.id,
        data: { comment: trimmedDraft },
      },
      {
        onSuccess: () => {
          toast.success('Comment updated successfully!')
          setIsEditing(false)
        },
        onError: (err) => {
          toast.error(`Failed to update the comment: ${err.message}`)
        },
      },
    )
  }

  const menuItems: ActionMenuItem[] = [
    ...(canEdit
      ? [{ label: 'Edit', icon: PencilSquareIcon, onClick: handleEditClick }]
      : []),
    ...(canDelete
      ? [
          {
            label: 'Delete',
            icon: TrashIcon,
            danger: true,
            onClick: () => onDeleteClick(comment),
          },
        ]
      : []),
  ]
  const showActions = !isEditing && menuItems.length > 0

  return (
    <li className="py-2 first:pt-0 last:pb-0">
      <div className="flex items-center justify-between gap-3">
        <span className="max-w-[60%] shrink-0 break-all text-sm font-medium text-foreground">
          {comment.created_by}
        </span>
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex min-w-0 flex-wrap items-center justify-end gap-x-2 text-xs text-muted">
            {comment.updated_at && (
              <span
                title={`Edited by ${comment.updated_by ?? 'unknown'} on ${formatApiDateTime(comment.updated_at)}`}
              >
                (edited)
              </span>
            )}
            <span className="whitespace-nowrap tabular-nums">
              {formatApiDateTime(comment.created_at)}
            </span>
          </div>
          {showActions ? (
            <ActionMenu
              label="Comment actions"
              icon={EllipsisVerticalIcon}
              iconOnly
              align="end"
              items={menuItems}
              menuClassName="w-32"
            />
          ) : (
            reserveActionsSpace && (
              <div className="size-7 shrink-0" aria-hidden />
            )
          )}
        </div>
      </div>

      {isEditing ? (
        <div className="mt-2 flex flex-col gap-2">
          <textarea
            aria-label="Edit comment"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={2}
            className="resize-y"
          />
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={() => setIsEditing(false)}
              disabled={updateMutation.isPending}
            >
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave} disabled={isSaveDisabled}>
              {updateMutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      ) : (
        <ClampedText
          text={comment.comment}
          lines={4}
          className="whitespace-pre-wrap break-words text-sm text-body"
        />
      )}
    </li>
  )
}

export default RequestCommentItem

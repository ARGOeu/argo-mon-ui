import { useState } from 'react'
import {
  useAddRequestCommentMutation,
  useDeleteRequestCommentMutation,
} from '@/hooks/useRecomputationRequests'
import { ChevronDownIcon } from '@heroicons/react/16/solid'
import { toast } from 'sonner'
import Button from '@/components/Button'
import Card from '@/components/Card'
import ConfirmDialog from '@/components/ConfirmDialog'
import IconButton from '@/components/IconButton'
import RequestCommentItem from './RequestCommentItem'
import { useRequestPermissions } from './useRequestPermissions'
import type {
  RecomputationRequest,
  RecomputationRequestComment,
} from '@/types/recomputationRequests'

interface RequestCommentsCardProps {
  tenantId: string
  request: RecomputationRequest
}

const RequestCommentsCard = ({
  tenantId,
  request,
}: RequestCommentsCardProps) => {
  const { canManage, canEditComment, canDeleteComment } =
    useRequestPermissions()
  const [commentText, setCommentText] = useState('')
  const [isExpanded, setIsExpanded] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [commentToDelete, setCommentToDelete] =
    useState<RecomputationRequestComment | null>(null)
  const addMutation = useAddRequestCommentMutation()
  const deleteMutation = useDeleteRequestCommentMutation()

  const comments = [...request.comments].sort((a, b) =>
    a.created_at.localeCompare(b.created_at),
  )
  const trimmedText = commentText.trim()

  const handleAddComment = () => {
    if (!trimmedText || addMutation.isPending) {
      return
    }

    addMutation.mutate(
      { tenantId, requestId: request.id, data: { comment: trimmedText } },
      {
        onSuccess: () => {
          toast.success('Comment added successfully!')
          setCommentText('')
          setIsExpanded(true)
        },
        onError: (err) => {
          toast.error(`Failed to add the comment: ${err.message}`)
        },
      },
    )
  }

  const handleDeleteClick = (comment: RecomputationRequestComment) => {
    setCommentToDelete(comment)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (!commentToDelete || deleteMutation.isPending) {
      return
    }

    deleteMutation.mutate(
      {
        tenantId,
        requestId: request.id,
        commentId: commentToDelete.id,
      },
      {
        onSuccess: (message) => {
          toast.success(message || 'Comment deleted successfully!')
          setDeleteDialogOpen(false)
          setCommentToDelete(null)
        },
        onError: (err) => {
          toast.error(`Failed to delete the comment: ${err.message}`)
        },
      },
    )
  }

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false)
    setCommentToDelete(null)
  }

  if (!canManage && comments.length === 0) {
    return null
  }

  return (
    <Card>
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        title="Delete Comment"
        message={
          <>
            Are you sure you want to delete this comment?
            <br />
            <span className="text-amber-600 font-medium">
              This action cannot be undone.
            </span>
          </>
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isPending={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />

      <section
        id="comments"
        aria-label="Comments"
        className="flex flex-col gap-2 px-6 pt-4 pb-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="section-title">
            Comments{' '}
            {comments.length > 0 && (
              <span className="font-normal text-muted">
                ({comments.length})
              </span>
            )}
          </h2>
          {comments.length > 0 && (
            <IconButton
              icon={
                <ChevronDownIcon
                  className={`size-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                />
              }
              label={isExpanded ? 'Collapse comments' : 'Expand comments'}
              onClick={() => setIsExpanded((prev) => !prev)}
              className="-my-1 tooltip-left text-muted hover:bg-surface-strong"
            />
          )}
        </div>

        {comments.length > 0 ? (
          <ul
            className={`${isExpanded ? 'flex' : 'hidden'} flex-col divide-y divide-line`}
          >
            {comments.map((comment) => (
              <RequestCommentItem
                key={comment.id}
                tenantId={tenantId}
                requestId={request.id}
                comment={comment}
                canEdit={canEditComment(comment)}
                canDelete={canDeleteComment(comment)}
                reserveActionsSpace={canManage}
                onDeleteClick={handleDeleteClick}
              />
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted mb-1">No comments yet</p>
        )}

        {canManage && (
          <div
            className={`flex flex-col gap-2 ${comments.length > 0 ? 'border-t border-line pt-4' : ''}`}
          >
            <textarea
              aria-label="New comment"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment about this request"
              rows={2}
              className="resize-y"
            />
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={handleAddComment}
                disabled={!trimmedText || addMutation.isPending}
              >
                {addMutation.isPending ? 'Adding...' : 'Add comment'}
              </Button>
            </div>
          </div>
        )}
      </section>
    </Card>
  )
}

export default RequestCommentsCard

import type {
  RecomputationRequest,
  RecomputationRequestStatus,
} from '@/types/recomputationRequests'

const statusLabels: Record<RecomputationRequestStatus, string> = {
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
}

export const orderedRequestStatuses: RecomputationRequestStatus[] = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'APPROVED',
  'IN_PROGRESS',
  'COMPLETED',
  'REJECTED',
  'CANCELLED',
]

const editableStatuses: RecomputationRequestStatus[] = [
  'SUBMITTED',
  'UNDER_REVIEW',
]

export const getStatusLabel = (status: string): string =>
  statusLabels[status as RecomputationRequestStatus] ?? status

export const canModifyRequest = (
  request: RecomputationRequest,
  canManage: boolean,
  isSuperAdmin: boolean,
): boolean =>
  canManage && (isSuperAdmin || editableStatuses.includes(request.status))

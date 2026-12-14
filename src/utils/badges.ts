export const roleBadgeClass: Record<string, string> = {
  tenant_admin: 'bg-amber-100 text-amber-700',
  tenant_viewer: 'bg-brand-muted text-blue-800',
}

export const recomputationStatusBadgeClass: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-brand-muted text-blue-800',
  running: 'bg-brand text-white',
  done: 'bg-emerald-50 text-emerald-500',
  rejected: 'bg-red-50 text-red-500',
}

export const recomputationRequestStatusBadgeClass: Record<string, string> = {
  SUBMITTED: 'bg-amber-100 text-amber-700',
  UNDER_REVIEW: 'bg-brand-muted text-brand-strong',
  APPROVED: 'bg-emerald-100 text-emerald-700',
  REJECTED: 'bg-red-100 text-red-700',
  IN_PROGRESS: 'bg-brand text-white',
  COMPLETED: 'bg-emerald-700 text-white',
  CANCELLED: 'bg-surface-strong text-muted',
}

export const invitationStatusBadgeClass: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700',
  ACCEPTED: 'bg-emerald-50 text-emerald-500',
  REJECTED: 'bg-red-50 text-red-500',
  REVOKED: 'bg-red-50 text-red-500',
}

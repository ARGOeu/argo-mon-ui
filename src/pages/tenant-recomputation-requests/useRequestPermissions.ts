import { useAuth } from '@/auth/useAuth'
import { useSelectedTenant } from '@/contexts/selected-tenant'
import { canModifyRequest } from './utils/requestStatus'
import type {
  RecomputationRequest,
  RecomputationRequestComment,
} from '@/types/recomputationRequests'

export const useRequestPermissions = () => {
  const { isSuperAdmin, profile } = useAuth()
  const { roleInSelectedTenant, isTenantLoading } = useSelectedTenant()

  const isResolved = !!profile && !isTenantLoading
  const canManage =
    isResolved && (isSuperAdmin || roleInSelectedTenant === 'tenant_admin')

  const canModify = (request: RecomputationRequest): boolean =>
    canModifyRequest(request, canManage, isSuperAdmin)

  // The backend stores the profile id as the author of a comment
  const isCommentAuthor = (comment: RecomputationRequestComment): boolean =>
    !!profile && comment.created_by === profile.id

  const canEditComment = (comment: RecomputationRequestComment): boolean =>
    canManage && isCommentAuthor(comment)

  const canDeleteComment = (comment: RecomputationRequestComment): boolean =>
    canManage && (isSuperAdmin || isCommentAuthor(comment))

  return {
    canManage,
    isResolved,
    canModify,
    canEditComment,
    canDeleteComment,
  }
}

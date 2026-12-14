import { useAuth } from '@/auth/useAuth'
import { useSelectedTenant } from '@/contexts/selected-tenant'
import { canModifyRequest } from './utils/requestStatus'
import type { RecomputationRequest } from '@/types/recomputationRequests'

export const useRequestPermissions = () => {
  const { isSuperAdmin, profile } = useAuth()
  const { roleInSelectedTenant, isTenantLoading } = useSelectedTenant()

  const isResolved = !!profile && !isTenantLoading
  const canManage =
    isResolved && (isSuperAdmin || roleInSelectedTenant === 'tenant_admin')

  const canModify = (request: RecomputationRequest): boolean =>
    canModifyRequest(request, canManage, isSuperAdmin)

  return { canManage, isResolved, canModify }
}

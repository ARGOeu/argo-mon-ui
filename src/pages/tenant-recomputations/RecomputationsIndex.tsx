import { useAuth } from '@/auth/useAuth'
import { Navigate, useParams } from 'react-router-dom'
import LoadingSpinner from '@/components/LoadingSpinner'
import TenantRecomputations from './TenantRecomputations'

// Super admins see the recomputations. Other members only see their requests
const RecomputationsIndex = () => {
  const { id: tenantId } = useParams<{ id: string }>()
  const { profile, isSuperAdmin } = useAuth()

  if (!profile) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="md" />
      </div>
    )
  }

  if (!isSuperAdmin) {
    return (
      <Navigate to={`/tenants/${tenantId}/recomputations/requests`} replace />
    )
  }

  return <TenantRecomputations />
}

export default RecomputationsIndex

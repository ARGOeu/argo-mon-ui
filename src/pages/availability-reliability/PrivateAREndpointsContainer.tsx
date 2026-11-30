import { useMemo } from 'react'
import { useGetEndpointsAR } from '@/hooks/useAvailabilityReliability'
import { useGetTenantReports } from '@/hooks/useTenants'
import { useSelectedTenant } from '@/contexts/selected-tenant'
import { useParams, useNavigate } from 'react-router-dom'
import AREndpointsContent from './AREndpointsContent'
import { getRecentMonthsRange } from './utils/dateRanges'

const PrivateAREndpointsContainer = () => {
  const { id, groupName, reportName } = useParams<{
    id: string
    groupName: string
    reportName: string
  }>()
  const tenantId = id || ''
  const navigate = useNavigate()
  const { tenant: tenantData } = useSelectedTenant()

  const { data: reports } = useGetTenantReports(tenantId)
  const thresholds = reports?.find((r) => r.name === reportName)?.thresholds

  const { startTime, endTime } = useMemo(() => getRecentMonthsRange(), [])

  const {
    data: endpointsData,
    isLoading,
    error,
  } = useGetEndpointsAR(
    tenantId,
    decodeURIComponent(reportName || ''),
    decodeURIComponent(groupName || ''),
    'monthly',
    startTime,
    endTime,
    'private',
    !!reportName && !!groupName,
  )

  const handleDrillDown = (
    serviceName: string,
    endpointName: string,
    month: string,
  ) => {
    navigate(
      `/tenants/${tenantId}/ar-groups/${encodeURIComponent(groupName || '')}/report/${encodeURIComponent(reportName || '')}/services/${encodeURIComponent(serviceName)}/endpoints/${encodeURIComponent(endpointName)}/${month}`,
    )
  }

  return (
    <AREndpointsContent
      tenantName={tenantData?.info.name ?? ''}
      tenantLogoUrl={tenantData?.info.image || undefined}
      groupName={groupName || ''}
      reportName={reportName || ''}
      endpointsData={endpointsData}
      isLoading={isLoading}
      error={error}
      onDrillDown={handleDrillDown}
      backTo={`/tenants/${tenantId}/ar-groups/report/${encodeURIComponent(reportName || '')}`}
      thresholds={thresholds}
    />
  )
}

export default PrivateAREndpointsContainer

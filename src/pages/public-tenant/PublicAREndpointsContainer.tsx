import { useEffect, useMemo } from 'react'
import { useGetEndpointsAR } from '@/hooks/useAvailabilityReliability'
import { useTenantName } from '@/hooks/useTenantName'
import { useOutletContext, useParams, useNavigate } from 'react-router-dom'
import AREndpointsContent from '@/pages/availability-reliability/AREndpointsContent'
import { getRecentMonthsRange } from '@/pages/availability-reliability/utils/dateRanges'
import { isPlatformDomain } from '@/utils/domains'
import type { PublicTenantOutletContext } from './PublicTenantLayout'
import {
  useGetPublicTenantInfo,
  useGetPublicTenantReports,
} from '@/hooks/useTenants'

const PublicAREndpointsContainer = () => {
  const { tenantName } = useTenantName()
  const { data: tenantInfo, isLoading: isTenantInfoLoading } =
    useGetPublicTenantInfo(tenantName ?? '')
  const { groupName, reportName } = useParams<{
    groupName: string
    reportName: string
  }>()
  const navigate = useNavigate()
  const { setLastSelectedReport } =
    useOutletContext<PublicTenantOutletContext>()

  const { data: reports } = useGetPublicTenantReports(tenantName ?? '')
  const thresholds = reports?.find((r) => r.name === reportName)?.thresholds

  useEffect(() => {
    if (reportName) {
      setLastSelectedReport(reportName)
    }
  }, [reportName, setLastSelectedReport])

  const basePath = isPlatformDomain()
    ? `/public/tenants/${tenantName ?? ''}/ar-groups`
    : '/ar-groups'

  const { startTime, endTime } = useMemo(() => getRecentMonthsRange(), [])

  const {
    data: endpointsData,
    isLoading,
    error,
  } = useGetEndpointsAR(
    tenantName ?? '',
    decodeURIComponent(reportName || ''),
    decodeURIComponent(groupName || ''),
    'monthly',
    startTime,
    endTime,
    'public',
    !!reportName && !!groupName,
  )

  const handleDrillDown = (
    serviceName: string,
    endpointName: string,
    month: string,
  ) => {
    navigate(
      `${basePath}/${encodeURIComponent(groupName || '')}/report/${encodeURIComponent(reportName || '')}/services/${encodeURIComponent(serviceName)}/endpoints/${encodeURIComponent(endpointName)}/${month}`,
    )
  }

  return (
    <AREndpointsContent
      tenantName={tenantName ?? ''}
      tenantLogoUrl={tenantInfo?.logo || undefined}
      groupName={groupName || ''}
      reportName={reportName || ''}
      endpointsData={endpointsData}
      isLoading={isLoading || isTenantInfoLoading}
      error={error}
      onDrillDown={handleDrillDown}
      backTo={`${basePath}/report/${encodeURIComponent(reportName || '')}`}
      thresholds={thresholds}
    />
  )
}

export default PublicAREndpointsContainer

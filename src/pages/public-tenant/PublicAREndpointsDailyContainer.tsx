import { useEffect, useMemo } from 'react'
import { useGetEndpointAR } from '@/hooks/useAvailabilityReliability'
import { useTenantName } from '@/hooks/useTenantName'
import { useOutletContext, useParams } from 'react-router-dom'
import AREndpointsDailyContent from '@/pages/availability-reliability/AREndpointsDailyContent'
import { getMonthRange } from '@/pages/availability-reliability/utils/dateRanges'
import { isPlatformDomain } from '@/utils/domains'
import type { PublicTenantOutletContext } from './PublicTenantLayout'
import {
  useGetPublicTenantInfo,
  useGetPublicTenantReports,
} from '@/hooks/useTenants'

const PublicAREndpointsDailyContainer = () => {
  const { tenantName } = useTenantName()
  const { groupName, reportName, serviceName, endpointName, month } =
    useParams<{
      groupName: string
      reportName: string
      serviceName: string
      endpointName: string
      month: string
    }>()
  const { setLastSelectedReport } =
    useOutletContext<PublicTenantOutletContext>()

  const { data: reports } = useGetPublicTenantReports(tenantName ?? '')
  const thresholds = reports?.find((r) => r.name === reportName)?.thresholds

  useEffect(() => {
    if (reportName) {
      setLastSelectedReport(reportName)
    }
  }, [reportName, setLastSelectedReport])

  const { startTime, endTime } = useMemo(
    () => (month ? getMonthRange(month) : { startTime: '', endTime: '' }),
    [month],
  )

  const { data: tenantInfo, isLoading: isTenantInfoLoading } =
    useGetPublicTenantInfo(tenantName ?? '')

  const {
    data: endpointData,
    isLoading,
    error,
  } = useGetEndpointAR(
    tenantName ?? '',
    decodeURIComponent(reportName || ''),
    decodeURIComponent(groupName || ''),
    decodeURIComponent(endpointName || ''),
    'daily',
    startTime,
    endTime,
    'public',
    !!endpointName && !!groupName && !!month,
  )

  const backTo = isPlatformDomain()
    ? `/public/tenants/${tenantName ?? ''}/ar-groups/${encodeURIComponent(groupName || '')}/report/${encodeURIComponent(reportName || '')}/endpoints`
    : `/ar-groups/${encodeURIComponent(groupName || '')}/report/${encodeURIComponent(reportName || '')}/endpoints`

  return (
    <AREndpointsDailyContent
      tenantName={tenantName ?? ''}
      tenantLogoUrl={tenantInfo?.logo || undefined}
      reportName={reportName || ''}
      serviceName={serviceName || ''}
      endpointName={endpointName || ''}
      month={month || ''}
      endpointData={endpointData}
      isLoading={isLoading || isTenantInfoLoading}
      error={error}
      backTo={backTo}
      thresholds={thresholds}
    />
  )
}

export default PublicAREndpointsDailyContainer

import { useMemo } from 'react'
import { useGetSupergroupAR } from '@/hooks/useAvailabilityReliability'
import { useParams } from 'react-router-dom'
import ARDailyContent from './ARDailyContent'
import { supergroupsTabSearch } from './ARContent'
import { getMonthRange } from './utils/dateRanges'
import { toSupergroupDailyRows } from './utils/dailyRows'
import { useGetTenantReports, useGetUserTenantById } from '@/hooks/useTenants'

const PrivateARSupergroupDailyContainer = () => {
  const { id, supergroupName, reportName, month } = useParams<{
    id: string
    supergroupName: string
    reportName: string
    month: string
  }>()
  const tenantId = id || ''

  const { startTime, endTime } = useMemo(
    () => (month ? getMonthRange(month) : { startTime: '', endTime: '' }),
    [month],
  )

  const { data: tenantData, isLoading: isTenantDataLoading } =
    useGetUserTenantById(tenantId)

  const { data: reports } = useGetTenantReports(tenantId)
  const thresholds = reports?.find((r) => r.name === reportName)?.thresholds

  const {
    data: rawData,
    isLoading,
    error,
  } = useGetSupergroupAR(
    tenantId,
    reportName || '',
    supergroupName || '',
    'daily',
    startTime,
    endTime,
    'private',
    !!month,
  )

  const rows = useMemo(() => toSupergroupDailyRows(rawData), [rawData])

  return (
    <ARDailyContent
      entityLabel="Supergroup"
      tenantName={tenantData?.info.name ?? ''}
      tenantLogoUrl={tenantData?.info.image || undefined}
      reportName={reportName || ''}
      name={supergroupName || ''}
      month={month || ''}
      rows={rows}
      isLoading={isLoading || isTenantDataLoading}
      error={error}
      backTo={`/tenants/${tenantId}/ar-groups/report/${encodeURIComponent(reportName || '')}${supergroupsTabSearch}`}
      thresholds={thresholds}
    />
  )
}

export default PrivateARSupergroupDailyContainer

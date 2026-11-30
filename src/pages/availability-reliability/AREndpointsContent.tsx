import { useState, useMemo, useEffect } from 'react'
import {
  ArrowDownTrayIcon,
  DocumentTextIcon,
  TableCellsIcon,
} from '@heroicons/react/16/solid'
import PageHeader from '@/components/PageHeader'
import SearchInput from '@/components/SearchInput'
import LoadingSpinner from '@/components/LoadingSpinner'
import ErrorDisplay from '@/components/ErrorDisplay'
import Pagination from '@/components/Pagination'
import ActionMenu from '@/components/ActionMenu'
import MonthlyEndpointsTable from './MonthlyEndpointsTable'
import { isNotFoundError } from '@/utils/isNotFoundError'
import { stripIdSuffix } from '@/utils/cleanup'
import { formatMonthLabel, getMonthsWithData } from './utils/dateRanges'
import {
  buildCSV,
  downloadCSV,
  sanitizeFilename,
  type CsvField,
} from '@/utils/csvExport'
import type { EndpointsARResponse } from '@/types/availabilityReliability'
import type { ReportThresholds } from '@/types/tenants'

const pageSize = 20
const noticeContainerClass = 'text-center bg-surface-muted rounded-lg my-4'
const noticeTextClass = 'text-sm text-subtle italic py-6 px-12'

export interface AREndpointsContentProps {
  tenantName: string
  tenantLogoUrl?: string
  groupName: string
  reportName: string
  endpointsData: EndpointsARResponse | undefined
  isLoading: boolean
  error: Error | null
  onDrillDown: (
    serviceName: string,
    endpointName: string,
    month: string,
  ) => void
  backTo: string
  thresholds?: ReportThresholds
}

const AREndpointsContent = ({
  tenantName,
  tenantLogoUrl,
  groupName,
  reportName,
  endpointsData,
  isLoading,
  error,
  onDrillDown,
  backTo,
  thresholds,
}: AREndpointsContentProps) => {
  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const rows = useMemo(() => {
    if (!endpointsData) {
      return []
    }
    return endpointsData.results.flatMap((group) =>
      group['service-types'].flatMap((serviceType) =>
        serviceType.endpoints.map((endpoint) => {
          const fname = endpoint.info?.fname?.trim() || undefined
          return {
            serviceName: serviceType.name,
            endpointName: endpoint.name,
            fname,
            displayName: fname ?? stripIdSuffix(endpoint.name),
            url: endpoint.info?.URL,
            monthly: endpoint.results.map((result) => ({
              month: result.timestamp,
              availability: parseFloat(result.availability),
              reliability: parseFloat(result.reliability),
            })),
          }
        }),
      ),
    )
  }, [endpointsData])

  const months = useMemo(() => getMonthsWithData(rows), [rows])

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((row) =>
      [
        row.serviceName,
        row.endpointName,
        stripIdSuffix(row.endpointName),
        row.fname ?? '',
      ].some((v) => v.toLowerCase().includes(q)),
    )
  }, [rows, search])

  useEffect(() => {
    setCurrentPage(1)
  }, [search])

  const totalElements = filteredRows.length
  const totalPages = Math.max(1, Math.ceil(totalElements / pageSize))

  useEffect(() => {
    setCurrentPage((prev) => Math.min(prev, totalPages))
  }, [totalPages])

  const paginatedRows = useMemo(
    () =>
      filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [filteredRows, currentPage],
  )

  const pdfMonthCount = 3

  const handleExport = () => {
    type EndpointRow = (typeof filteredRows)[number]

    const fields: CsvField<EndpointRow>[] = [
      { label: 'Service', value: 'serviceName' },
      { label: 'Endpoint', value: 'displayName' },
      { label: 'URL', value: 'url' },
      ...months.flatMap((month): CsvField<EndpointRow>[] => [
        {
          label: `${formatMonthLabel(month)} Availability`,
          value: (row: EndpointRow) =>
            row.monthly.find((m) => m.month === month)?.availability,
        },
        {
          label: `${formatMonthLabel(month)} Reliability`,
          value: (row: EndpointRow) =>
            row.monthly.find((m) => m.month === month)?.reliability,
        },
      ]),
    ]

    downloadCSV(
      `${sanitizeFilename(tenantName)}-${sanitizeFilename(decodeURIComponent(groupName))}-AR-Endpoints-Monthly.csv`,
      buildCSV(filteredRows, fields),
    )
  }

  const handleExportPdf = async () => {
    const decodedGroupName = decodeURIComponent(groupName || '')
    const decodedReportName = decodeURIComponent(reportName || '')

    const { exportEndpointArPdf } = await import('./utils/exportArPdf')
    await exportEndpointArPdf({
      rows: filteredRows,
      months: months.slice(-pdfMonthCount),
      groupName: decodedGroupName,
      tenantName,
      tenantLogoUrl,
      reportName: decodedReportName,
      filterNote: search ? `Search: "${search}"` : undefined,
      filename: `${sanitizeFilename(tenantName)}-${sanitizeFilename(decodedGroupName)}-AR-Endpoints-Monthly.pdf`,
      thresholds: thresholds,
    })
  }

  return (
    <div className="page-container mb-8">
      <PageHeader
        title={`Availability & Reliability for group ${decodeURIComponent(groupName || '')}`}
        subtitle={
          <>
            Monthly endpoint results for tenant{' '}
            <strong>{tenantName ? tenantName : '...'}</strong>
          </>
        }
        className="pb-2 mb-1"
        navigateTo={{
          label: 'Back to Monthly Group Results',
          to: backTo,
        }}
      />

      <div className="flex items-start justify-between gap-x-4 mb-1 flex-wrap">
        <SearchInput
          value={search}
          onChange={setSearch}
          onClear={() => setSearch('')}
          placeholder="Search services or endpoints..."
          className="order-2 lg:order-none max-w-[300px] w-full"
        />

        <div className="order-1 lg:order-none flex items-center justify-between flex-wrap gap-x-4 gap-y-2 w-full lg:w-auto mb-2 lg:mb-0">
          <span className="text-[15px] font-medium text-body">
            Selected report:{' '}
            <strong className="text-muted">
              {decodeURIComponent(reportName || '')}
            </strong>
          </span>

          <ActionMenu
            label="Export"
            icon={ArrowDownTrayIcon}
            disabled={!filteredRows.length}
            items={[
              { label: 'CSV', icon: TableCellsIcon, onClick: handleExport },
              {
                label: 'PDF',
                icon: DocumentTextIcon,
                onClick: handleExportPdf,
              },
            ]}
            menuClassName="w-32"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="loading-container">
          <LoadingSpinner size="md" />
        </div>
      ) : isNotFoundError(error) ? (
        <div className={noticeContainerClass}>
          <p className={noticeTextClass}>
            This group has no data for the selected period
          </p>
        </div>
      ) : error ? (
        <ErrorDisplay
          error={error}
          context="loading endpoint availability and reliability results"
        />
      ) : (
        <>
          <MonthlyEndpointsTable
            rows={paginatedRows}
            months={months}
            onDrillDown={onDrillDown}
            thresholds={thresholds}
          />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalElements={totalElements}
            itemLabel="endpoints"
            onPrev={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            onNext={() =>
              setCurrentPage((prev) => Math.min(totalPages, prev + 1))
            }
          />
        </>
      )}
    </div>
  )
}

export default AREndpointsContent

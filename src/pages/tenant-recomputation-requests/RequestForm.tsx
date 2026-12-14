import DateTimeInput from '@/pages/tenant-recomputations/DateTimeInput'
import AffectedItemsSelect from './AffectedItemsSelect'
import ReportsSelect from './ReportsSelect'
import type { ReactNode } from 'react'
import type { ReportChoice } from './ReportsSelect'
import type { RequestFormData, RequestFormErrors } from './utils/requestForm'

interface RequestFormProps {
  formData: RequestFormData
  errors: RequestFormErrors
  reports: ReportChoice[]
  reportIds: string[]
  itemKeys: string[]
  offeredItemKeys: string[]
  isReportsLoading: boolean
  reportsError: Error | null
  isElementsLoading: boolean
  elementsError: Error | null
  onFieldChange: (name: keyof RequestFormData, value: string) => void
  onReportIdsChange: (value: string[]) => void
  onItemKeysChange: (value: string[]) => void
}

interface FormSectionProps {
  title: string
  description: string
  children: ReactNode
}

interface RequiredFieldProps {
  id: string
  label: string
  error?: string
  children: ReactNode
}

const sectionClass =
  'grid grid-cols-1 md:grid-cols-[300px_1fr] gap-6 md:gap-12 xl:gap-16 2xl:gap-24 animate-fade-in'
const sectionContentClass =
  'bg-surface-muted border border-line rounded-lg px-6 py-4 flex flex-col gap-3'
const labelClass = 'text-sm font-medium text-body mb-1'
const helperClass = 'text-xs text-muted mt-1'
const errorClass = 'text-red-600 text-sm mt-1'

const FormSection = ({ title, description, children }: FormSectionProps) => (
  <div className={sectionClass}>
    <div className="pt-2 pl-2">
      <h2 className="section-title">{title}</h2>
      <p className="section-description">{description}</p>
    </div>
    <div className={sectionContentClass}>{children}</div>
  </div>
)

const RequiredField = ({ id, label, error, children }: RequiredFieldProps) => (
  <div className="flex flex-col">
    <label htmlFor={id} className={labelClass}>
      {label} <span className="required">*</span>
    </label>
    {children}
    {error && <p className={errorClass}>{error}</p>}
  </div>
)

const RequestForm = ({
  formData,
  errors,
  reports,
  reportIds,
  itemKeys,
  offeredItemKeys,
  isReportsLoading,
  reportsError,
  isElementsLoading,
  elementsError,
  onFieldChange,
  onReportIdsChange,
  onItemKeysChange,
}: RequestFormProps) => {
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    onFieldChange(e.target.name as keyof RequestFormData, e.target.value)
  }

  const itemsPlaceholder =
    reportIds.length === 0
      ? 'Choose a report first'
      : isElementsLoading
        ? 'Loading services and hostnames...'
        : 'Choose services and hostnames'

  const itemsNote =
    reportIds.length > 0 &&
    !isElementsLoading &&
    !elementsError &&
    offeredItemKeys.length === 0
      ? 'The chosen reports have no services and hostnames to choose from.'
      : ''

  return (
    <>
      <FormSection
        title="The problem"
        description="Explain the issue that needs a recomputation"
      >
        <RequiredField
          id="request-description"
          label="Problem description"
          error={errors.description}
        >
          <textarea
            id="request-description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Describe the problem you noticed in the results"
            rows={2}
          />
        </RequiredField>
      </FormSection>

      <FormSection
        title="Period and reports"
        description="Choose the time period that is affected and the reports to recalculate"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <RequiredField id="request-period-start" label="Period start (UTC)">
            <DateTimeInput
              id="request-period-start"
              name="periodStart"
              value={formData.periodStart}
              error={errors.periodStart}
              onChange={(value) => onFieldChange('periodStart', value)}
            />
          </RequiredField>
          <RequiredField id="request-period-end" label="Period end (UTC)">
            <DateTimeInput
              id="request-period-end"
              name="periodEnd"
              value={formData.periodEnd}
              error={errors.periodEnd}
              onChange={(value) => onFieldChange('periodEnd', value)}
            />
          </RequiredField>
        </div>

        <div
          role="group"
          aria-labelledby="request-reports-label"
          className="flex flex-col"
        >
          <span id="request-reports-label" className={labelClass}>
            Reports to recalculate
          </span>
          {isReportsLoading ? (
            <p className="text-sm text-muted">Loading reports...</p>
          ) : (
            <ReportsSelect
              reports={reports}
              value={reportIds}
              onChange={onReportIdsChange}
            />
          )}
          {reportsError ? (
            <p className={errorClass}>
              Could not load the reports: {reportsError.message}
            </p>
          ) : (
            !isReportsLoading &&
            reports.length === 0 && (
              <p className={helperClass}>This tenant has no reports yet</p>
            )
          )}
        </div>
      </FormSection>

      <FormSection
        title="Affected services and hostnames"
        description="Choose the services or hostnames that the problem affects"
      >
        <div className="flex flex-col">
          <span className={labelClass}>Services and hostnames</span>
          <AffectedItemsSelect
            value={itemKeys}
            offered={offeredItemKeys}
            placeholder={itemsPlaceholder}
            disabled={reportIds.length === 0 || isElementsLoading}
            onChange={onItemKeysChange}
          />
          {elementsError && (
            <p className={errorClass}>
              Could not load the services and hostnames: {elementsError.message}
            </p>
          )}
          {itemsNote && <p className={helperClass}>{itemsNote}</p>}
        </div>
      </FormSection>

      <FormSection
        title="Contact details"
        description="Provide information about the person making the request"
      >
        <div className="@container">
          <div className="grid grid-cols-1 @xl:grid-cols-2 gap-4">
            <RequiredField
              id="request-requester-name"
              label="Name"
              error={errors.requesterName}
            >
              <input
                type="text"
                id="request-requester-name"
                name="requesterName"
                value={formData.requesterName}
                onChange={handleInputChange}
              />
            </RequiredField>
            <RequiredField
              id="request-requester-email"
              label="Email"
              error={errors.requesterEmail}
            >
              <input
                type="email"
                id="request-requester-email"
                name="requesterEmail"
                value={formData.requesterEmail}
                onChange={handleInputChange}
              />
            </RequiredField>
          </div>
        </div>
      </FormSection>
    </>
  )
}

export default RequestForm

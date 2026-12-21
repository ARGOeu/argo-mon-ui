import Card from '@/components/Card'
import SelectDropdown from '@/components/SelectDropdown'
import DateTimeInput from './DateTimeInput'
import type { ReactNode } from 'react'
import type { SelectOption } from '@/components/SelectDropdown'
import type {
  RecomputationFormData,
  RecomputationFormErrors,
} from './utils/recomputationForm'

interface RecomputationDetailsCardProps {
  formData: RecomputationFormData
  errors: RecomputationFormErrors
  reportOptions: SelectOption[]
  isReportsLoading: boolean
  reportsError?: Error | null
  requestOptions: SelectOption[]
  isRequestsLoading: boolean
  requestsError?: Error | null
  onFieldChange: (name: keyof RecomputationFormData, value: string) => void
  onReportChange: (value: string) => void
}

interface RequiredFieldProps {
  id: string
  label: string
  error?: string
  children: ReactNode
}

const labelClass = 'text-sm font-medium text-body mb-1'

const noRequestOption: SelectOption = { value: '', label: 'No request' }

const RequiredField = ({ id, label, error, children }: RequiredFieldProps) => (
  <div className="flex flex-col">
    <label htmlFor={id} className={labelClass}>
      {label} <span className="required">*</span>
    </label>
    {children}
    {error && <p className="text-red-600 text-sm mt-1">{error}</p>}
  </div>
)

const RecomputationDetailsCard = ({
  formData,
  errors,
  reportOptions,
  isReportsLoading,
  reportsError,
  requestOptions,
  isRequestsLoading,
  requestsError,
  onFieldChange,
  onReportChange,
}: RecomputationDetailsCardProps) => {
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    onFieldChange(e.target.name as keyof RecomputationFormData, e.target.value)
  }

  return (
    <Card>
      <section className="flex flex-col gap-3 px-6 pt-4 pb-5">
        <div>
          <h2 className="section-title">Recomputation details</h2>
          <p className="section-description">
            Choose the report and the period whose results should be
            recalculated
          </p>
        </div>

        <div className="flex flex-col">
          <label className={labelClass}>
            Report <span className="required">*</span>
          </label>
          <SelectDropdown
            value={formData.report}
            onChange={onReportChange}
            options={reportOptions}
            placeholder={
              isReportsLoading ? 'Loading reports...' : 'Choose a report'
            }
            disabled={isReportsLoading}
            searchable
          />
          {errors.report && (
            <p className="text-red-600 text-sm mt-1">{errors.report}</p>
          )}
          {reportsError ? (
            <p className="text-red-600 text-sm mt-1">
              Could not load the reports: {reportsError.message}
            </p>
          ) : (
            !isReportsLoading &&
            reportOptions.length === 0 && (
              <p className="text-xs text-muted mt-1">
                This tenant has no reports yet.
              </p>
            )
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <RequiredField
            id="recomputation-start-time"
            label="Period start (UTC)"
          >
            <DateTimeInput
              id="recomputation-start-time"
              name="start_time"
              value={formData.start_time}
              error={errors.start_time}
              onChange={(value) => onFieldChange('start_time', value)}
            />
          </RequiredField>
          <RequiredField id="recomputation-end-time" label="Period end (UTC)">
            <DateTimeInput
              id="recomputation-end-time"
              name="end_time"
              value={formData.end_time}
              error={errors.end_time}
              onChange={(value) => onFieldChange('end_time', value)}
            />
          </RequiredField>
        </div>

        <RequiredField
          id="recomputation-reason"
          label="Reason"
          error={errors.reason}
        >
          <textarea
            id="recomputation-reason"
            name="reason"
            value={formData.reason}
            onChange={handleInputChange}
            placeholder="Explain why the results need to be recalculated"
            rows={2}
          />
        </RequiredField>

        <div className="@container">
          <div className="grid grid-cols-1 @xl:grid-cols-2 gap-5">
            <RequiredField
              id="recomputation-requester-name"
              label="Requester name"
              error={errors.requester_name}
            >
              <input
                type="text"
                id="recomputation-requester-name"
                name="requester_name"
                value={formData.requester_name}
                onChange={handleInputChange}
              />
            </RequiredField>
            <RequiredField
              id="recomputation-requester-email"
              label="Requester email"
              error={errors.requester_email}
            >
              <input
                type="email"
                id="recomputation-requester-email"
                name="requester_email"
                value={formData.requester_email}
                onChange={handleInputChange}
              />
            </RequiredField>
          </div>
        </div>

        <div className="flex flex-col">
          <label className={labelClass}>Associated request</label>
          <SelectDropdown
            value={formData.recomputation_request_id}
            onChange={(value) =>
              onFieldChange('recomputation_request_id', value)
            }
            options={[noRequestOption, ...requestOptions]}
            placeholder={
              isRequestsLoading ? 'Loading requests...' : 'No request'
            }
            disabled={isRequestsLoading}
            searchable
          />
          {requestsError && (
            <p className="text-red-600 text-sm mt-1">
              Could not load the requests: {requestsError.message}
            </p>
          )}
        </div>
      </section>
    </Card>
  )
}

export default RecomputationDetailsCard

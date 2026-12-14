import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  useCreateRecomputationRequestMutation,
  useGetRecomputationRequest,
  useUpdateRecomputationRequestMutation,
} from '@/hooks/useRecomputationRequests'
import { useGetRecomputationElementsOfReports } from '@/hooks/useRecomputations'
import { useGetTenantReports } from '@/hooks/useTenants'
import { isNotFoundError } from '@/utils/isNotFoundError'
import { useAuth } from '@/auth/useAuth'
import { toast } from 'sonner'
import Button from '@/components/Button'
import ErrorDisplay from '@/components/ErrorDisplay'
import LoadingSpinner from '@/components/LoadingSpinner'
import NotFoundMessage from '@/components/NotFoundMessage'
import PageHeader from '@/components/PageHeader'
import { getTodayPeriod } from '@/pages/tenant-recomputations/utils/recomputationDates'
import RequestForm from './RequestForm'
import { useRequestPermissions } from './useRequestPermissions'
import { getAvailableItemKeys } from './utils/affectedItems'
import {
  buildRequestBody,
  emptyRequestForm,
  isRequestFormComplete,
  requestToFormData,
  requestToItemKeys,
  validateAllRequestFields,
  validateRequestField,
} from './utils/requestForm'
import type { ReportChoice } from './ReportsSelect'
import type { RequestFormData, RequestFormErrors } from './utils/requestForm'

const notEditableError = new Error(
  'Only a request that is submitted or under review can be edited',
)

const showSaveError = (
  error: Error & { errors?: string[] },
  action: string,
): void => {
  if (error.errors && error.errors.length > 0) {
    toast.error(
      <div>
        {error.errors.map((err, idx) => (
          <div key={idx}>{err}</div>
        ))}
      </div>,
    )
  } else {
    toast.error(`Failed to ${action} request: ${error.message}`)
  }
}

const CreateRecomputationRequest = () => {
  const { id: tenantId, requestId } = useParams<{
    id: string
    requestId?: string
  }>()
  const isEditMode = Boolean(requestId)
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { canManage, isResolved, canModify } = useRequestPermissions()
  const listPath = `/tenants/${tenantId}/recomputations/requests`

  const [formData, setFormData] = useState<RequestFormData>(() => {
    const period = getTodayPeriod()
    return {
      ...emptyRequestForm,
      periodStart: isEditMode ? '' : period.start,
      periodEnd: isEditMode ? '' : period.end,
    }
  })
  const [errors, setErrors] = useState<RequestFormErrors>({})
  const [reportIds, setReportIds] = useState<string[]>([])
  const [itemKeys, setItemKeys] = useState<string[]>([])
  const loadedRequestIdRef = useRef<string | null>(null)
  const isSubmittingRef = useRef(false)

  const {
    data: request,
    isLoading: isRequestLoading,
    error: requestError,
  } = useGetRecomputationRequest(tenantId ?? '', requestId ?? '', isEditMode)

  const {
    data: tenantReports,
    isLoading: isReportsLoading,
    error: reportsError,
  } = useGetTenantReports(tenantId ?? '')

  const elementResults = useGetRecomputationElementsOfReports(
    tenantId ?? '',
    reportIds,
    canManage,
  )
  const isElementsLoading = elementResults.some((result) => result.isLoading)
  const elementsError =
    elementResults.find((result) => result.error)?.error ?? null
  const offeredItemKeys = getAvailableItemKeys(
    elementResults.flatMap((result) => result.data ?? []),
  )

  const createMutation = useCreateRecomputationRequestMutation()
  const updateMutation = useUpdateRecomputationRequestMutation()
  const isSaving = createMutation.isPending || updateMutation.isPending

  useEffect(() => {
    if (isEditMode || !profile) {
      return
    }
    setFormData((prev) =>
      prev.requesterName || prev.requesterEmail
        ? prev
        : {
            ...prev,
            requesterName:
              `${profile.name ?? ''} ${profile.surname ?? ''}`.trim(),
            requesterEmail: profile.email ?? '',
          },
    )
  }, [isEditMode, profile])

  useEffect(() => {
    if (isResolved && !canManage) {
      navigate(listPath, { replace: true })
    }
  }, [isResolved, canManage, navigate, listPath])

  useEffect(() => {
    if (!isEditMode || !request || loadedRequestIdRef.current === request.id) {
      return
    }
    loadedRequestIdRef.current = request.id
    const loadedFormData = requestToFormData(request)
    setFormData(loadedFormData)
    setErrors(validateAllRequestFields(loadedFormData))
    setReportIds(request.report_ids)
    setItemKeys(requestToItemKeys(request))
  }, [isEditMode, request])

  const reports: ReportChoice[] = [
    ...(tenantReports ?? []),
    ...reportIds
      .filter((id) => !tenantReports?.some((report) => report.id === id))
      .map((id) => ({ id, name: id })),
  ]

  const isFormValid = isRequestFormComplete(formData)
  const isEditBlocked = isEditMode && !!request && !canModify(request)

  const handleFieldChange = (name: keyof RequestFormData, value: string) => {
    const next = { ...formData, [name]: value }
    setFormData(next)
    setErrors((prev) => {
      const updated = { ...prev, [name]: validateRequestField(name, next) }
      if (name === 'periodStart' && next.periodEnd) {
        updated.periodEnd = validateRequestField('periodEnd', next)
      }
      return updated
    })
  }

  const handleFormKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
      e.preventDefault()
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!tenantId || !isFormValid || isSaving || isSubmittingRef.current) {
      return
    }
    isSubmittingRef.current = true
    const data = buildRequestBody(formData, reportIds, itemKeys)

    if (isEditMode && requestId) {
      updateMutation.mutate(
        { tenantId, requestId, data },
        {
          onSettled: () => {
            isSubmittingRef.current = false
          },
          onSuccess: () => {
            toast.success('Request updated successfully!')
            navigate(listPath)
          },
          onError: (error: Error & { errors?: string[] }) =>
            showSaveError(error, 'update'),
        },
      )
    } else {
      createMutation.mutate(
        { tenantId, data },
        {
          onSettled: () => {
            isSubmittingRef.current = false
          },
          onSuccess: () => {
            toast.success('Request submitted successfully!')
            navigate(listPath)
          },
          onError: (error: Error & { errors?: string[] }) =>
            showSaveError(error, 'submit'),
        },
      )
    }
  }

  const isFormLoading = (isEditMode && isRequestLoading) || !canManage
  const submitLabel = isSaving
    ? isEditMode
      ? 'Saving...'
      : 'Submitting...'
    : isEditMode
      ? 'Save changes'
      : 'Submit request'

  return (
    <div className="page-container mb-8">
      <PageHeader
        className="flex-wrap gap-3 !items-end"
        title={isEditMode ? 'Edit request' : 'Request a recomputation'}
        subtitle="Provide the details of the results that need to be recalculated"
        navigateTo={{ label: 'Back to requests', to: listPath }}
      >
        {!isFormLoading && !requestError && !isEditBlocked && (
          <Button
            type="submit"
            form="recomputation-request-form"
            variant="primary"
            size="md"
            disabled={isSaving || !isFormValid}
          >
            {submitLabel}
          </Button>
        )}
      </PageHeader>

      {isFormLoading ? (
        <div className="loading-container">
          <LoadingSpinner size="md" />
        </div>
      ) : isNotFoundError(requestError) ? (
        <NotFoundMessage message="Recomputation request not found" />
      ) : requestError ? (
        <div className="mt-6">
          <ErrorDisplay error={requestError} context="request" />
        </div>
      ) : isEditBlocked ? (
        <div className="mt-6">
          <ErrorDisplay error={notEditableError} context="request" />
        </div>
      ) : (
        <form
          id="recomputation-request-form"
          onSubmit={handleSubmit}
          onKeyDown={handleFormKeyDown}
          noValidate
          className="flex flex-col gap-7 mt-6"
        >
          <RequestForm
            formData={formData}
            errors={errors}
            reports={reports}
            reportIds={reportIds}
            itemKeys={itemKeys}
            offeredItemKeys={offeredItemKeys}
            isReportsLoading={isReportsLoading}
            reportsError={reportsError}
            isElementsLoading={isElementsLoading}
            elementsError={elementsError}
            onFieldChange={handleFieldChange}
            onReportIdsChange={setReportIds}
            onItemKeysChange={setItemKeys}
          />
        </form>
      )}
    </div>
  )
}

export default CreateRecomputationRequest

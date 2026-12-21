import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  useCreateRecomputationMutation,
  useGetRecomputation,
  useGetRecomputationElements,
  useLinkRecomputationRequestMutation,
  useUnlinkRecomputationRequestMutation,
  useUpdateRecomputationMutation,
} from '@/hooks/useRecomputations'
import { useGetRecomputationRequests } from '@/hooks/useRecomputationRequests'
import { useGetTenantReports } from '@/hooks/useTenants'
import { useAuth } from '@/auth/useAuth'
import { toast } from 'sonner'
import Badge from '@/components/Badge'
import Button from '@/components/Button'
import ConfirmDialog from '@/components/ConfirmDialog'
import ErrorDisplay from '@/components/ErrorDisplay'
import LoadingSpinner from '@/components/LoadingSpinner'
import NotFoundMessage from '@/components/NotFoundMessage'
import PageHeader from '@/components/PageHeader'
import { recomputationStatusBadgeClass } from '@/utils/badges'
import { isNotFoundError } from '@/utils/isNotFoundError'
import AdjustmentTypeCard from './AdjustmentTypeCard'
import ExcludedChecksCard from './ExcludedChecksCard'
import ExcludedGroupsCard from './ExcludedGroupsCard'
import ExcludedNodesCard from './ExcludedNodesCard'
import RecomputationDetailsCard from './RecomputationDetailsCard'
import RequestBodyPanel from './RequestBodyPanel'
import StatusOverridesCard from './StatusOverridesCard'
import { getTodayPeriod } from './utils/recomputationDates'
import { getRequestLabel } from './utils/requestLabel'
import {
  setSelectionField,
  countFilledFields,
  getGroups,
} from './utils/recomputationElements'
import {
  adjustmentCategories,
  buildRecomputationDefinitionRequest,
  createCheckDraft,
  createNodeDraft,
  createOverrideDraft,
  expandChecks,
  expandOverrides,
  getSavedCategories,
  isFormComplete,
  recomputationToChecks,
  recomputationToFormData,
  recomputationToNodes,
  recomputationToOverrides,
  validateAllFormFields,
  validateFormField,
} from './utils/recomputationForm'
import type { SelectOption } from '@/components/SelectDropdown'
import type { OverrideField } from './StatusOverrideItem'
import type { ElementField } from './utils/recomputationElements'
import type {
  AdjustmentCategory,
  CheckDraft,
  NodeDraft,
  OverrideDraft,
  RecomputationFormData,
  RecomputationFormErrors,
} from './utils/recomputationForm'
import type {
  RecomputationElement,
  RecomputationState,
} from '@/types/recomputations'

const emptyElements: RecomputationElement[] = []

const maxRequestOptions = 100

const reportBoundItems: Record<AdjustmentCategory | '', string> = {
  overrides: 'status changes',
  groups: 'groups',
  checks: 'metrics',
  nodes: 'monitoring sources',
  '': 'groups and metrics',
}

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
    toast.error(`Failed to ${action} recomputation: ${error.message}`)
  }
}

const CreateRecomputation = () => {
  const { id: tenantId, recomputationId } = useParams<{
    id: string
    recomputationId?: string
  }>()
  const isEditMode = Boolean(recomputationId)
  const navigate = useNavigate()
  const { profile } = useAuth()
  const listPath = `/tenants/${tenantId}/recomputations`

  const [formData, setFormData] = useState<RecomputationFormData>(() => {
    const period = getTodayPeriod()
    return {
      report: '',
      start_time: isEditMode ? '' : period.start,
      end_time: isEditMode ? '' : period.end,
      reason: '',
      requester_name: '',
      requester_email: '',
      recomputation_request_id: '',
    }
  })
  const [errors, setErrors] = useState<RecomputationFormErrors>({})
  const [groups, setGroups] = useState<string[]>([])
  const [checks, setChecks] = useState<CheckDraft[]>([])
  const [nodes, setNodes] = useState<NodeDraft[]>([])
  const [overrides, setOverrides] = useState<OverrideDraft[]>([])
  const [category, setCategory] = useState<AdjustmentCategory | ''>('')
  const [pendingReport, setPendingReport] = useState<string | null>(null)
  const loadedRecomputationIdRef = useRef<string | null>(null)
  const isSubmittingRef = useRef(false)

  const {
    data: recomputation,
    isLoading: isRecomputationLoading,
    error: recomputationError,
  } = useGetRecomputation(tenantId ?? '', recomputationId ?? '', isEditMode)

  const {
    data: reports,
    isLoading: isReportsLoading,
    error: reportsError,
  } = useGetTenantReports(tenantId ?? '')
  const selectedReport = reports?.find(
    (report) => report.name === formData.report,
  )
  const {
    data: elementsData,
    isLoading: isElementsLoading,
    error: elementsError,
  } = useGetRecomputationElements(
    tenantId ?? '',
    selectedReport?.id ?? '',
    !!selectedReport,
  )
  const elements = elementsData ?? emptyElements
  const groupNames = useMemo(() => getGroups(elements), [elements])

  const {
    data: requestsData,
    isLoading: isRequestsLoading,
    error: requestsError,
  } = useGetRecomputationRequests(tenantId ?? '', 1, maxRequestOptions)

  const createMutation = useCreateRecomputationMutation()
  const updateMutation = useUpdateRecomputationMutation()
  const linkMutation = useLinkRecomputationRequestMutation()
  const unlinkMutation = useUnlinkRecomputationRequestMutation()
  const isSaving =
    createMutation.isPending ||
    updateMutation.isPending ||
    linkMutation.isPending ||
    unlinkMutation.isPending

  useEffect(() => {
    if (isEditMode || !profile) {
      return
    }
    setFormData((prev) =>
      prev.requester_name || prev.requester_email
        ? prev
        : {
            ...prev,
            requester_name:
              `${profile.name ?? ''} ${profile.surname ?? ''}`.trim(),
            requester_email: profile.email ?? '',
          },
    )
  }, [isEditMode, profile])

  // Fill the form once with the saved recomputation
  useEffect(() => {
    if (
      !isEditMode ||
      !recomputation ||
      loadedRecomputationIdRef.current === recomputation.id
    ) {
      return
    }
    loadedRecomputationIdRef.current = recomputation.id
    const loadedFormData = recomputationToFormData(recomputation)
    setFormData(loadedFormData)
    setErrors(validateAllFormFields(loadedFormData))
    setGroups(recomputation.exclude ?? [])
    setChecks(recomputationToChecks(recomputation))
    setNodes(recomputationToNodes(recomputation))
    setOverrides(recomputationToOverrides(recomputation))
    const saved = getSavedCategories(recomputation)
    setCategory(saved.length === 1 ? saved[0] : '')
  }, [isEditMode, recomputation])

  // A saved recomputation made elsewhere can have several options. It keeps all of them
  const hasSeveralCategories =
    isEditMode &&
    !!recomputation &&
    getSavedCategories(recomputation).length > 1
  const isCategoryLocked = isEditMode && category === 'overrides'
  const categoryOptions = adjustmentCategories.filter(
    (option) => !isEditMode || option.value !== 'overrides' || isCategoryLocked,
  )
  const isCategoryDisabled = isCategoryLocked || !formData.report
  const isCategoryShown = (type: AdjustmentCategory): boolean =>
    hasSeveralCategories || category === type

  const reportOptions: SelectOption[] = (reports ?? []).map((report) => ({
    value: report.name,
    label: report.disabled ? `${report.name} (disabled)` : report.name,
  }))
  if (
    formData.report &&
    !reportOptions.some((option) => option.value === formData.report)
  ) {
    reportOptions.unshift({ value: formData.report, label: formData.report })
  }

  const requestOptions: SelectOption[] = (requestsData?.content ?? []).map(
    (request) => ({
      value: request.id,
      label: getRequestLabel(request),
    }),
  )
  if (
    formData.recomputation_request_id &&
    !isRequestsLoading &&
    !requestOptions.some(
      (option) => option.value === formData.recomputation_request_id,
    )
  ) {
    requestOptions.unshift({
      value: formData.recomputation_request_id,
      label: formData.recomputation_request_id,
    })
  }

  const canPickElements = elements.length > 0
  const getElementsNote = (): string => {
    if (!formData.report) {
      return 'Choose a report to load its metrics, groups and services.'
    }
    if (isReportsLoading || isElementsLoading) {
      return 'Loading the metrics of the report...'
    }
    if (!selectedReport) {
      return 'This report no longer exists, so its metrics cannot be listed.'
    }
    if (elementsError) {
      return `Could not load the metrics of the report: ${elementsError.message}`
    }
    return 'This report has no metrics to choose from.'
  }

  // The element list can be very big, so this is only recalculated when it or the items change.
  const excludedMetrics = useMemo(
    () => expandChecks(elements, checks),
    [elements, checks],
  )
  const statusChanges = useMemo(
    () => expandOverrides(elements, overrides),
    [elements, overrides],
  )
  const requestBody = buildRecomputationDefinitionRequest(
    formData,
    groups,
    excludedMetrics,
    nodes,
    statusChanges,
    !isEditMode,
  )
  const itemCounts = {
    overrides: overrides.length,
    groups: groups.length,
    checks: checks.length,
    nodes: nodes.length,
  }

  const hasActionItem =
    isEditMode || (category !== '' && itemCounts[category] > 0)

  const isFormValid =
    isFormComplete(formData, checks, nodes, overrides, isEditMode) &&
    hasActionItem

  const handleFieldChange = (
    name: keyof RecomputationFormData,
    value: string,
  ) => {
    const next = { ...formData, [name]: value }
    setFormData(next)
    setErrors((prev) => {
      const updated = { ...prev, [name]: validateFormField(name, next) }
      if (name === 'start_time' && next.end_time) {
        updated.end_time = validateFormField('end_time', next)
      }
      return updated
    })
    if (name === 'start_time' || name === 'end_time') {
      setNodes((prev) => prev.map((node) => ({ ...node, [name]: value })))
    }
  }

  const applyReport = (report: string) => {
    setFormData((prev) => ({ ...prev, report }))
    setErrors((prev) => ({ ...prev, report: '' }))
    setGroups([])
    setChecks(category === 'checks' ? [createCheckDraft()] : [])
    if (!isEditMode) {
      setOverrides(category === 'overrides' ? [createOverrideDraft()] : [])
    }
  }

  const handleReportChange = (value: string) => {
    if (value === formData.report) {
      return
    }
    const hasReportAdjustments =
      groups.length > 0 ||
      checks.some((check) => countFilledFields(check) > 0) ||
      (!isEditMode &&
        overrides.some(
          (override) => countFilledFields(override) > 0 || !!override.state,
        ))
    if (formData.report && hasReportAdjustments) {
      setPendingReport(value)
    } else {
      applyReport(value)
    }
  }

  const handleReportConfirm = () => {
    if (pendingReport !== null) {
      applyReport(pendingReport)
    }
    setPendingReport(null)
  }

  const newNode = (): NodeDraft =>
    createNodeDraft({
      start_time: formData.start_time,
      end_time: formData.end_time,
    })

  const handleCategoryChange = (value: AdjustmentCategory) => {
    if (value === category) {
      return
    }
    setCategory(value)
    setGroups([])
    setChecks(value === 'checks' ? [createCheckDraft()] : [])
    setNodes(value === 'nodes' ? [newNode()] : [])
    setOverrides(value === 'overrides' ? [createOverrideDraft()] : [])
  }

  const handleCheckChange = (
    id: string,
    field: ElementField,
    value: string | string[],
  ) =>
    setChecks((prev) =>
      prev.map((check) =>
        check.id === id
          ? setSelectionField(elements, check, field, value)
          : check,
      ),
    )

  const handleCheckRemove = (id: string) =>
    setChecks((prev) => prev.filter((check) => check.id !== id))

  const handleNodeAdd = () => setNodes((prev) => [...prev, newNode()])

  const handleNodeHostChange = (id: string, host: string) =>
    setNodes((prev) =>
      prev.map((node) => (node.id === id ? { ...node, host } : node)),
    )

  const handleNodeRemove = (id: string) =>
    setNodes((prev) => prev.filter((node) => node.id !== id))

  const handleOverrideChange = (
    id: string,
    field: OverrideField,
    value: string | string[],
  ) =>
    setOverrides((prev) =>
      prev.map((override) => {
        if (override.id !== id) {
          return override
        }
        return field === 'state'
          ? { ...override, state: value as RecomputationState }
          : setSelectionField(elements, override, field, value)
      }),
    )

  const handleOverrideRemove = (id: string) =>
    setOverrides((prev) => prev.filter((override) => override.id !== id))

  const handleFormKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
      e.preventDefault()
    }
  }

  const saveRequestLink = async (
    savedRecomputationId: string,
    previousRequestId: string,
  ): Promise<boolean> => {
    const nextRequestId = formData.recomputation_request_id
    if (!tenantId || nextRequestId === previousRequestId) {
      return true
    }
    try {
      if (previousRequestId) {
        await unlinkMutation.mutateAsync({
          tenantId,
          recomputationId: savedRecomputationId,
          requestId: previousRequestId,
        })
      }
      if (nextRequestId) {
        await linkMutation.mutateAsync({
          tenantId,
          recomputationId: savedRecomputationId,
          requestId: nextRequestId,
        })
      }
      return true
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Unknown error'
      toast.error(
        `The recomputation was saved, but its request link could not be saved: ${reason}`,
      )
      return false
    }
  }

  const handleSaved = async (
    savedRecomputationId: string,
    previousRequestId: string,
    successMessage: string,
  ) => {
    const isLinkSaved = await saveRequestLink(
      savedRecomputationId,
      previousRequestId,
    )
    isSubmittingRef.current = false
    if (isLinkSaved) {
      toast.success(successMessage)
      navigate(listPath)
    } else if (!isEditMode) {
      navigate(`${listPath}/${savedRecomputationId}/edit`)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!tenantId || !isFormValid || isSaving || isSubmittingRef.current) {
      return
    }
    isSubmittingRef.current = true

    if (isEditMode && recomputationId) {
      const previousRequestId = recomputation?.recomputation_request_id ?? ''
      updateMutation.mutate(
        { tenantId, recomputationId, data: requestBody },
        {
          onSuccess: (message) =>
            handleSaved(
              recomputationId,
              previousRequestId,
              message || 'Recomputation updated successfully!',
            ),
          onError: (error: Error & { errors?: string[] }) => {
            isSubmittingRef.current = false
            showSaveError(error, 'update')
          },
        },
      )
    } else {
      createMutation.mutate(
        { tenantId, data: requestBody },
        {
          onSuccess: ({ id }) =>
            handleSaved(id, '', 'Recomputation declared successfully!'),
          onError: (error: Error & { errors?: string[] }) => {
            isSubmittingRef.current = false
            showSaveError(error, 'declare')
          },
        },
      )
    }
  }

  const categoryNote = !formData.report
    ? 'Choose a report first'
    : isCategoryLocked
      ? 'Saved status changes cannot be removed, so the action cannot change'
      : isEditMode
        ? 'Status changes can only be added when a recomputation is created'
        : undefined

  const isFormLoading = isEditMode && isRecomputationLoading

  const submitLabel = isSaving
    ? 'Saving...'
    : isEditMode
      ? 'Save changes'
      : 'Declare recomputation'

  return (
    <div className="page-container mb-8">
      <ConfirmDialog
        isOpen={pendingReport !== null}
        title="Change the report?"
        message={`The ${reportBoundItems[hasSeveralCategories ? '' : category]} you chose belong to the ${formData.report} report. Changing the report removes them.`}
        confirmLabel="Change report"
        cancelLabel="Keep report"
        onConfirm={handleReportConfirm}
        onCancel={() => setPendingReport(null)}
      />

      <PageHeader
        className="flex-wrap gap-3 !items-end"
        title={
          isEditMode ? (
            <span className="inline-flex items-center gap-3">
              Edit recomputation
              {recomputation && (
                <Badge
                  size="lg"
                  className={
                    recomputationStatusBadgeClass[recomputation.status]
                  }
                >
                  {recomputation.status.charAt(0).toUpperCase() +
                    recomputation.status.slice(1)}
                </Badge>
              )}
            </span>
          ) : (
            'Declare recomputation'
          )
        }
        subtitle={
          isEditMode
            ? 'Update the recalculation for a past period'
            : 'Recalculate results for a past period'
        }
        navigateTo={{
          label: 'Back to recomputations',
          to: listPath,
        }}
      >
        {!isFormLoading && !recomputationError && (
          <Button
            type="submit"
            form="recomputation-form"
            variant="primary"
            size="md"
            className="xl:hidden"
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
      ) : isNotFoundError(recomputationError) ? (
        <NotFoundMessage message="Recomputation not found" />
      ) : recomputationError ? (
        <div className="mt-6">
          <ErrorDisplay error={recomputationError} context="recomputation" />
        </div>
      ) : (
        <div className="@container mt-4">
          <form
            id="recomputation-form"
            onSubmit={handleSubmit}
            onKeyDown={handleFormKeyDown}
            className="flex flex-col xl:flex-row xl:items-start gap-6 @7xl:gap-12 @[84rem]:gap-16"
          >
            <div className="flex flex-col gap-5 flex-1 min-w-0 @7xl:max-w-5xl">
              <RecomputationDetailsCard
                formData={formData}
                errors={errors}
                reportOptions={reportOptions}
                isReportsLoading={isReportsLoading}
                reportsError={reportsError}
                requestOptions={requestOptions}
                isRequestsLoading={isRequestsLoading}
                requestsError={requestsError}
                onFieldChange={handleFieldChange}
                onReportChange={handleReportChange}
              />

              <AdjustmentTypeCard
                value={category}
                options={categoryOptions}
                isRequired={!isEditMode}
                isDisabled={isCategoryDisabled}
                note={categoryNote}
                hasSeveralOptions={hasSeveralCategories}
                onChange={handleCategoryChange}
              >
                {isCategoryShown('overrides') && (
                  <StatusOverridesCard
                    overrides={overrides}
                    elements={elements}
                    isLocked={isEditMode}
                    canPick={canPickElements}
                    note={getElementsNote()}
                    onAdd={() =>
                      setOverrides((prev) => [...prev, createOverrideDraft()])
                    }
                    onChange={handleOverrideChange}
                    onRemove={handleOverrideRemove}
                  />
                )}

                {isCategoryShown('groups') && (
                  <ExcludedGroupsCard
                    elements={elements}
                    groups={groupNames}
                    selected={groups}
                    canPick={canPickElements}
                    note={getElementsNote()}
                    onChange={setGroups}
                  />
                )}

                {isCategoryShown('checks') && (
                  <ExcludedChecksCard
                    checks={checks}
                    elements={elements}
                    canPick={canPickElements}
                    note={getElementsNote()}
                    onAdd={() =>
                      setChecks((prev) => [...prev, createCheckDraft()])
                    }
                    onChange={handleCheckChange}
                    onRemove={handleCheckRemove}
                  />
                )}

                {isCategoryShown('nodes') && (
                  <ExcludedNodesCard
                    nodes={nodes}
                    onAdd={handleNodeAdd}
                    onHostChange={handleNodeHostChange}
                    onRemove={handleNodeRemove}
                  />
                )}
              </AdjustmentTypeCard>
            </div>

            <RequestBodyPanel
              action={
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="self-end max-xl:hidden"
                  disabled={isSaving || !isFormValid}
                >
                  {submitLabel}
                </Button>
              }
              method={isEditMode ? 'PUT' : 'POST'}
              path={
                isEditMode
                  ? '/v1/tenants/{id}/recomputation/definitions/{definition-id}'
                  : '/v1/tenants/{id}/recomputation/definitions'
              }
              body={requestBody}
              description="A live preview of what is sent to the server"
            />
          </form>
        </div>
      )}
    </div>
  )
}

export default CreateRecomputation

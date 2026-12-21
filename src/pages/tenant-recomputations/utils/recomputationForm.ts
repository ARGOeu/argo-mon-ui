import {
  countFilledFields,
  emptySelection,
  expandSelection,
  selectionFromFilter,
} from './recomputationElements'
import {
  isValidPeriod,
  toApiTimestamp,
  toDatetimeLocalUTC,
} from './recomputationDates'
import { groupChecks, groupOverrides } from './recomputationGrouping'
import type { ElementSelection } from './recomputationElements'
import type {
  AppliedStatusChange,
  ExcludedMetric,
  ExcludedMonitoringSource,
  Recomputation,
  RecomputationDefinitionRequest,
  RecomputationElement,
  RecomputationState,
} from '@/types/recomputations'

export type RecomputationFormData = {
  report: string
  start_time: string
  end_time: string
  reason: string
  requester_name: string
  requester_email: string
  recomputation_request_id: string
}

export type RecomputationFormErrors = Partial<
  Record<keyof RecomputationFormData, string>
>

export type CheckDraft = ElementSelection & {
  id: string
}

export type NodeDraft = {
  id: string
  host: string
  start_time: string
  end_time: string
}

export type OverrideDraft = ElementSelection & {
  id: string
  state: RecomputationState | ''
}

export const recomputationStates: RecomputationState[] = [
  'OK',
  'WARNING',
  'CRITICAL',
  'MISSING',
  'DOWNTIME',
  'UNKNOWN',
]

export type AdjustmentCategory = 'overrides' | 'groups' | 'checks' | 'nodes'

export const adjustmentCategories: {
  value: AdjustmentCategory
  label: string
}[] = [
  { value: 'overrides', label: 'Change statuses' },
  { value: 'groups', label: 'Exclude groups' },
  { value: 'checks', label: 'Exclude metrics' },
  { value: 'nodes', label: 'Ignore monitoring sources' },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

let nextDraftId = 0

const createDraftId = (): string => {
  nextDraftId += 1
  return `draft-${nextDraftId}`
}

const isValidEmail = (value: string): boolean =>
  EMAIL_PATTERN.test(value.trim())

export const createCheckDraft = (
  values: Partial<ElementSelection> = {},
): CheckDraft => ({
  ...emptySelection,
  ...values,
  id: createDraftId(),
})

export const createNodeDraft = (
  values: Partial<Omit<NodeDraft, 'id'>> = {},
): NodeDraft => ({
  host: '',
  start_time: '',
  end_time: '',
  ...values,
  id: createDraftId(),
})

export const createOverrideDraft = (
  values: Partial<ElementSelection> & { state?: RecomputationState | '' } = {},
): OverrideDraft => ({
  ...emptySelection,
  state: '',
  ...values,
  id: createDraftId(),
})

export const validateFormField = (
  name: keyof RecomputationFormData,
  formData: RecomputationFormData,
): string => {
  switch (name) {
    case 'report':
      return formData.report ? '' : 'Report is required'
    case 'start_time':
      return formData.start_time ? '' : 'Period start is required'
    case 'end_time':
      if (!formData.end_time) {
        return 'Period end is required'
      }
      if (
        formData.start_time &&
        !isValidPeriod(formData.start_time, formData.end_time)
      ) {
        return 'Period end must be later than period start'
      }
      return ''
    case 'reason':
      return formData.reason.trim() ? '' : 'Reason is required'
    case 'requester_name':
      return formData.requester_name.trim() ? '' : 'Name is required'
    case 'requester_email':
      if (!formData.requester_email.trim()) {
        return 'Email is required'
      }
      return isValidEmail(formData.requester_email)
        ? ''
        : 'Enter a valid email address'
    default:
      return ''
  }
}

export const validateAllFormFields = (
  formData: RecomputationFormData,
): RecomputationFormErrors => {
  const errors: RecomputationFormErrors = {}
  for (const name of Object.keys(formData) as (keyof RecomputationFormData)[]) {
    const error = validateFormField(name, formData)
    if (error) {
      errors[name] = error
    }
  }
  return errors
}

const isCheckComplete = (check: CheckDraft): boolean => !!check.metric

const isNodeComplete = (node: NodeDraft): boolean =>
  !!node.host.trim() && isValidPeriod(node.start_time, node.end_time)

const isOverrideComplete = (override: OverrideDraft): boolean =>
  countFilledFields(override) > 0 && !!override.state

export const isFormComplete = (
  formData: RecomputationFormData,
  checks: CheckDraft[],
  nodes: NodeDraft[],
  overrides: OverrideDraft[],
  areOverridesLocked: boolean,
): boolean =>
  !!formData.report &&
  isValidPeriod(formData.start_time, formData.end_time) &&
  !!formData.reason.trim() &&
  !!formData.requester_name.trim() &&
  isValidEmail(formData.requester_email) &&
  checks.every(isCheckComplete) &&
  nodes.every(isNodeComplete) &&
  (areOverridesLocked || overrides.every(isOverrideComplete))

export const expandChecks = (
  elements: RecomputationElement[],
  checks: CheckDraft[],
): ExcludedMetric[] =>
  checks
    .filter(isCheckComplete)
    .flatMap((check) => expandSelection(elements, check) as ExcludedMetric[])

export const expandOverrides = (
  elements: RecomputationElement[],
  overrides: OverrideDraft[],
): AppliedStatusChange[] =>
  overrides.filter(isOverrideComplete).flatMap((override) =>
    expandSelection(elements, override).map((entry) => ({
      ...entry,
      state: override.state as RecomputationState,
    })),
  )

export const buildRecomputationDefinitionRequest = (
  formData: RecomputationFormData,
  groups: string[],
  excludedMetrics: ExcludedMetric[],
  nodes: NodeDraft[],
  statusChanges: AppliedStatusChange[],
  includeOverrides: boolean,
): RecomputationDefinitionRequest => {
  const request: RecomputationDefinitionRequest = {
    requester_name: formData.requester_name.trim(),
    requester_email: formData.requester_email.trim(),
    reason: formData.reason.trim(),
    start_time: toApiTimestamp(formData.start_time),
    end_time: toApiTimestamp(formData.end_time),
    report: formData.report,
  }

  if (groups.length > 0) {
    request.exclude = groups
  }

  const excludedNodes: ExcludedMonitoringSource[] = nodes
    .filter(isNodeComplete)
    .map((node) => ({
      host: node.host.trim(),
      start_time: toApiTimestamp(node.start_time),
      end_time: toApiTimestamp(node.end_time),
    }))
  if (excludedNodes.length > 0) {
    request.exclude_monitoring_source = excludedNodes
  }

  if (excludedMetrics.length > 0) {
    request.exclude_metrics = excludedMetrics
  }

  if (includeOverrides && statusChanges.length > 0) {
    request.applied_status_changes = statusChanges
  }

  return request
}

export const recomputationToFormData = (
  recomputation: Recomputation,
): RecomputationFormData => ({
  report: recomputation.report,
  start_time: toDatetimeLocalUTC(recomputation.start_time),
  end_time: toDatetimeLocalUTC(recomputation.end_time),
  reason: recomputation.reason,
  requester_name: recomputation.requester_name,
  requester_email: recomputation.requester_email,
  recomputation_request_id: recomputation.recomputation_request_id ?? '',
})

export const getSavedCategories = (
  recomputation: Recomputation,
): AdjustmentCategory[] => {
  const saved: AdjustmentCategory[] = []
  if (recomputation.applied_status_changes?.length) {
    saved.push('overrides')
  }
  if (recomputation.exclude?.length) {
    saved.push('groups')
  }
  if (recomputation.exclude_metrics?.length) {
    saved.push('checks')
  }
  if (recomputation.exclude_monitoring_source?.length) {
    saved.push('nodes')
  }
  return saved
}

export const recomputationToChecks = (
  recomputation: Recomputation,
): CheckDraft[] =>
  groupChecks(
    (recomputation.exclude_metrics ?? []).map((excluded) =>
      createCheckDraft(selectionFromFilter(excluded)),
    ),
  )

export const recomputationToNodes = (
  recomputation: Recomputation,
): NodeDraft[] =>
  (recomputation.exclude_monitoring_source ?? []).map((source) =>
    createNodeDraft({
      host: source.host,
      start_time: toDatetimeLocalUTC(source.start_time),
      end_time: toDatetimeLocalUTC(source.end_time),
    }),
  )

export const recomputationToOverrides = (
  recomputation: Recomputation,
): OverrideDraft[] =>
  groupOverrides(
    (recomputation.applied_status_changes ?? []).map((change) =>
      createOverrideDraft({
        ...selectionFromFilter(change),
        state: change.state,
      }),
    ),
  )

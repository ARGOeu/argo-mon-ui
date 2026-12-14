import { isValidEmail } from '@/pages/tenant-topology/utils/topologyValidation'
import {
  isValidPeriod,
  toApiTimestamp,
  toDatetimeLocalUTC,
} from '@/pages/tenant-recomputations/utils/recomputationDates'
import { fromItemKey, toItemKey } from './affectedItems'
import type {
  RecomputationRequest,
  RecomputationRequestBody,
} from '@/types/recomputationRequests'

export type RequestFormData = {
  description: string
  periodStart: string
  periodEnd: string
  requesterName: string
  requesterEmail: string
}

export type RequestFormErrors = Partial<Record<keyof RequestFormData, string>>

export const emptyRequestForm: RequestFormData = {
  description: '',
  periodStart: '',
  periodEnd: '',
  requesterName: '',
  requesterEmail: '',
}

export const validateRequestField = (
  name: keyof RequestFormData,
  formData: RequestFormData,
): string => {
  switch (name) {
    case 'description':
      return formData.description.trim() ? '' : 'Description is required'
    case 'periodStart':
      return formData.periodStart ? '' : 'Period start is required'
    case 'periodEnd':
      if (!formData.periodEnd) {
        return 'Period end is required'
      }
      if (
        formData.periodStart &&
        !isValidPeriod(formData.periodStart, formData.periodEnd)
      ) {
        return 'Period end must be later than period start'
      }
      return ''
    case 'requesterName':
      return formData.requesterName.trim() ? '' : 'Name is required'
    case 'requesterEmail':
      if (!formData.requesterEmail.trim()) {
        return 'Email is required'
      }
      return isValidEmail(formData.requesterEmail.trim())
        ? ''
        : 'Enter a valid email address'
    default:
      return ''
  }
}

export const validateAllRequestFields = (
  formData: RequestFormData,
): RequestFormErrors => {
  const errors: RequestFormErrors = {}
  for (const name of Object.keys(formData) as (keyof RequestFormData)[]) {
    const error = validateRequestField(name, formData)
    if (error) {
      errors[name] = error
    }
  }
  return errors
}

export const isRequestFormComplete = (formData: RequestFormData): boolean =>
  Object.keys(validateAllRequestFields(formData)).length === 0

export const buildRequestBody = (
  formData: RequestFormData,
  reportIds: string[],
  itemKeys: string[],
): RecomputationRequestBody => ({
  requester_name: formData.requesterName.trim(),
  requester_email: formData.requesterEmail.trim(),
  description: formData.description.trim(),
  period_start: toApiTimestamp(formData.periodStart),
  period_end: toApiTimestamp(formData.periodEnd),
  report_ids: reportIds,
  affected_items: itemKeys.map(fromItemKey),
})

export const requestToFormData = (
  request: RecomputationRequest,
): RequestFormData => ({
  description: request.description,
  periodStart: toDatetimeLocalUTC(request.period_start),
  periodEnd: toDatetimeLocalUTC(request.period_end),
  requesterName: request.requester_name,
  requesterEmail: request.requester_email,
})

export const requestToItemKeys = (request: RecomputationRequest): string[] =>
  request.affected_items.map(toItemKey)

import { getStatusLabel } from '@/pages/tenant-recomputation-requests/utils/requestStatus'
import type { RecomputationRequest } from '@/types/recomputationRequests'

const maxDescriptionLength = 60

export const getRequestLabel = (request: RecomputationRequest): string => {
  const description = request.description.replace(/\s+/g, ' ').trim()
  const shortDescription =
    description.length > maxDescriptionLength
      ? `${description.slice(0, maxDescriptionLength).trimEnd()}...`
      : description
  return `${shortDescription} (${request.requester_name}, ${getStatusLabel(request.status)})`
}

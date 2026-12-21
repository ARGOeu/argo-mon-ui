import type {
  CreatedRecomputation,
  Recomputation,
  RecomputationDefinitionRequest,
  RecomputationDefinitionStatusRequest,
  RecomputationElement,
  RecomputationSortField,
  RecomputationSortOrder,
  RecomputationsResponse,
  RecomputationStatus,
} from '@/types/recomputations'

const BACKEND_API = import.meta.env.VITE_BACKEND_URI

export const fetchRecomputations = async (
  tenantId: string,
  page: number,
  size: number,
  reportId: string,
  sort: RecomputationSortField,
  order: RecomputationSortOrder,
  token: string,
): Promise<RecomputationsResponse> => {
  const reportParam = reportId
    ? `&report-id=${encodeURIComponent(reportId)}`
    : ''
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/definitions?page=${page}&size=${size}&sort=${sort}&order=${order}${reportParam}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    },
  )

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(
      errorData.message || `HTTP error! status: ${response.status}`,
    )
  }

  return response.json()
}

export const fetchRecomputationElements = async (
  tenantId: string,
  reportId: string,
  token: string,
): Promise<RecomputationElement[]> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/report/${reportId}/recomputation/definition-elements`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    },
  )

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(
      errorData.message || `HTTP error! status: ${response.status}`,
    )
  }

  return response.json()
}

export const fetchRecomputation = async (
  tenantId: string,
  recomputationId: string,
  token: string,
): Promise<Recomputation> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/definitions/${recomputationId}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    },
  )

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    const error = new Error(
      errorData.message || `HTTP error! status: ${response.status}`,
    ) as Error & { status?: number }
    error.status = response.status
    throw error
  }

  return response.json()
}

export const fetchRecomputationStatuses = async (
  token: string,
): Promise<RecomputationStatus[]> => {
  const response = await fetch(
    `${BACKEND_API}/v1/admin/recomputation/definitions/statuses`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    },
  )

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(
      errorData.message || `HTTP error! status: ${response.status}`,
    )
  }

  return response.json()
}

export const createRecomputation = async (
  tenantId: string,
  data: RecomputationDefinitionRequest,
  token: string,
): Promise<CreatedRecomputation> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/definitions`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    },
  )

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    const error = new Error(
      errorData.message || `HTTP error! status: ${response.status}`,
    ) as Error & { errors?: string[] }
    error.errors = errorData.errors || []
    throw error
  }

  const body: { data: CreatedRecomputation } = await response.json()
  return body.data
}

export const updateRecomputation = async (
  tenantId: string,
  recomputationId: string,
  data: RecomputationDefinitionRequest,
  token: string,
): Promise<string> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/definitions/${recomputationId}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    },
  )

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    const error = new Error(
      errorData.message || `HTTP error! status: ${response.status}`,
    ) as Error & { errors?: string[] }
    error.errors = errorData.errors || []
    throw error
  }

  const body: { status?: { message?: string } } = await response.json()
  return body.status?.message ?? ''
}

export const updateRecomputationStatus = async (
  tenantId: string,
  recomputationId: string,
  data: RecomputationDefinitionStatusRequest,
  token: string,
): Promise<string> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/definitions/${recomputationId}/status`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    },
  )

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(
      errorData.message || `HTTP error! status: ${response.status}`,
    )
  }

  const body: { message?: string } = await response.json()
  return body.message ?? ''
}

export const deleteRecomputation = async (
  tenantId: string,
  recomputationId: string,
  token: string,
): Promise<string> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/definitions/${recomputationId}`,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    },
  )

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(
      errorData.message || `HTTP error! status: ${response.status}`,
    )
  }

  const body: { message?: string } = await response.json()
  return body.message ?? ''
}

export const linkRecomputationRequest = async (
  tenantId: string,
  recomputationId: string,
  requestId: string,
  token: string,
): Promise<string> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/definitions/${recomputationId}/requests`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ recomputation_request_id: requestId }),
    },
  )

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(
      errorData.message || `HTTP error! status: ${response.status}`,
    )
  }

  const body: { message?: string } = await response.json()
  return body.message ?? ''
}

export const unlinkRecomputationRequest = async (
  tenantId: string,
  recomputationId: string,
  requestId: string,
  token: string,
): Promise<string> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/definitions/${recomputationId}/requests/${requestId}`,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    },
  )

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(
      errorData.message || `HTTP error! status: ${response.status}`,
    )
  }

  const body: { message?: string } = await response.json()
  return body.message ?? ''
}

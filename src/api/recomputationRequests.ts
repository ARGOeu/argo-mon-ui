import type {
  RecomputationRequest,
  RecomputationRequestBody,
  RecomputationRequestComment,
  RecomputationRequestCommentBody,
  RecomputationRequestSortField,
  RecomputationRequestStatusBody,
  RecomputationRequestStatusResponse,
  RecomputationRequestsResponse,
} from '@/types/recomputationRequests'
import type { RecomputationSortOrder } from '@/types/recomputations'

const BACKEND_API = import.meta.env.VITE_BACKEND_URI

export const fetchRecomputationRequests = async (
  tenantId: string,
  page: number,
  size: number,
  search: string,
  sort: RecomputationRequestSortField,
  order: RecomputationSortOrder,
  token: string,
): Promise<RecomputationRequestsResponse> => {
  const searchParam = search ? `&search=${encodeURIComponent(search)}` : ''
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/requests?page=${page}&size=${size}&sort=${sort}&order=${order}${searchParam}`,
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

export const fetchRecomputationRequest = async (
  tenantId: string,
  requestId: string,
  token: string,
): Promise<RecomputationRequest> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/requests/${requestId}`,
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

export const createRecomputationRequest = async (
  tenantId: string,
  data: RecomputationRequestBody,
  token: string,
): Promise<RecomputationRequest> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/requests`,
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

  return response.json()
}

export const updateRecomputationRequest = async (
  tenantId: string,
  requestId: string,
  data: RecomputationRequestBody,
  token: string,
): Promise<RecomputationRequest> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/requests/${requestId}`,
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

  return response.json()
}

export const updateRecomputationRequestStatus = async (
  tenantId: string,
  requestId: string,
  data: RecomputationRequestStatusBody,
  token: string,
): Promise<RecomputationRequestStatusResponse> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/requests/${requestId}/status`,
    {
      method: 'PATCH',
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

  return response.json()
}

export const createRecomputationRequestComment = async (
  tenantId: string,
  requestId: string,
  data: RecomputationRequestCommentBody,
  token: string,
): Promise<RecomputationRequestComment> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/requests/${requestId}/comments`,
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

  return response.json()
}

export const updateRecomputationRequestComment = async (
  tenantId: string,
  requestId: string,
  commentId: string,
  data: RecomputationRequestCommentBody,
  token: string,
): Promise<RecomputationRequestComment> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/requests/${requestId}/comments/${commentId}`,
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

  return response.json()
}

export const deleteRecomputationRequestComment = async (
  tenantId: string,
  requestId: string,
  commentId: string,
  token: string,
): Promise<string> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/requests/${requestId}/comments/${commentId}`,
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

  const body: { message?: string } = await response.json().catch(() => ({}))
  return body.message ?? ''
}

export const deleteRecomputationRequest = async (
  tenantId: string,
  requestId: string,
  token: string,
): Promise<string> => {
  const response = await fetch(
    `${BACKEND_API}/v1/tenants/${tenantId}/recomputation/requests/${requestId}`,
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

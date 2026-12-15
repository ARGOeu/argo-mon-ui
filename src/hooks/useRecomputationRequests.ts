import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/auth/useAuth'
import {
  createRecomputationRequest,
  deleteRecomputationRequest,
  fetchRecomputationRequest,
  fetchRecomputationRequests,
  updateRecomputationRequest,
  updateRecomputationRequestStatus,
} from '@/api/recomputationRequests'
import type {
  RecomputationRequest,
  RecomputationRequestBody,
  RecomputationRequestSortField,
  RecomputationRequestStatusBody,
  RecomputationRequestStatusResponse,
  RecomputationRequestsResponse,
} from '@/types/recomputationRequests'
import type { RecomputationSortOrder } from '@/types/recomputations'

export const useGetRecomputationRequests = (
  tenantId: string,
  page: number = 1,
  size: number = 10,
  search: string = '',
  sort: RecomputationRequestSortField = 'createdAt',
  order: RecomputationSortOrder = 'DESC',
  enabled: boolean = true,
) => {
  const { token } = useAuth()

  return useQuery<RecomputationRequestsResponse, Error>({
    queryKey: [
      'recomputation-requests',
      tenantId,
      page,
      size,
      search,
      sort,
      order,
    ],
    queryFn: () => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      if (!tenantId) {
        throw new Error('Tenant ID is required')
      }
      return fetchRecomputationRequests(
        tenantId,
        page,
        size,
        search,
        sort,
        order,
        token,
      )
    },
    retry: false,
    enabled: enabled && !!token && !!tenantId,
  })
}

export const useGetRecomputationRequest = (
  tenantId: string,
  requestId: string,
  enabled: boolean = true,
) => {
  const { token } = useAuth()

  return useQuery<RecomputationRequest, Error>({
    queryKey: ['recomputation-request', tenantId, requestId],
    queryFn: () => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      if (!tenantId) {
        throw new Error('Tenant ID is required')
      }
      if (!requestId) {
        throw new Error('Request ID is required')
      }
      return fetchRecomputationRequest(tenantId, requestId, token)
    },
    retry: false,
    enabled: enabled && !!token && !!tenantId && !!requestId,
  })
}

export const useCreateRecomputationRequestMutation = () => {
  const queryClient = useQueryClient()
  const { token } = useAuth()

  return useMutation<
    RecomputationRequest,
    Error,
    { tenantId: string; data: RecomputationRequestBody }
  >({
    mutationFn: ({
      tenantId,
      data,
    }: {
      tenantId: string
      data: RecomputationRequestBody
    }) => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      if (!tenantId) {
        throw new Error('Tenant ID is required')
      }
      return createRecomputationRequest(tenantId, data, token)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['recomputation-requests'],
      })
    },
    onError: (error) => {
      console.error('Recomputation request create error:', error)
    },
  })
}

export const useUpdateRecomputationRequestMutation = () => {
  const queryClient = useQueryClient()
  const { token } = useAuth()

  return useMutation<
    RecomputationRequest,
    Error,
    {
      tenantId: string
      requestId: string
      data: RecomputationRequestBody
    }
  >({
    mutationFn: ({
      tenantId,
      requestId,
      data,
    }: {
      tenantId: string
      requestId: string
      data: RecomputationRequestBody
    }) => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      if (!tenantId) {
        throw new Error('Tenant ID is required')
      }
      if (!requestId) {
        throw new Error('Request ID is required')
      }
      return updateRecomputationRequest(tenantId, requestId, data, token)
    },
    onSuccess: (_, { tenantId, requestId }) => {
      queryClient.invalidateQueries({
        queryKey: ['recomputation-requests'],
      })
      queryClient.invalidateQueries({
        queryKey: ['recomputation-request', tenantId, requestId],
      })
    },
    onError: (error) => {
      console.error('Recomputation request update error:', error)
    },
  })
}

export const useUpdateRecomputationRequestStatusMutation = () => {
  const queryClient = useQueryClient()
  const { token } = useAuth()

  return useMutation<
    RecomputationRequestStatusResponse,
    Error,
    {
      tenantId: string
      requestId: string
      data: RecomputationRequestStatusBody
    }
  >({
    mutationFn: ({
      tenantId,
      requestId,
      data,
    }: {
      tenantId: string
      requestId: string
      data: RecomputationRequestStatusBody
    }) => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      if (!tenantId) {
        throw new Error('Tenant ID is required')
      }
      if (!requestId) {
        throw new Error('Request ID is required')
      }
      return updateRecomputationRequestStatus(tenantId, requestId, data, token)
    },
    onSuccess: (_, { tenantId, requestId }) => {
      queryClient.invalidateQueries({
        queryKey: ['recomputation-requests'],
      })
      queryClient.invalidateQueries({
        queryKey: ['recomputation-request', tenantId, requestId],
      })
    },
    onError: (error) => {
      console.error('Recomputation request status update error:', error)
    },
  })
}

export const useDeleteRecomputationRequestMutation = () => {
  const queryClient = useQueryClient()
  const { token } = useAuth()

  return useMutation<string, Error, { tenantId: string; requestId: string }>({
    mutationFn: ({
      tenantId,
      requestId,
    }: {
      tenantId: string
      requestId: string
    }) => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      if (!tenantId) {
        throw new Error('Tenant ID is required')
      }
      if (!requestId) {
        throw new Error('Request ID is required')
      }
      return deleteRecomputationRequest(tenantId, requestId, token)
    },
    onSuccess: (_, { tenantId, requestId }) => {
      queryClient.invalidateQueries({
        queryKey: ['recomputation-requests'],
      })
      queryClient.removeQueries({
        queryKey: ['recomputation-request', tenantId, requestId],
      })
    },
    onError: (error) => {
      console.error('Recomputation request delete error:', error)
    },
  })
}

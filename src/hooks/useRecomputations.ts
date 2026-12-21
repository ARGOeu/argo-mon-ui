import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { useAuth } from '@/auth/useAuth'
import {
  createRecomputation,
  deleteRecomputation,
  fetchRecomputation,
  fetchRecomputationElements,
  fetchRecomputations,
  fetchRecomputationStatuses,
  linkRecomputationRequest,
  unlinkRecomputationRequest,
  updateRecomputation,
  updateRecomputationStatus,
} from '@/api/recomputations'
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

export const useGetRecomputations = (
  tenantId: string,
  page: number = 1,
  size: number = 10,
  reportId: string = '',
  sort: RecomputationSortField = 'timestamp',
  order: RecomputationSortOrder = 'DESC',
  enabled: boolean = true,
) => {
  const { token } = useAuth()

  return useQuery<RecomputationsResponse, Error>({
    queryKey: ['recomputations', tenantId, page, size, reportId, sort, order],
    queryFn: () => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      if (!tenantId) {
        throw new Error('Tenant ID is required')
      }
      return fetchRecomputations(
        tenantId,
        page,
        size,
        reportId,
        sort,
        order,
        token,
      )
    },
    retry: false,
    enabled: enabled && !!token && !!tenantId,
  })
}

export const useGetRecomputationElements = (
  tenantId: string,
  reportId: string,
  enabled: boolean = true,
) => {
  const { token } = useAuth()

  return useQuery<RecomputationElement[], Error>({
    queryKey: ['recomputation-elements', tenantId, reportId],
    queryFn: () => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      if (!tenantId) {
        throw new Error('Tenant ID is required')
      }
      if (!reportId) {
        throw new Error('Report ID is required')
      }
      return fetchRecomputationElements(tenantId, reportId, token)
    },
    retry: false,
    enabled: enabled && !!token && !!tenantId && !!reportId,
  })
}

export const useGetRecomputationElementsOfReports = (
  tenantId: string,
  reportIds: string[],
  enabled: boolean = true,
) => {
  const { token } = useAuth()

  return useQueries({
    queries: reportIds.map((reportId) => ({
      queryKey: ['recomputation-elements', tenantId, reportId],
      queryFn: () => {
        if (!token) {
          throw new Error('No authentication token available')
        }
        return fetchRecomputationElements(tenantId, reportId, token)
      },
      retry: false,
      enabled: enabled && !!token && !!tenantId && !!reportId,
    })),
  })
}

export const useGetRecomputation = (
  tenantId: string,
  recomputationId: string,
  enabled: boolean = true,
) => {
  const { token } = useAuth()

  return useQuery<Recomputation, Error>({
    queryKey: ['recomputation', tenantId, recomputationId],
    queryFn: () => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      if (!tenantId) {
        throw new Error('Tenant ID is required')
      }
      if (!recomputationId) {
        throw new Error('Recomputation ID is required')
      }
      return fetchRecomputation(tenantId, recomputationId, token)
    },
    retry: false,
    enabled: enabled && !!token && !!tenantId && !!recomputationId,
  })
}

export const useGetRecomputationsByIds = (
  tenantId: string,
  recomputationIds: string[],
  enabled: boolean = true,
) => {
  const { token } = useAuth()

  return useQueries({
    queries: recomputationIds.map((recomputationId) => ({
      queryKey: ['recomputation', tenantId, recomputationId],
      queryFn: () => {
        if (!token) {
          throw new Error('No authentication token available')
        }
        if (!tenantId) {
          throw new Error('Tenant ID is required')
        }
        if (!recomputationId) {
          throw new Error('Recomputation ID is required')
        }
        return fetchRecomputation(tenantId, recomputationId, token)
      },
      retry: false,
      enabled: enabled && !!token && !!tenantId && !!recomputationId,
    })),
  })
}

export const useGetRecomputationStatuses = (enabled: boolean = true) => {
  const { token } = useAuth()

  return useQuery<RecomputationStatus[], Error>({
    queryKey: ['recomputation-statuses'],
    queryFn: () => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      return fetchRecomputationStatuses(token)
    },
    retry: false,
    enabled: enabled && !!token,
  })
}

export const useCreateRecomputationMutation = () => {
  const queryClient = useQueryClient()
  const { token } = useAuth()

  return useMutation<
    CreatedRecomputation,
    Error,
    { tenantId: string; data: RecomputationDefinitionRequest }
  >({
    mutationFn: ({
      tenantId,
      data,
    }: {
      tenantId: string
      data: RecomputationDefinitionRequest
    }) => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      if (!tenantId) {
        throw new Error('Tenant ID is required')
      }
      return createRecomputation(tenantId, data, token)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recomputations'] })
    },
    onError: (error) => {
      console.error('Recomputation create error:', error)
    },
  })
}

export const useUpdateRecomputationMutation = () => {
  const queryClient = useQueryClient()
  const { token } = useAuth()

  return useMutation<
    string,
    Error,
    {
      tenantId: string
      recomputationId: string
      data: RecomputationDefinitionRequest
    }
  >({
    mutationFn: ({
      tenantId,
      recomputationId,
      data,
    }: {
      tenantId: string
      recomputationId: string
      data: RecomputationDefinitionRequest
    }) => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      if (!tenantId) {
        throw new Error('Tenant ID is required')
      }
      if (!recomputationId) {
        throw new Error('Recomputation ID is required')
      }
      return updateRecomputation(tenantId, recomputationId, data, token)
    },
    onSuccess: (_, { tenantId, recomputationId }) => {
      queryClient.invalidateQueries({ queryKey: ['recomputations'] })
      queryClient.invalidateQueries({
        queryKey: ['recomputation', tenantId, recomputationId],
      })
    },
    onError: (error) => {
      console.error('Recomputation update error:', error)
    },
  })
}

export const useUpdateRecomputationStatusMutation = () => {
  const queryClient = useQueryClient()
  const { token } = useAuth()

  return useMutation<
    string,
    Error,
    {
      tenantId: string
      recomputationId: string
      data: RecomputationDefinitionStatusRequest
    }
  >({
    mutationFn: ({
      tenantId,
      recomputationId,
      data,
    }: {
      tenantId: string
      recomputationId: string
      data: RecomputationDefinitionStatusRequest
    }) => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      if (!tenantId) {
        throw new Error('Tenant ID is required')
      }
      if (!recomputationId) {
        throw new Error('Recomputation ID is required')
      }
      return updateRecomputationStatus(tenantId, recomputationId, data, token)
    },
    onSuccess: (_, { tenantId, recomputationId }) => {
      queryClient.invalidateQueries({ queryKey: ['recomputations'] })
      queryClient.invalidateQueries({
        queryKey: ['recomputation', tenantId, recomputationId],
      })
    },
    onError: (error) => {
      console.error('Recomputation status update error:', error)
    },
  })
}

export const useDeleteRecomputationMutation = () => {
  const queryClient = useQueryClient()
  const { token } = useAuth()

  return useMutation<
    string,
    Error,
    { tenantId: string; recomputationId: string }
  >({
    mutationFn: ({
      tenantId,
      recomputationId,
    }: {
      tenantId: string
      recomputationId: string
    }) => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      if (!tenantId) {
        throw new Error('Tenant ID is required')
      }
      if (!recomputationId) {
        throw new Error('Recomputation ID is required')
      }
      return deleteRecomputation(tenantId, recomputationId, token)
    },
    onSuccess: (_, { tenantId, recomputationId }) => {
      queryClient.invalidateQueries({ queryKey: ['recomputations'] })
      queryClient.removeQueries({
        queryKey: ['recomputation', tenantId, recomputationId],
      })
    },
    onError: (error) => {
      console.error('Recomputation delete error:', error)
    },
  })
}

export const useLinkRecomputationRequestMutation = () => {
  const queryClient = useQueryClient()
  const { token } = useAuth()

  return useMutation<
    string,
    Error,
    { tenantId: string; recomputationId: string; requestId: string }
  >({
    mutationFn: ({
      tenantId,
      recomputationId,
      requestId,
    }: {
      tenantId: string
      recomputationId: string
      requestId: string
    }) => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      if (!tenantId) {
        throw new Error('Tenant ID is required')
      }
      if (!recomputationId) {
        throw new Error('Recomputation ID is required')
      }
      if (!requestId) {
        throw new Error('Request ID is required')
      }
      return linkRecomputationRequest(
        tenantId,
        recomputationId,
        requestId,
        token,
      )
    },
    onSuccess: (_, { tenantId, recomputationId, requestId }) => {
      queryClient.invalidateQueries({
        queryKey: ['recomputation', tenantId, recomputationId],
      })
      queryClient.invalidateQueries({ queryKey: ['recomputation-requests'] })
      queryClient.invalidateQueries({
        queryKey: ['recomputation-request', tenantId, requestId],
      })
    },
    onError: (error) => {
      console.error('Recomputation request link error:', error)
    },
  })
}

export const useUnlinkRecomputationRequestMutation = () => {
  const queryClient = useQueryClient()
  const { token } = useAuth()

  return useMutation<
    string,
    Error,
    { tenantId: string; recomputationId: string; requestId: string }
  >({
    mutationFn: ({
      tenantId,
      recomputationId,
      requestId,
    }: {
      tenantId: string
      recomputationId: string
      requestId: string
    }) => {
      if (!token) {
        throw new Error('No authentication token available')
      }
      if (!tenantId) {
        throw new Error('Tenant ID is required')
      }
      if (!recomputationId) {
        throw new Error('Recomputation ID is required')
      }
      if (!requestId) {
        throw new Error('Request ID is required')
      }
      return unlinkRecomputationRequest(
        tenantId,
        recomputationId,
        requestId,
        token,
      )
    },
    onSuccess: (_, { tenantId, recomputationId, requestId }) => {
      queryClient.invalidateQueries({
        queryKey: ['recomputation', tenantId, recomputationId],
      })
      queryClient.invalidateQueries({ queryKey: ['recomputation-requests'] })
      queryClient.invalidateQueries({
        queryKey: ['recomputation-request', tenantId, requestId],
      })
    },
    onError: (error) => {
      console.error('Recomputation request unlink error:', error)
    },
  })
}

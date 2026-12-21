export type RecomputationRequestStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'

export type RecomputationRequestSortField =
  | 'createdAt'
  | 'periodStart'
  | 'requesterName'
  | 'status'

export type RecomputationRequestSort = {
  field: RecomputationRequestSortField
  order: 'ASC' | 'DESC'
}

export type AffectedItem = {
  service: string
  hostname?: string
}

export type RecomputationRequestComment = {
  id: string
  comment: string
  created_by: string
  created_at: string
  updated_by?: string | null
  updated_at?: string | null
}

export type RecomputationRequestCommentBody = {
  comment: string
}

export type RecomputationRequestActivity = {
  previous_status?: RecomputationRequestStatus | null
  new_status: RecomputationRequestStatus
  changed_by: string
  created_at: string
  status_description?: string | null
}

export type RecomputationRequestStatusBody = {
  status: RecomputationRequestStatus
  comment?: string
}

export type RecomputationRequestStatusResponse = {
  requestId: string
  status: RecomputationRequestStatus
  updatedAt: string
}

export type RecomputationRequestBody = {
  requester_name: string
  requester_email: string
  description: string
  period_start: string
  period_end: string
  report_ids: string[]
  affected_items: AffectedItem[]
}

export type RecomputationRequest = RecomputationRequestBody & {
  id: string
  tenant_id: string
  status: RecomputationRequestStatus
  comments: RecomputationRequestComment[]
  activities: RecomputationRequestActivity[]
  recomputation_definition_ids?: string[]
  created_by: string
  created_at: string
  updated_by: string | null
  updated_at: string
}

export type RecomputationRequestsResponse = {
  content: RecomputationRequest[]
  size_of_page: number
  number_of_page: number
  total_elements: number
  total_pages: number
}

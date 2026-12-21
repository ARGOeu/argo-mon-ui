export type RecomputationStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'running'
  | 'done'

export type RecomputationSortField = 'timestamp' | 'start_time'

export type RecomputationSortOrder = 'ASC' | 'DESC'

export type RecomputationSort = {
  field: RecomputationSortField
  order: RecomputationSortOrder
}

export type RecomputationState =
  | 'OK'
  | 'WARNING'
  | 'CRITICAL'
  | 'MISSING'
  | 'DOWNTIME'
  | 'UNKNOWN'
  | 'EXCLUDED'

export type RecomputationElement = {
  metric: string
  hostname: string
  service: string
  group: string
}

export type ExcludedMonitoringSource = {
  host: string
  start_time: string
  end_time: string
}

export type ExcludedMetric = {
  metric: string
  hostname?: string
  service?: string
  group?: string
}

export type AppliedStatusChange = {
  metric?: string
  hostname?: string
  service?: string
  group?: string
  state: RecomputationState
}

export type RecomputationDefinitionRequest = {
  requester_name: string
  requester_email: string
  reason: string
  start_time: string
  end_time: string
  report: string
  exclude?: string[]
  exclude_monitoring_source?: ExcludedMonitoringSource[]
  exclude_metrics?: ExcludedMetric[]
  applied_status_changes?: AppliedStatusChange[]
}

export type RecomputationDefinitionStatusRequest = {
  status: RecomputationStatus
}

export type RecomputationHistoryItem = {
  status: string
  timestamp: string
}

export type Recomputation = {
  id: string
  requester_name: string
  requester_email: string
  reason: string
  start_time: string
  end_time: string
  report: string
  exclude?: string[] | null
  exclude_monitoring_source?: ExcludedMonitoringSource[] | null
  exclude_metrics?: ExcludedMetric[] | null
  applied_status_changes?: AppliedStatusChange[] | null
  status: RecomputationStatus
  timestamp: string
  history: RecomputationHistoryItem[] | null
  recomputation_request_id?: string | null
}

export type RecomputationsResponse = {
  content: Recomputation[]
  size_of_page: number
  number_of_page: number
  total_elements: number
  total_pages: number
}

export type CreatedRecomputation = {
  id: string
}

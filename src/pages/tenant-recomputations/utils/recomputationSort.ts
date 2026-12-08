import type {
  RecomputationSort,
  RecomputationSortField,
} from '@/types/recomputations'

export const defaultRecomputationSort: RecomputationSort = {
  field: 'timestamp',
  order: 'DESC',
}

export const getNextRecomputationSort = (
  current: RecomputationSort | null,
  clickedField: RecomputationSortField,
): RecomputationSort | null => {
  if (current?.field !== clickedField) {
    return { field: clickedField, order: 'ASC' }
  }
  return current.order === 'ASC' ? { field: clickedField, order: 'DESC' } : null
}

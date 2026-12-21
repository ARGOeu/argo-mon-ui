import { useGetRecomputationsByIds } from '@/hooks/useRecomputations'
import { isNotFoundError } from '@/utils/isNotFoundError'
import ArrowLink from '@/components/ArrowLink'
import ShowMoreList from './ShowMoreList'
import { getRecomputationLabel } from './utils/recomputationLabel'

const collapsedCount = 5

interface LinkedRecomputationsProps {
  tenantId: string
  recomputationIds: string[]
}

const LinkedRecomputations = ({
  tenantId,
  recomputationIds,
}: LinkedRecomputationsProps) => {
  const recomputationResults = useGetRecomputationsByIds(
    tenantId,
    recomputationIds,
  )

  const listedItems = recomputationIds
    .map((recomputationId, index) => ({
      recomputationId,
      result: recomputationResults[index],
    }))
    .filter(({ result }) => !isNotFoundError(result.error))

  if (listedItems.length === 0) {
    return <span className="text-muted">None</span>
  }

  const itemNodes = listedItems.map(({ recomputationId, result }) => (
    <li key={recomputationId}>
      {result.isLoading ? (
        <span className="text-muted">Loading...</span>
      ) : (
        <ArrowLink
          to={`/tenants/${tenantId}/recomputations/${recomputationId}`}
        >
          {result.data ? getRecomputationLabel(result.data) : recomputationId}
        </ArrowLink>
      )}
    </li>
  ))

  return (
    <ShowMoreList items={itemNodes} collapsedCount={collapsedCount}>
      {(visibleItems) => <ul>{visibleItems}</ul>}
    </ShowMoreList>
  )
}

export default LinkedRecomputations

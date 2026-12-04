import AddItemButton from './AddItemButton'
import AdjustmentCard from './AdjustmentCard'
import ExcludedNodeItem from './ExcludedNodeItem'
import type { NodeDraft } from './utils/recomputationForm'

interface ExcludedNodesCardProps {
  nodes: NodeDraft[]
  onAdd: () => void
  onHostChange: (id: string, host: string) => void
  onRemove: (id: string) => void
}

const ExcludedNodesCard = ({
  nodes,
  onAdd,
  onHostChange,
  onRemove,
}: ExcludedNodesCardProps) => (
  <AdjustmentCard
    title="Ignore monitoring sources"
    description="Leave out the data of a monitoring source for the whole period."
    addControl={<AddItemButton label="Add monitoring source" onClick={onAdd} />}
  >
    {nodes.length > 0 && (
      <div className="flex flex-col gap-2.5">
        {nodes.map((node) => (
          <ExcludedNodeItem
            key={node.id}
            node={node}
            onHostChange={onHostChange}
            onRemove={onRemove}
          />
        ))}
      </div>
    )}
  </AdjustmentCard>
)

export default ExcludedNodesCard

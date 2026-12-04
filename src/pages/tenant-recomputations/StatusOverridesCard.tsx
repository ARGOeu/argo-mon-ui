import AddItemButton from './AddItemButton'
import AdjustmentCard from './AdjustmentCard'
import StatusOverrideItem from './StatusOverrideItem'
import type { OverrideField } from './StatusOverrideItem'
import type { OverrideDraft } from './utils/recomputationForm'
import type { RecomputationElement } from '@/types/recomputations'

interface StatusOverridesCardProps {
  overrides: OverrideDraft[]
  elements: RecomputationElement[]
  isLocked: boolean
  canPick: boolean
  note: string
  onAdd: () => void
  onChange: (id: string, field: OverrideField, value: string | string[]) => void
  onRemove: (id: string) => void
}

const StatusOverridesCard = ({
  overrides,
  elements,
  isLocked,
  canPick,
  note,
  onAdd,
  onChange,
  onRemove,
}: StatusOverridesCardProps) => {
  return (
    <AdjustmentCard
      title="Change statuses"
      description={
        isLocked
          ? 'These status changes are locked after the recomputation is created. To change them, delete this recomputation and create a new one.'
          : 'Give chosen metrics a fixed status for the whole period.'
      }
      addControl={
        <AddItemButton
          label="Add status change"
          onClick={onAdd}
          disabled={isLocked || !canPick}
          note={isLocked || canPick ? undefined : note}
        />
      }
    >
      {overrides.length > 0 && (
        <div className="flex flex-col gap-2.5">
          {overrides.map((override) => (
            <StatusOverrideItem
              key={override.id}
              override={override}
              elements={elements}
              isLocked={isLocked}
              onChange={onChange}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}
    </AdjustmentCard>
  )
}

export default StatusOverridesCard

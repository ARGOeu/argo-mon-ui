import AddItemButton from './AddItemButton'
import AdjustmentCard from './AdjustmentCard'
import ExcludedCheckItem from './ExcludedCheckItem'
import type { ElementField } from './utils/recomputationElements'
import type { CheckDraft } from './utils/recomputationForm'
import type { RecomputationElement } from '@/types/recomputations'

interface ExcludedChecksCardProps {
  checks: CheckDraft[]
  elements: RecomputationElement[]
  canPick: boolean
  note: string
  onAdd: () => void
  onChange: (id: string, field: ElementField, value: string | string[]) => void
  onRemove: (id: string) => void
}

const ExcludedChecksCard = ({
  checks,
  elements,
  canPick,
  note,
  onAdd,
  onChange,
  onRemove,
}: ExcludedChecksCardProps) => {
  return (
    <AdjustmentCard
      title="Exclude metrics"
      description="Skip a metric everywhere or only for some groups, services or hostnames."
      addControl={
        <AddItemButton
          label="Add metric"
          onClick={onAdd}
          disabled={!canPick}
          note={canPick ? undefined : note}
        />
      }
    >
      {checks.length > 0 && (
        <div className="flex flex-col gap-2.5">
          {checks.map((check) => (
            <ExcludedCheckItem
              key={check.id}
              check={check}
              elements={elements}
              onChange={onChange}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}
    </AdjustmentCard>
  )
}

export default ExcludedChecksCard

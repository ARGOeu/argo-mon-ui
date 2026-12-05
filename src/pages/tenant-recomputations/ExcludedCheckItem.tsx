import SelectionItem from './SelectionItem'
import type { ElementField } from './utils/recomputationElements'
import type { CheckDraft } from './utils/recomputationForm'
import type { RecomputationElement } from '@/types/recomputations'

interface ExcludedCheckItemProps {
  check: CheckDraft
  elements: RecomputationElement[]
  onChange: (id: string, field: ElementField, value: string | string[]) => void
  onRemove: (id: string) => void
}

const ExcludedCheckItem = ({
  check,
  elements,
  onChange,
  onRemove,
}: ExcludedCheckItemProps) => (
  <SelectionItem
    selection={check}
    elements={elements}
    badgeLabel="Leaves out"
    showBadge={!!check.metric}
    isMetricRequired
    removeLabel="Remove metric"
    onChange={(field, value) => onChange(check.id, field, value)}
    onRemove={() => onRemove(check.id)}
  />
)

export default ExcludedCheckItem

import ElementFieldSelect from './ElementFieldSelect'
import SelectionItem from './SelectionItem'
import { countFilledFields } from './utils/recomputationElements'
import { recomputationStates } from './utils/recomputationForm'
import type { ElementField } from './utils/recomputationElements'
import type { OverrideDraft } from './utils/recomputationForm'
import type { RecomputationElement } from '@/types/recomputations'

export type OverrideField = ElementField | 'state'

interface StatusOverrideItemProps {
  override: OverrideDraft
  elements: RecomputationElement[]
  isLocked: boolean
  onChange: (id: string, field: OverrideField, value: string | string[]) => void
  onRemove: (id: string) => void
}

const StatusOverrideItem = ({
  override,
  elements,
  isLocked,
  onChange,
  onRemove,
}: StatusOverrideItemProps) => (
  <SelectionItem
    selection={override}
    elements={elements}
    badgeLabel="Applies to"
    showBadge={countFilledFields(override) > 0}
    isMetricRequired={false}
    isDisabled={isLocked}
    removeLabel="Remove status change"
    onChange={(field, value) => onChange(override.id, field, value)}
    onRemove={isLocked ? undefined : () => onRemove(override.id)}
  >
    <ElementFieldSelect
      label="Status"
      value={override.state}
      values={recomputationStates}
      placeholder="Choose a status"
      required
      disabled={isLocked}
      onChange={(value) => onChange(override.id, 'state', value)}
    />
  </SelectionItem>
)

export default StatusOverrideItem

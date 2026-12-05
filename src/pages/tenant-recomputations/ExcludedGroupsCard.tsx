import { useMemo } from 'react'
import AdjustmentCard from './AdjustmentCard'
import ElementMultiSelect from './ElementMultiSelect'
import MatchBadge from './MatchBadge'
import ValueProblemNotes from './ValueProblemNotes'
import { emptySelection, getMissingValues } from './utils/recomputationElements'
import type { RecomputationElement } from '@/types/recomputations'

interface ExcludedGroupsCardProps {
  elements: RecomputationElement[]
  groups: string[]
  selected: string[]
  canPick: boolean
  note: string
  onChange: (groups: string[]) => void
}

const ExcludedGroupsCard = ({
  elements,
  groups,
  selected,
  canPick,
  note,
  onChange,
}: ExcludedGroupsCardProps) => {
  const leftOutChecks = useMemo(
    () => elements.filter((element) => selected.includes(element.group)).length,
    [elements, selected],
  )
  const missingValues = useMemo(
    () => getMissingValues(elements, { ...emptySelection, group: selected }),
    [elements, selected],
  )

  return (
    <AdjustmentCard
      title="Exclude groups"
      description="These groups are skipped when the results are recalculated."
      meta={
        selected.length > 0 &&
        elements.length > 0 && (
          <MatchBadge
            label="Leaves out"
            matches={leftOutChecks}
            total={elements.length}
          />
        )
      }
    >
      <ElementMultiSelect
        label="Groups"
        value={selected}
        values={groups}
        placeholder="Choose groups"
        disabled={!canPick}
        onChange={onChange}
      />
      {!canPick && <p className="text-xs text-muted">{note}</p>}
      <ValueProblemNotes missing={missingValues} unused={[]} />
    </AdjustmentCard>
  )
}

export default ExcludedGroupsCard

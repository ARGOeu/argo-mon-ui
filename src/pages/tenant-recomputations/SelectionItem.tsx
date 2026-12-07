import { useMemo } from 'react'
import { stripIdSuffix } from '@/utils/cleanup'
import { XMarkIcon } from '@heroicons/react/16/solid'
import IconButton from '@/components/IconButton'
import ElementFieldSelect from './ElementFieldSelect'
import ElementMultiSelect from './ElementMultiSelect'
import MatchBadge from './MatchBadge'
import ValueProblemNotes from './ValueProblemNotes'
import {
  countMatchingElements,
  getFieldValues,
  getMissingValues,
  getUnusedValues,
} from './utils/recomputationElements'
import type { ReactNode } from 'react'
import type {
  ElementField,
  ElementSelection,
} from './utils/recomputationElements'
import type { RecomputationElement } from '@/types/recomputations'

interface SelectionItemProps {
  selection: ElementSelection
  elements: RecomputationElement[]
  badgeLabel: string
  showBadge: boolean
  isMetricRequired: boolean
  isDisabled?: boolean
  removeLabel: string
  onChange: (field: ElementField, value: string | string[]) => void
  onRemove?: () => void
  children?: ReactNode
}

const SelectionItem = ({
  selection,
  elements,
  badgeLabel,
  showBadge,
  isMetricRequired,
  isDisabled = false,
  removeLabel,
  onChange,
  onRemove,
  children,
}: SelectionItemProps) => {
  const matchCount = useMemo(
    () => countMatchingElements(elements, selection),
    [elements, selection],
  )
  const unusedValues = useMemo(
    () => getUnusedValues(elements, selection),
    [elements, selection],
  )
  const missingValues = useMemo(
    () => getMissingValues(elements, selection),
    [elements, selection],
  )
  const fieldValues = useMemo(
    () => ({
      metric: getFieldValues(elements, 'metric', selection),
      group: getFieldValues(elements, 'group', selection),
      service: getFieldValues(elements, 'service', selection),
      hostname: getFieldValues(elements, 'hostname', selection),
    }),
    [elements, selection],
  )

  return (
    <div className="bg-surface-muted border border-line rounded-lg p-3">
      <div className="flex flex-wrap items-center gap-2">
        {showBadge && elements.length > 0 && (
          <MatchBadge
            label={badgeLabel}
            matches={matchCount}
            total={elements.length}
          />
        )}
        {onRemove && (
          <div className="ml-auto flex gap-0.5">
            <IconButton
              icon={<XMarkIcon className="size-4" />}
              label={removeLabel}
              onClick={onRemove}
              className="text-muted hover:bg-red-50 hover:text-red-600 max-xl:tooltip-left"
            />
          </div>
        )}
      </div>

      <ValueProblemNotes missing={missingValues} unused={unusedValues} />

      <div className="@container">
        <div className="grid grid-cols-1 @2xl:grid-cols-2 gap-2.5">
          <ElementFieldSelect
            label="Metric"
            value={selection.metric}
            values={fieldValues.metric}
            anyLabel={isMetricRequired ? undefined : 'Any metric'}
            placeholder={isMetricRequired ? 'Choose a metric' : 'Any metric'}
            required={isMetricRequired}
            disabled={isDisabled}
            onChange={(value) => onChange('metric', value)}
          />
          <ElementMultiSelect
            label="Group"
            value={selection.group}
            values={fieldValues.group}
            placeholder="Any group"
            disabled={isDisabled}
            onChange={(value) => onChange('group', value)}
          />
          <ElementMultiSelect
            label="Service"
            value={selection.service}
            values={fieldValues.service}
            placeholder="Any service"
            disabled={isDisabled}
            onChange={(value) => onChange('service', value)}
          />
          <ElementMultiSelect
            label="Hostname"
            value={selection.hostname}
            values={fieldValues.hostname}
            placeholder="Any hostname"
            disabled={isDisabled}
            getLabel={stripIdSuffix}
            onChange={(value) => onChange('hostname', value)}
          />
          {children}
        </div>
      </div>
    </div>
  )
}

export default SelectionItem

import { InformationCircleIcon } from '@heroicons/react/16/solid'
import Card from '@/components/Card'
import SelectDropdown from '@/components/SelectDropdown'
import type { ReactNode } from 'react'
import type { SelectOption } from '@/components/SelectDropdown'
import type { AdjustmentCategory } from './utils/recomputationForm'

interface AdjustmentTypeCardProps {
  value: AdjustmentCategory | ''
  options: SelectOption[]
  isRequired: boolean
  isDisabled: boolean
  note?: string
  hasSeveralOptions: boolean
  onChange: (value: AdjustmentCategory) => void
  children?: ReactNode
}

const AdjustmentTypeCard = ({
  value,
  options,
  isRequired,
  isDisabled,
  note,
  hasSeveralOptions,
  onChange,
  children,
}: AdjustmentTypeCardProps) => (
  <Card>
    <section className="flex flex-col gap-3 px-6 pt-4 pb-5">
      <div>
        <h2 className="section-title">Recalculation action</h2>
        <p className="section-description">
          Choose what the recalculation does. A recomputation can have only one
          action.
        </p>
      </div>

      {hasSeveralOptions ? (
        <div
          role="note"
          className="flex gap-3 px-4 py-3 bg-brand-subtle border border-brand-muted rounded-lg text-sm text-foreground"
        >
          <InformationCircleIcon className="size-5 shrink-0 text-brand" />
          <p>
            This recomputation has more than one action. A new recomputation can
            have only one.
          </p>
        </div>
      ) : (
        <div className="flex flex-col">
          <label className="text-sm font-medium text-body mb-1">
            Action {isRequired && <span className="required">*</span>}
          </label>
          <SelectDropdown
            value={value}
            onChange={(next) => onChange(next as AdjustmentCategory)}
            options={options}
            placeholder="Choose an action"
            disabled={isDisabled}
          />
          {note && <p className="text-xs text-muted mt-1">{note}</p>}
        </div>
      )}

      {children}
    </section>
  </Card>
)

export default AdjustmentTypeCard

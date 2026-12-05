import { XMarkIcon } from '@heroicons/react/16/solid'
import IconButton from '@/components/IconButton'
import DateTimeInput from './DateTimeInput'
import type { NodeDraft } from './utils/recomputationForm'

interface ExcludedNodeItemProps {
  node: NodeDraft
  onHostChange: (id: string, host: string) => void
  onRemove: (id: string) => void
}

const labelClass = 'text-sm font-medium text-body mb-1'

const ExcludedNodeItem = ({
  node,
  onHostChange,
  onRemove,
}: ExcludedNodeItemProps) => (
  <div className="bg-surface-muted border border-line rounded-lg p-3">
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      <div className="flex items-end gap-2 sm:col-span-2">
        <div className="flex flex-col flex-1 min-w-0">
          <label htmlFor={`${node.id}-host`} className={labelClass}>
            Monitoring host <span className="required">*</span>
          </label>
          <input
            id={`${node.id}-host`}
            type="text"
            value={node.host}
            onChange={(e) => onHostChange(node.id, e.target.value)}
            placeholder="Hostname of the monitoring source"
          />
        </div>
        <IconButton
          icon={<XMarkIcon className="size-4" />}
          label="Remove monitoring source"
          onClick={() => onRemove(node.id)}
          className="mb-0.5 text-muted hover:bg-red-50 hover:text-red-600 max-xl:tooltip-left"
        />
      </div>

      <div className="flex flex-col">
        <label htmlFor={`${node.id}-from`} className={labelClass}>
          From (UTC)
        </label>
        <DateTimeInput
          id={`${node.id}-from`}
          value={node.start_time}
          disabled
        />
      </div>

      <div className="flex flex-col">
        <label htmlFor={`${node.id}-to`} className={labelClass}>
          To (UTC)
        </label>
        <DateTimeInput id={`${node.id}-to`} value={node.end_time} disabled />
      </div>
    </div>
  </div>
)

export default ExcludedNodeItem

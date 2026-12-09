import { recomputationStatusBadgeClass } from '@/utils/badges'
import {
  ArrowPathRoundedSquareIcon,
  Bars3Icon,
  PencilSquareIcon,
  TrashIcon,
} from '@heroicons/react/16/solid'
import Badge from '@/components/Badge'
import { tdBase } from '@/components/DataTable'
import IconButton from '@/components/IconButton'
import { formatApiDateTime } from './utils/dateTimeText'
import type { Recomputation } from '@/types/recomputations'

interface RecomputationRowProps {
  recomputation: Recomputation
  tenantId: string
  onChangeStatusClick: (recomputation: Recomputation) => void
  onDeleteClick: (recomputation: Recomputation) => void
}

const RecomputationRow = ({
  recomputation,
  tenantId,
  onChangeStatusClick,
  onDeleteClick,
}: RecomputationRowProps) => (
  <tr className="hover:bg-surface-muted">
    <td className={`${tdBase} max-w-64 break-all`}>{recomputation.report}</td>
    <td className={`${tdBase} whitespace-nowrap`}>
      {recomputation.start_time && (
        <div>{formatApiDateTime(recomputation.start_time)}</div>
      )}
      {recomputation.end_time && (
        <div className="text-muted">
          to {formatApiDateTime(recomputation.end_time)}
        </div>
      )}
    </td>
    <td className={`${tdBase} min-w-56 max-w-80`}>
      {recomputation.reason && (
        <div className="line-clamp-3 break-words" title={recomputation.reason}>
          {recomputation.reason}
        </div>
      )}
    </td>
    <td className={`${tdBase} max-w-64 break-all`}>
      {recomputation.requester_name && (
        <div>{recomputation.requester_name}</div>
      )}
      {recomputation.requester_email && (
        <div
          className={recomputation.requester_name ? 'text-muted' : undefined}
        >
          {recomputation.requester_email}
        </div>
      )}
    </td>
    <td className={`${tdBase} whitespace-nowrap`}>
      {formatApiDateTime(recomputation.timestamp)}
    </td>
    <td className={tdBase}>
      {recomputation.status && (
        <Badge
          className={`capitalize ${recomputationStatusBadgeClass[recomputation.status] ?? 'bg-surface-strong text-muted'}`}
        >
          {recomputation.status}
        </Badge>
      )}
    </td>
    <td className={tdBase}>
      {recomputation.id && (
        <div className="flex items-center gap-1">
          <IconButton
            icon={<Bars3Icon className="size-5" />}
            label="View"
            href={`/tenants/${tenantId}/recomputations/${recomputation.id}`}
            className="text-muted hover:bg-surface-strong"
          />
          <IconButton
            icon={<PencilSquareIcon className="size-5" />}
            label="Edit"
            href={`/tenants/${tenantId}/recomputations/${recomputation.id}/edit`}
            className="text-muted hover:bg-surface-strong"
          />
          <IconButton
            icon={<ArrowPathRoundedSquareIcon className="size-5" />}
            label="Change status"
            onClick={() => onChangeStatusClick(recomputation)}
            className="text-muted hover:bg-surface-strong"
          />
          <IconButton
            icon={<TrashIcon className="size-5" />}
            label="Delete"
            onClick={() => onDeleteClick(recomputation)}
            className="text-red-600 hover:bg-red-50"
          />
        </div>
      )}
    </td>
  </tr>
)

export default RecomputationRow

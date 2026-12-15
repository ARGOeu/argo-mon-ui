import { recomputationRequestStatusBadgeClass } from '@/utils/badges'
import {
  ArrowPathRoundedSquareIcon,
  Bars3Icon,
  PencilSquareIcon,
  TrashIcon,
} from '@heroicons/react/16/solid'
import Badge from '@/components/Badge'
import { tdBase } from '@/components/DataTable'
import IconButton from '@/components/IconButton'
import { formatApiDateTime } from '@/pages/tenant-recomputations/utils/dateTimeText'
import { getStatusLabel } from './utils/requestStatus'
import type { RecomputationRequest } from '@/types/recomputationRequests'

interface RecomputationRequestRowProps {
  request: RecomputationRequest
  tenantId: string
  reportNames: string[]
  canModify: boolean
  canChangeStatus: boolean
  onChangeStatusClick: (request: RecomputationRequest) => void
  onDeleteClick: (request: RecomputationRequest) => void
}

const RecomputationRequestRow = ({
  request,
  tenantId,
  reportNames,
  canModify,
  canChangeStatus,
  onChangeStatusClick,
  onDeleteClick,
}: RecomputationRequestRowProps) => {
  const requestPath = `/tenants/${tenantId}/recomputations/requests/${request.id}`

  return (
    <tr className="hover:bg-surface-muted">
      <td className={`${tdBase} min-w-56 max-w-96`}>
        <div className="line-clamp-2 break-words" title={request.description}>
          {request.description}
        </div>
      </td>
      <td className={`${tdBase} min-w-44 max-w-64`}>
        <div className="break-words">{request.requester_name}</div>
        <div className="break-all text-muted">{request.requester_email}</div>
      </td>
      <td className={`${tdBase} min-w-28 max-w-48 break-words`}>
        {reportNames.join(', ')}
      </td>
      <td className={`${tdBase} whitespace-nowrap`}>
        <div>{formatApiDateTime(request.period_start)}</div>
        <div className="text-muted">
          to {formatApiDateTime(request.period_end)}
        </div>
      </td>
      <td className={tdBase}>
        <Badge className={recomputationRequestStatusBadgeClass[request.status]}>
          {getStatusLabel(request.status)}
        </Badge>
      </td>
      <td className={`${tdBase} whitespace-nowrap`}>
        {formatApiDateTime(request.created_at)}
      </td>
      <td className={tdBase}>
        <div className="flex items-center gap-1">
          <IconButton
            icon={<Bars3Icon className="size-5" />}
            label="View"
            href={requestPath}
            className="text-muted hover:bg-surface-strong"
          />
          {canModify && (
            <IconButton
              icon={<PencilSquareIcon className="size-5" />}
              label="Edit"
              href={`${requestPath}/edit`}
              className="text-muted hover:bg-surface-strong"
            />
          )}
          {canChangeStatus && (
            <IconButton
              icon={<ArrowPathRoundedSquareIcon className="size-5" />}
              label="Change status"
              onClick={() => onChangeStatusClick(request)}
              className="text-muted hover:bg-surface-strong"
            />
          )}
          {canModify && (
            <IconButton
              icon={<TrashIcon className="size-5" />}
              label="Delete"
              onClick={() => onDeleteClick(request)}
              className="text-red-600 hover:bg-red-50"
            />
          )}
        </div>
      </td>
    </tr>
  )
}

export default RecomputationRequestRow

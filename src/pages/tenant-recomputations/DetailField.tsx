import type { ReactNode } from 'react'

interface DetailFieldProps {
  label: string
  children?: ReactNode
  multiline?: boolean
}
const DetailField = ({
  label,
  children,
  multiline = false,
}: DetailFieldProps) => (
  <div className="flex flex-col min-w-0">
    <div className="text-sm font-medium text-body mb-1">{label}</div>
    <div
      className={`px-3 py-1.5 min-h-8.5 text-sm text-body bg-surface-strong border border-line-strong rounded-md break-words ${
        multiline ? 'max-h-18.5 overflow-y-auto whitespace-pre-wrap' : ''
      }`}
    >
      {children}
    </div>
  </div>
)

export default DetailField

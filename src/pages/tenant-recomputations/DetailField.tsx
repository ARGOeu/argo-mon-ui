import type { ReactNode } from 'react'

interface DetailFieldProps {
  label: string
  children?: ReactNode
}

const DetailField = ({ label, children }: DetailFieldProps) => (
  <div className="flex flex-col gap-0.5 min-w-0">
    <div className="text-sm text-muted">{label}</div>
    <div className="min-h-5 text-sm text-foreground break-words">
      {children}
    </div>
  </div>
)

export default DetailField

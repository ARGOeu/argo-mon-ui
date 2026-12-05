import Badge from '@/components/Badge'

interface MatchBadgeProps {
  matches: number
  total: number
  label: string
}

const MatchBadge = ({ matches, total, label }: MatchBadgeProps) => {
  const isStale = matches === 0 && total > 0

  return (
    <Badge
      size="sm"
      className={
        isStale
          ? 'bg-amber-100 text-amber-700'
          : 'bg-brand-muted text-brand-strong'
      }
    >
      {label} {matches.toLocaleString('en-US')} of{' '}
      {total.toLocaleString('en-US')} {total === 1 ? 'metric' : 'metrics'}
      {isStale ? '. Not in the report now.' : ' in this report'}
    </Badge>
  )
}

export default MatchBadge

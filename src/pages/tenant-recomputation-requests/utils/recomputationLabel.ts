import type { Recomputation } from '@/types/recomputations'

const maxReasonLength = 60

export const getRecomputationLabel = (recomputation: Recomputation): string => {
  const reason = recomputation.reason.replace(/\s+/g, ' ').trim()
  const shortReason =
    reason.length > maxReasonLength
      ? `${reason.slice(0, maxReasonLength).trimEnd()}...`
      : reason
  return `${shortReason} (${recomputation.report})`
}

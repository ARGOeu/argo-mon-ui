import { stripIdSuffix } from '@/utils/cleanup'
import type { AffectedItem } from '@/types/recomputationRequests'
import type { RecomputationElement } from '@/types/recomputations'

export const toItemKey = ({ service, hostname }: AffectedItem): string =>
  JSON.stringify(hostname ? { service, hostname } : { service })

export const fromItemKey = (key: string): AffectedItem => JSON.parse(key)

export const getItemLabel = (key: string): string => {
  const { service, hostname } = fromItemKey(key)
  return hostname ? `${stripIdSuffix(hostname)} (${service})` : service
}

const sortByLabel = (keys: Iterable<string>): string[] =>
  [...keys].sort((a, b) => getItemLabel(a).localeCompare(getItemLabel(b)))

// Lists the services first, then the hostnames with their service
export const getAvailableItemKeys = (
  elements: RecomputationElement[],
): string[] => {
  const serviceKeys = new Set<string>()
  const pairKeys = new Set<string>()
  for (const { service, hostname } of elements) {
    if (!service) {
      continue
    }
    serviceKeys.add(toItemKey({ service }))
    if (hostname) {
      pairKeys.add(toItemKey({ service, hostname }))
    }
  }
  return [...sortByLabel(serviceKeys), ...sortByLabel(pairKeys)]
}

import { multiFields } from './recomputationElements'
import type {
  ElementSelection,
  MultiElementField,
} from './recomputationElements'

type GroupableItem = ElementSelection & { state?: string }

const canMerge = (item: ElementSelection, field: MultiElementField): boolean =>
  item[field].length === 1 &&
  multiFields.every((other) => item[other].length <= 1)

// The key ignores this field, so items with the same key can merge
const getMergeKey = (item: GroupableItem, field: MultiElementField): string =>
  JSON.stringify([
    item.state ?? '',
    item.metric,
    ...multiFields.map((other) =>
      other === field ? '*' : (item[other][0] ?? ''),
    ),
  ])

// Keeps the first item of each value. An item with a repeated value stays on its own
const keepFirstOfEachValue = <T extends ElementSelection>(
  items: T[],
  field: MultiElementField,
): T[] => {
  const seen = new Set<string>()
  return items.filter((item) => {
    const value = item[field][0]
    if (seen.has(value)) {
      return false
    }
    seen.add(value)
    return true
  })
}

const mergeItems = <T extends ElementSelection>(
  items: T[],
  field: MultiElementField,
): T => ({
  ...items[0],
  [field]: items.map((item) => item[field][0]),
})

const mergeChecksByField = <T extends ElementSelection>(
  checks: T[],
  field: MultiElementField,
): T[] => {
  const buckets = new Map<string, T[]>()
  for (const check of checks) {
    if (canMerge(check, field)) {
      const key = getMergeKey(check, field)
      const bucket = buckets.get(key) ?? []
      bucket.push(check)
      buckets.set(key, bucket)
    }
  }

  const merged = new Map<T, T>()
  const absorbed = new Set<T>()
  for (const bucket of buckets.values()) {
    const members = keepFirstOfEachValue(bucket, field)
    if (members.length > 1) {
      merged.set(members[0], mergeItems(members, field))
      members.slice(1).forEach((member) => absorbed.add(member))
    }
  }

  return checks.flatMap((check) =>
    absorbed.has(check) ? [] : [merged.get(check) ?? check],
  )
}

export const groupChecks = <T extends ElementSelection>(checks: T[]): T[] =>
  multiFields.reduce((items, field) => mergeChecksByField(items, field), checks)

const countMergeableInRow = <T extends GroupableItem>(
  items: T[],
  start: number,
  field: MultiElementField,
): number => {
  const first = items[start]
  if (!canMerge(first, field)) {
    return 1
  }

  const firstKey = getMergeKey(first, field)
  const values = new Set([first[field][0]])
  let end = start + 1
  while (
    end < items.length &&
    canMerge(items[end], field) &&
    !values.has(items[end][field][0]) &&
    getMergeKey(items[end], field) === firstKey
  ) {
    values.add(items[end][field][0])
    end++
  }
  return end - start
}

const findMergeableRow = <T extends GroupableItem>(
  items: T[],
  start: number,
): { field: MultiElementField | null; length: number } => {
  for (const field of multiFields) {
    const length = countMergeableInRow(items, start, field)
    if (length > 1) {
      return { field, length }
    }
  }
  return { field: null, length: 1 }
}

export const groupOverrides = <T extends GroupableItem>(
  overrides: T[],
): T[] => {
  const result: T[] = []
  let index = 0
  while (index < overrides.length) {
    const { field, length } = findMergeableRow(overrides, index)
    const row = overrides.slice(index, index + length)
    result.push(field ? mergeItems(row, field) : row[0])
    index += length
  }
  return result
}

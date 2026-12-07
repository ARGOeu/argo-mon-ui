import { stripIdSuffix } from '@/utils/cleanup'
import type { RecomputationElement } from '@/types/recomputations'

export type ElementField = 'metric' | 'group' | 'service' | 'hostname'

export type MultiElementField = Exclude<ElementField, 'metric'>

export type ElementFilter = Record<ElementField, string>

export type ElementSelection = {
  metric: string
  group: string[]
  service: string[]
  hostname: string[]
}

export type ElementEntry = Partial<ElementFilter>

export type ElementValue = { field: ElementField; value: string }

const elementFields: ElementField[] = ['metric', 'group', 'service', 'hostname']
// The order of the keys in the request body
const entryFields: ElementField[] = ['metric', 'hostname', 'service', 'group']
export const multiFields: MultiElementField[] = ['group', 'service', 'hostname']

const fieldNouns: Record<ElementField, [string, string]> = {
  metric: ['metric', 'metrics'],
  group: ['group', 'groups'],
  service: ['service', 'services'],
  hostname: ['host', 'hosts'],
}

export const emptySelection: ElementSelection = {
  metric: '',
  group: [],
  service: [],
  hostname: [],
}

const toList = (value?: string): string[] => (value ? [value] : [])

const compareText = (a: string, b: string): number => a.localeCompare(b)

export const selectionFromFilter = (
  filter: Partial<ElementFilter>,
): ElementSelection => ({
  metric: filter.metric ?? '',
  group: toList(filter.group),
  service: toList(filter.service),
  hostname: toList(filter.hostname),
})

const getChosenValuesInField = (
  selection: ElementSelection,
  field: ElementField,
): string[] => {
  if (field === 'metric') {
    return toList(selection.metric)
  }
  return selection[field]
}

const withField = <T extends ElementSelection>(
  selection: T,
  field: ElementField,
  value: string | string[],
): T => {
  if (field === 'metric') {
    return { ...selection, metric: Array.isArray(value) ? '' : value }
  }
  return { ...selection, [field]: Array.isArray(value) ? value : toList(value) }
}

export const matchesElement = (
  element: RecomputationElement,
  selection: ElementSelection,
): boolean =>
  (!selection.metric || element.metric === selection.metric) &&
  multiFields.every(
    (field) =>
      selection[field].length === 0 ||
      selection[field].includes(element[field]),
  )

export const countMatchingElements = (
  elements: RecomputationElement[],
  selection: ElementSelection,
): number =>
  elements.filter((element) => matchesElement(element, selection)).length

export const countFilledFields = (selection: ElementSelection): number =>
  elementFields.filter(
    (field) => getChosenValuesInField(selection, field).length > 0,
  ).length

export const getGroups = (elements: RecomputationElement[]): string[] =>
  Array.from(new Set(elements.map((element) => element.group)))
    .filter(Boolean)
    .sort(compareText)

export const getFieldValues = (
  elements: RecomputationElement[],
  field: ElementField,
  selection: ElementSelection,
): string[] => {
  const otherFields = withField(selection, field, [])
  const values = elements
    .filter((element) => matchesElement(element, otherFields))
    .map((element) => element[field])
  return Array.from(new Set(values)).filter(Boolean).sort(compareText)
}

export const setSelectionField = <T extends ElementSelection>(
  elements: RecomputationElement[],
  selection: T,
  field: ElementField,
  value: string | string[],
): T => {
  const changed = withField(selection, field, value)
  if (countMatchingElements(elements, changed) > 0) {
    return changed
  }

  const kept = withField(emptySelection, field, value)
  for (const otherField of elementFields) {
    if (otherField === field) {
      continue
    }
    if (otherField === 'metric') {
      if (
        selection.metric &&
        getFieldValues(elements, 'metric', kept).includes(selection.metric)
      ) {
        kept.metric = selection.metric
      }
    } else {
      const fits = new Set(getFieldValues(elements, otherField, kept))
      kept[otherField] = selection[otherField].filter((item) => fits.has(item))
    }
  }
  return { ...selection, ...kept }
}

const getAllChosenValues = (selection: ElementSelection): ElementValue[] =>
  elementFields.flatMap((field) =>
    getChosenValuesInField(selection, field).map((value) => ({ field, value })),
  )

export const getMissingValues = (
  elements: RecomputationElement[],
  selection: ElementSelection,
): ElementValue[] => {
  if (elements.length === 0) {
    return []
  }
  const existing = new Map<ElementField, Set<string>>()
  for (const field of elementFields) {
    if (getChosenValuesInField(selection, field).length > 0) {
      existing.set(field, new Set(elements.map((element) => element[field])))
    }
  }
  return getAllChosenValues(selection).filter(
    ({ field, value }) => !existing.get(field)?.has(value),
  )
}

const buildEntry = (values: Partial<ElementFilter>): ElementEntry => {
  const entry: ElementEntry = {}
  for (const field of entryFields) {
    if (values[field]) {
      entry[field] = values[field]
    }
  }
  return entry
}

const getAllCombinations = (selection: ElementSelection): ElementEntry[] => {
  const valuesOrAny = (values: string[]): string[] =>
    values.length > 0 ? values : ['']

  return valuesOrAny(selection.group).flatMap((group) =>
    valuesOrAny(selection.service).flatMap((service) =>
      valuesOrAny(selection.hostname).map((hostname) =>
        buildEntry({ metric: selection.metric, hostname, service, group }),
      ),
    ),
  )
}

const getValuePositions = (
  element: RecomputationElement,
  selection: ElementSelection,
): number[] =>
  elementFields.map((field) =>
    getChosenValuesInField(selection, field).indexOf(element[field]),
  )

const comparePositions = (a: number[], b: number[]): number => {
  const index = a.findIndex((position, i) => position !== b[i])
  return index === -1 ? 0 : a[index] - b[index]
}

// Turns the chosen values into entries for the request. It makes only the combinations that exist in the report
export const expandSelection = (
  elements: RecomputationElement[],
  selection: ElementSelection,
): ElementEntry[] => {
  const filled = elementFields.filter(
    (field) => getChosenValuesInField(selection, field).length > 0,
  )
  if (filled.length === 0) {
    return []
  }
  if (
    elements.length === 0 ||
    getMissingValues(elements, selection).length > 0
  ) {
    return getAllCombinations(selection)
  }

  const found = new Map<string, RecomputationElement>()
  for (const element of elements) {
    if (!matchesElement(element, selection)) {
      continue
    }
    const key = filled.map((field) => element[field]).join('\u0000')
    if (!found.has(key)) {
      found.set(key, element)
    }
  }
  if (found.size === 0) {
    return getAllCombinations(selection)
  }

  return Array.from(found.values())
    .map((element) => ({
      element,
      positions: getValuePositions(element, selection),
    }))
    .sort((a, b) => comparePositions(a.positions, b.positions))
    .map(({ element }) =>
      buildEntry(
        Object.fromEntries(filled.map((field) => [field, element[field]])),
      ),
    )
}

// The chosen values that make no entry
export const getUnusedValues = (
  elements: RecomputationElement[],
  selection: ElementSelection,
): ElementValue[] => {
  const missing = getMissingValues(elements, selection)
  const present = { ...selection }
  for (const field of multiFields) {
    present[field] = selection[field].filter(
      (value) =>
        !missing.some((item) => item.field === field && item.value === value),
    )
  }
  if (countMatchingElements(elements, present) === 0) {
    return []
  }

  const entries = expandSelection(elements, present)
  return getAllChosenValues(present).filter(
    ({ field, value }) =>
      field !== 'metric' && !entries.some((entry) => entry[field] === value),
  )
}

const describeNames = (
  field: ElementField,
  names: string[],
  maxNames: number,
): string => {
  const [singular, plural] = fieldNouns[field]
  const shown = names
    .slice(0, maxNames)
    .map((name) => `'${name}'`)
    .join(', ')
  const hidden = names.length - maxNames
  const more = hidden > 0 ? ` and ${hidden} more` : ''
  return `${names.length === 1 ? singular : plural} ${shown}${more}`
}

export const describeValueList = (
  values: ElementValue[],
  maxNames: number = 5,
): string =>
  elementFields
    .flatMap((field) => {
      const names = Array.from(
        new Set(
          values
            .filter((item) => item.field === field)
            .map((item) =>
              field === 'hostname' ? stripIdSuffix(item.value) : item.value,
            ),
        ),
      )
      return names.length > 0 ? [describeNames(field, names, maxNames)] : []
    })
    .join('; ')

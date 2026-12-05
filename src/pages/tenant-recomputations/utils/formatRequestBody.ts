const MAX_INLINE_WIDTH = 52
const INDENT = '  '

const toInlineJson = (value: unknown): string => {
  if (Array.isArray(value)) {
    return `[${value.map(toInlineJson).join(', ')}]`
  }
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value)
    if (entries.length === 0) {
      return '{}'
    }
    return `{ ${entries
      .map(([key, entry]) => `${JSON.stringify(key)}: ${toInlineJson(entry)}`)
      .join(', ')} }`
  }
  return JSON.stringify(value)
}

const formatValue = (
  value: unknown,
  depth: number,
  key: string | null,
  comma: string,
  forceExpand: boolean,
): string[] => {
  const pad = INDENT.repeat(depth)
  const prefix = key === null ? '' : `${JSON.stringify(key)}: `

  if (value === null || typeof value !== 'object') {
    return [`${pad}${prefix}${JSON.stringify(value)}${comma}`]
  }

  const inline = `${pad}${prefix}${toInlineJson(value)}${comma}`
  if (!forceExpand && inline.length <= MAX_INLINE_WIDTH) {
    return [inline]
  }

  const isList = Array.isArray(value)
  const items: [string | null, unknown][] = isList
    ? value.map((item): [string | null, unknown] => [null, item])
    : Object.entries(value)
  // When one object of a list needs several lines, every object of that list gets them
  const expandChildren =
    isList &&
    items.some(
      ([, item]) =>
        item !== null &&
        typeof item === 'object' &&
        INDENT.repeat(depth + 1).length + toInlineJson(item).length + 1 >
          MAX_INLINE_WIDTH,
    )

  const lines = [`${pad}${prefix}${isList ? '[' : '{'}`]
  items.forEach(([itemKey, item], index) => {
    lines.push(
      ...formatValue(
        item,
        depth + 1,
        itemKey,
        index < items.length - 1 ? ',' : '',
        expandChildren,
      ),
    )
  })
  lines.push(`${pad}${isList ? ']' : '}'}${comma}`)
  return lines
}

export const formatRequestBody = (body: unknown): string[] =>
  formatValue(body, 0, null, '', false)

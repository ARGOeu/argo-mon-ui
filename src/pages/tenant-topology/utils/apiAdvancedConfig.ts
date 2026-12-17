import { WEB_PORTAL_TAGS } from './webportalAdvancedConfig'

export const API_ADVANCED_TAGS = {
  port: WEB_PORTAL_TAGS.port,
  path: WEB_PORTAL_TAGS.path,
  jsonKey: 'info_ext_ARGO_JSON_KEY',
  jsonValue: 'info_ext_ARGO_JSON_VALUE',
  endpointUrl: 'info_service_endpoint_URL',
} as const

export const API_ADVANCED_TAG_KEYS: string[] = Object.values(API_ADVANCED_TAGS)

// check if the service is of type api
export const isApiService = (service: string) => service === 'api'

// read the stored expected value: a plain string or a json array string e.g. ["value1","value2"]
export const parseJsonValues = (raw?: string): string[] => {
  const value = raw?.trim() ?? ''
  if (!value) return []

  if (value.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(value)
      if (Array.isArray(parsed)) {
        return parsed.map((v) =>
          typeof v === 'string' ? v : JSON.stringify(v),
        )
      }
    } catch (error) {
      // invalid json array
      console.warn(
        `Could not parse expected JSON value as an array, using it as a single value: ${value}`,
        error,
      )
      return [value]
    }
  }

  return [value]
}

// cleanup multiple values
export const cleanJsonValues = (values: string[]) =>
  Array.from(new Set(values.map((v) => v.trim()).filter(Boolean)))

// handle single and multiple json values
export const serializeJsonValues = (values: string[]): string => {
  const cleaned = cleanJsonValues(values)
  if (cleaned.length === 0) return ''
  if (cleaned.length === 1) return cleaned[0]
  return JSON.stringify(cleaned)
}

export const buildApiAdvancedTags = (
  url: string,
  jsonKey: string,
  jsonValues: string[],
): Record<string, string> => {
  const key = jsonKey.trim()
  const value = serializeJsonValues(jsonValues)
  return {
    [API_ADVANCED_TAGS.endpointUrl]: url,
    ...(key ? { [API_ADVANCED_TAGS.jsonKey]: key } : {}),
    ...(value ? { [API_ADVANCED_TAGS.jsonValue]: value } : {}),
  }
}

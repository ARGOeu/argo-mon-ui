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

export const buildApiAdvancedTags = (
  url: string,
  jsonKey: string,
  jsonValue: string,
): Record<string, string> => {
  const key = jsonKey.trim()
  const value = jsonValue.trim()
  return {
    [API_ADVANCED_TAGS.endpointUrl]: url,
    ...(key ? { [API_ADVANCED_TAGS.jsonKey]: key } : {}),
    ...(value ? { [API_ADVANCED_TAGS.jsonValue]: value } : {}),
  }
}

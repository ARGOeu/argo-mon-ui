export const WEB_PORTAL_TAGS = {
  port: 'info_ext_PORT',
  path: 'info_ext_PATH',
  keyword: 'info_ext_KEYWORD',
} as const

export const WEB_PORTAL_TAG_KEYS: string[] = Object.values(WEB_PORTAL_TAGS)

// check if the service is of type webportal
export const isWebPortalService = (service: string) =>
  service.toLowerCase().startsWith('webportal')

// get port if it is explicitly defined in the url eg :8080
export const getExplicitPort = (url: string) => {
  const match = url.trim().match(/^https?:\/\/([^/?#]*)/i)
  if (!match) return ''
  const authority = match[1].slice(match[1].lastIndexOf('@') + 1)
  return authority.match(/:(\d+)$/)?.[1] ?? ''
}

// update port, path fields from the URL value
export const parseUrlParts = (url: string) => {
  try {
    const u = new URL(url.trim())
    return {
      port: getExplicitPort(url),
      path: u.pathname === '/' ? '' : u.pathname,
    }
  } catch {
    return null
  }
}

// update URL from the port path fields
export const applyUrlParts = (
  url: string,
  parts: { port?: string; path?: string },
) => {
  try {
    const u = new URL(url.trim())
    const port = parts.port ?? getExplicitPort(url)

    const rawPath = parts.path ?? (u.pathname === '/' ? '' : u.pathname)
    let path = ''
    if (rawPath) {
      u.pathname = rawPath
      path = u.pathname
    }

    const credentials = u.username
      ? `${u.username}${u.password ? `:${u.password}` : ''}@`
      : ''

    return `${u.protocol}//${credentials}${u.hostname}${port ? `:${port}` : ''}${path}${u.search}${u.hash}`
  } catch {
    return null
  }
}

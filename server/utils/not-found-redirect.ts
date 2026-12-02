// Fork patch (see FORK.md): send paths that are neither short links nor Sink
// routes to the same path on NUXT_NOT_FOUND_REDIRECT.

const SINK_ROUTE_PREFIXES = [
  '/dashboard',
  '/api',
  '/_docs',
  '/_assets',
  '/_nuxt',
  '/__nuxt',
  '/__nuxt_error',
  '/__nuxt_island',
  '/_i18n',
]

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

export function isSinkRoute(path: string, reserveSlug: readonly string[] = []): boolean {
  const pathname = path.split('?')[0] || '/'
  if (SINK_ROUTE_PREFIXES.some(prefix => matchesPrefix(pathname, prefix)))
    return true
  return reserveSlug.some(slug => matchesPrefix(pathname, `/${slug}`))
}

// Joins strings instead of new URL(path, base): a path such as //evil.com
// would otherwise replace the host.
export function buildNotFoundTarget(base: string, path: string): string {
  const origin = base.replace(/\/+$/, '')
  const safePath = path.startsWith('/') ? path : `/${path}`
  // eslint-disable-next-line no-control-regex
  return origin + safePath.replace(/[\x00-\x1F\x7F]/g, c => encodeURIComponent(c))
}

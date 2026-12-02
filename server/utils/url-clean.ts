/**
 * Fork patch (shayonpal/Sink): strip tracking parameters from link targets.
 * See FORK.md.
 */

const TRACKING_PARAMS = new Set([
  'fbclid',
  'gclid',
  'dclid',
  'gbraid',
  'wbraid',
  'msclkid',
  'yclid',
  'twclid',
  'ttclid',
  'igshid',
  'igsh',
  'mc_cid',
  'mc_eid',
  '_hsenc',
  '_hsmkt',
  'mkt_tok',
  '_gl',
  'li_fat_id',
  'ref_src',
  's_cid',
  'vero_id',
  'rb_clickid',
  'srsltid',
  'epik',
])

const TRACKING_PREFIXES = ['utm_', 'oly_']

function isYouTubeHost(host: string): boolean {
  return host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtu.be'
}

function isSpotifyHost(host: string): boolean {
  return host === 'open.spotify.com'
}

function decodeKey(segment: string): string {
  const rawKey = segment.split('=', 1)[0]!
  try {
    return decodeURIComponent(rawKey.replace(/\+/g, ' ')).toLowerCase()
  }
  catch {
    return rawKey.toLowerCase()
  }
}

function isTrackingParam(key: string, host: string): boolean {
  if (TRACKING_PARAMS.has(key) || TRACKING_PREFIXES.some(prefix => key.startsWith(prefix)))
    return true
  if (key === 'si')
    return isYouTubeHost(host) || isSpotifyHost(host)
  if (key === 'feature')
    return isYouTubeHost(host)
  return false
}

/**
 * Removes known tracking parameters from a URL.
 *
 * Works on the raw `&`-separated query segments so every kept parameter stays
 * byte-identical (URLSearchParams would re-encode them). Drops the `?` when no
 * parameters remain, keeps the fragment, and returns a malformed URL unchanged.
 */
export function cleanTrackingParams(url: string): string {
  let host: string
  try {
    host = new URL(url).hostname.toLowerCase()
  }
  catch {
    return url
  }

  const hashIndex = url.indexOf('#')
  const beforeHash = hashIndex === -1 ? url : url.slice(0, hashIndex)
  const fragment = hashIndex === -1 ? '' : url.slice(hashIndex)

  const queryIndex = beforeHash.indexOf('?')
  if (queryIndex === -1)
    return url

  const base = beforeHash.slice(0, queryIndex)
  const segments = beforeHash.slice(queryIndex + 1).split('&')
  const kept = segments.filter(segment => segment === '' || !isTrackingParam(decodeKey(segment), host))

  if (kept.length === segments.length)
    return url

  const query = kept.some(segment => segment !== '') ? `?${kept.join('&')}` : ''
  return `${base}${query}${fragment}`
}

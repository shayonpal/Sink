import { describe, expect, it } from 'vitest'
import { buildNotFoundTarget, isSinkRoute } from '../../server/utils/not-found-redirect'

describe('isSinkRoute', () => {
  it.each([
    '/dashboard',
    '/dashboard/links',
    '/api/link/query?slug=x',
    '/api/mcp',
    '/_docs/openapi.json',
    '/_assets/abc',
    '/_nuxt/entry.js',
    '/__nuxt_error',
    '/__nuxt_island/foo',
    '/_i18n/abc/en-US/messages.json',
  ])('treats %s as a Sink route', (path) => {
    expect(isSinkRoute(path, ['dashboard'])).toBe(true)
  })

  it.each(['/a/b', '/apiary/x', '/dashboards/x', '/feed.xml', '/_i18nx'])('does not treat %s as a Sink route', (path) => {
    expect(isSinkRoute(path, ['dashboard'])).toBe(false)
  })

  it('matches reserved slugs as path prefixes', () => {
    expect(isSinkRoute('/reserved/sub', ['reserved'])).toBe(true)
  })
})

describe('buildNotFoundTarget', () => {
  it('keeps the path and query', () => {
    expect(buildNotFoundTarget('https://shayonpal.com', '/a/b?x=1')).toBe('https://shayonpal.com/a/b?x=1')
  })

  it('trims a trailing slash from the base', () => {
    expect(buildNotFoundTarget('https://shayonpal.com/', '/feed.xml')).toBe('https://shayonpal.com/feed.xml')
  })

  it('keeps the host when the path starts with two slashes', () => {
    const target = buildNotFoundTarget('https://shayonpal.com', '//evil.com')
    expect(target).toBe('https://shayonpal.com//evil.com')
    expect(new URL(target).host).toBe('shayonpal.com')
  })

  it('percent-encodes control characters', () => {
    expect(buildNotFoundTarget('https://shayonpal.com', '/a\r\nSet-Cookie:x')).toBe('https://shayonpal.com/a%0D%0ASet-Cookie:x')
  })
})

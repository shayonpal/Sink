import { env } from 'cloudflare:workers'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { fetch } from './utils'

const BASE = 'https://shayonpal.com'

async function locationOf(path: string) {
  const response = await fetch(path, { redirect: 'manual' })
  return { status: response.status, location: response.headers.get('Location') }
}

// Set here, not in vitest.config.ts: upstream suites (tests/api/link-d1.spec.ts)
// expect a 404 for missing links, which only holds with the redirect unset.
beforeAll(() => {
  env.NUXT_NOT_FOUND_REDIRECT = BASE
})

afterAll(() => {
  env.NUXT_NOT_FOUND_REDIRECT = ''
})

describe('not-found redirect keeps the path (fork patch)', () => {
  it.each([
    ['/a/b?x=1', `${BASE}/a/b?x=1`],
    ['/feed.xml', `${BASE}/feed.xml`],
    ['/some/deep/path/', `${BASE}/some/deep/path/`],
    ['/no-such-link-9f3c2a', `${BASE}/no-such-link-9f3c2a`],
    ['/no-such-link-9f3c2a?ref=x', `${BASE}/no-such-link-9f3c2a?ref=x`],
  ])('sends %s to the same path on shayonpal.com with a 302', async (path, expected) => {
    const { status, location } = await locationOf(path)
    expect(status).toBe(302)
    expect(location).toBe(expected)
  })

  it.each([
    '/dashboard/links',
    '/api/link/query?slug=x',
    '/_docs/openapi.json',
  ])('leaves the Sink route %s alone', async (path) => {
    const { location } = await locationOf(path)
    expect(location?.startsWith(BASE) ?? false).toBe(false)
  })

  it('serves the OpenAPI document', async () => {
    const response = await fetch('/_docs/openapi.json')
    expect(response.status).toBe(200)
  })

  it.each([
    '//evil.com',
    '/\\evil.com',
    '/%2F%2Fevil.com',
    '/a%0D%0ASet-Cookie:x=1',
    '/a\r\nSet-Cookie:x=1',
  ])('keeps %j on shayonpal.com', async (path) => {
    const { status, location } = await locationOf(path)
    expect(status).toBe(302)
    expect(location).not.toBeNull()
    expect(location!.startsWith(`${BASE}/`)).toBe(true)
    expect(new URL(location!).host).toBe('shayonpal.com')
    expect(location).not.toMatch(/[\r\n]/)
  })
})

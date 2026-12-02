import { describe, expect, it } from 'vitest'
import { cleanTrackingParams } from '../../server/utils/url-clean'

describe('cleanTrackingParams', () => {
  it('strips known tracking parameters', () => {
    expect(cleanTrackingParams('https://example.com/a?utm_source=x&id=1&fbclid=abc&gclid=1&_gl=2&srsltid=3&epik=4'))
      .toBe('https://example.com/a?id=1')
  })

  it('strips every utm_ and oly_ parameter, case-insensitively', () => {
    expect(cleanTrackingParams('https://example.com/?UTM_Source=a&utm_medium=b&utm_campaign=c&oly_enc_id=d&q=1'))
      .toBe('https://example.com/?q=1')
  })

  it('strips percent-encoded tracking keys', () => {
    expect(cleanTrackingParams('https://example.com/?utm%5Fsource=a&q=1')).toBe('https://example.com/?q=1')
  })

  it('keeps the remaining parameters byte-identical', () => {
    expect(cleanTrackingParams('https://example.com/s?q=a%20b&flag&x=1+2&utm_source=n&tag=aff-20'))
      .toBe('https://example.com/s?q=a%20b&flag&x=1+2&tag=aff-20')
  })

  it('keeps the fragment', () => {
    expect(cleanTrackingParams('https://example.com/p?utm_source=x&a=1#section?utm_medium=y'))
      .toBe('https://example.com/p?a=1#section?utm_medium=y')
    expect(cleanTrackingParams('https://example.com/p?utm_source=x#top')).toBe('https://example.com/p#top')
  })

  it('returns a URL without a query unchanged', () => {
    expect(cleanTrackingParams('https://example.com/path')).toBe('https://example.com/path')
    expect(cleanTrackingParams('https://example.com/path#utm_source=x')).toBe('https://example.com/path#utm_source=x')
  })

  it('returns the input unchanged when nothing is stripped', () => {
    const url = 'https://example.com/?a=1&&b=%2F&c'
    expect(cleanTrackingParams(url)).toBe(url)
  })

  it('drops the question mark when only tracking parameters remain', () => {
    expect(cleanTrackingParams('https://example.com/a?utm_source=x&fbclid=y')).toBe('https://example.com/a')
    expect(cleanTrackingParams('https://example.com?utm_source=x&')).toBe('https://example.com')
  })

  it('strips si and feature on YouTube', () => {
    expect(cleanTrackingParams('https://youtu.be/abc?si=xyz&t=42')).toBe('https://youtu.be/abc?t=42')
    expect(cleanTrackingParams('https://www.youtube.com/watch?v=abc&feature=shared&si=1')).toBe('https://www.youtube.com/watch?v=abc')
    expect(cleanTrackingParams('https://music.youtube.com/watch?v=abc&si=1')).toBe('https://music.youtube.com/watch?v=abc')
  })

  it('strips si on Spotify but keeps feature there', () => {
    expect(cleanTrackingParams('https://open.spotify.com/track/1?si=abc&feature=x')).toBe('https://open.spotify.com/track/1?feature=x')
  })

  it('keeps si and feature on other hosts', () => {
    const url = 'https://example.com/?si=1&feature=2'
    expect(cleanTrackingParams(url)).toBe(url)
    const lookalike = 'https://notyoutube.com/?si=1'
    expect(cleanTrackingParams(lookalike)).toBe(lookalike)
  })

  it('returns a malformed URL unchanged', () => {
    expect(cleanTrackingParams('not a url?utm_source=x')).toBe('not a url?utm_source=x')
    expect(cleanTrackingParams('')).toBe('')
  })
})

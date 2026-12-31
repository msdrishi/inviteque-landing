import { describe, expect, it, vi } from 'vitest'
import { isOnSale, isV2Live, loadFlags } from './featureFlags.js'
import { inviteVersion, localVersion, newStartVersion } from './versionResolver.js'

// Stands for a template that has been moved to V2 and still has its classic version.
const DUAL = 'southern-serenade'
const ON = { 'v2.enabled': true, [`v2.template.${DUAL}`]: true }
const admin = { roles: ['USER', 'ADMIN'] }
const q = (s = '') => new URLSearchParams(s)


describe('saved invites', () => {
  it.each([
    ['older classic invite', { templateId: DUAL }, 1],
    ['older classic invite with other data', { templateId: 'template-2', invitationData: { showVenue: true } }, 1],
    ['older Chapel invite', { templateId: 'chapel-of-grace', invitationData: { engine: 'v2' } }, 2],
    ['Chapel invite without any marker', { templateId: 'Chapel-Of-Grace' }, 2],
    ['stamped classic', { templateId: DUAL, templateVersion: 1 }, 1],
    ['stamped V2', { templateId: DUAL, templateVersion: 2 }, 2],
    ['stamp wins over leftover data', { templateId: DUAL, templateVersion: 1, invitationData: { engine: 'v2' } }, 1],
    ['missing invite', null, 1],
  ])('%s', (_, invite, version) => expect(inviteVersion(invite)).toBe(version))
})

describe('flags', () => {
  it('needs both switches on', () => {
    expect(isV2Live(DUAL, ON)).toBe(true)
    expect(isV2Live(DUAL, { ...ON, 'v2.enabled': false })).toBe(false)
    expect(isV2Live(DUAL, { 'v2.enabled': true })).toBe(false)
    expect(isV2Live(DUAL, {})).toBe(false)
  })

  it('never turns on a template without a V2 pack', () => {
    expect(newStartVersion('house-warming-2', { 'v2.enabled': true, 'v2.template.house-warming-2': true })).toBe(1)
  })

  it('keeps V2-only templates on sale unless switched off', () => {
    expect(isOnSale('chapel-of-grace', {})).toBe(true)
    expect(isOnSale('chapel-of-grace', { 'v2.enabled': false })).toBe(true)
    expect(isOnSale('chapel-of-grace', { 'v2.template.chapel-of-grace': false })).toBe(false)
  })

  it('asks the server once', async () => {
    const fetch = vi.fn(async () => Response.json({ flags: ON }))
    vi.stubGlobal('fetch', fetch)
    expect(await loadFlags()).toEqual(ON)
    await loadFlags()
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['network error', async () => Promise.reject(new TypeError('offline'))],
    ['server error', async () => new Response('', { status: 503 })],
    ['older server without the endpoint', async () => Response.json({ error: 'x' }, { status: 404 })],
    ['unexpected answer', async () => Response.json(null)],
  ])('falls back to classic on %s', async (_, impl) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn(impl))
    expect(newStartVersion(DUAL, await loadFlags())).toBe(1)
  })

  it('tries again after a failure', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new TypeError('offline')).mockImplementation(async () => Response.json({ flags: ON })))
    expect(await loadFlags()).toEqual({})
    expect(await loadFlags()).toEqual(ON)
  })
})

describe('work in progress', () => {
  it('leaves a new start to the flags', () => {
    expect(localVersion(DUAL, q(), null)).toBeNull()
  })

  it('ignores the empty draft the classic builder writes on opening', () => {
    localStorage.setItem(`inviteque_draft_${DUAL}`, JSON.stringify({ groomName: '', weddingTime: '09:00 AM', photos: [null] }))
    expect(localVersion(DUAL, q(), null)).toBeNull()
  })

  it('keeps a design in the editor it was started in', () => {
    localStorage.setItem(`inviteque_draft_${DUAL}`, JSON.stringify({ groomName: 'Arun' }))
    expect(localVersion(DUAL, q(), null)).toBe(1)
    localStorage.setItem(`inviteque_v2_draft_${DUAL}`, '{}')
    expect(localVersion(DUAL, q(), null)).toBe(2)
  })

  it('keeps links made by the classic builder on classic', () => {
    expect(localVersion(DUAL, q('customPreview=true'), null)).toBe(1)
    expect(localVersion(DUAL, q('step=4'), null)).toBe(1)
    expect(localVersion(DUAL, q('step=preview'), null)).toBeNull()
  })

  it('lets only admins try V2 early', () => {
    expect(localVersion(DUAL, q('engine=v2'), admin)).toBe(2)
    expect(localVersion(DUAL, q('engine=v2'), { roles: ['USER'] })).toBeNull()
    expect(localVersion(DUAL, q('engine=v2'), null)).toBeNull()
    expect(localVersion('house-warming-2', q('engine=v2'), admin)).toBe(1)
  })
})

import { expect, test as base } from '@playwright/test'

const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }

/**
 * `api` is a fake backend: put invites and flags on it before opening a page.
 * Every test also fails if the page throws an error.
 */
export const test = base.extend({
  api: [
    async ({ page }, use) => {
      const api = { flags: {}, invites: {}, requests: [], replies: {} }
      const errors = []
      page.on('pageerror', (err) => errors.push(err.message))
      // Web fonts are not what is tested here, and waiting for them makes every test slow.
      await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.fulfill({ contentType: 'text/css', body: '' }))
      await page.route('http://api.invalid/**', (route) => {
        const request = route.request()
        const path = new URL(request.url()).pathname
        if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors })
        api.requests.push(`${request.method()} ${path}`)
        const reply = (status, body) => route.fulfill({ status, headers: cors, json: body })
        // A test can answer any request itself: api.replies['POST /api/...'] = (body) => [status, json]
        const custom = api.replies[`${request.method()} ${path}`]
        if (custom) return reply(...custom(request.postDataJSON()))
        if (path === '/api/public/feature-flags') return reply(200, { flags: api.flags })
        if (path === '/api/public/analytics/visit') return reply(200, {})
        const invite = path.match(/^\/api\/invites\/([^/]+)$/)
        if (invite && api.invites[invite[1]]) return reply(200, api.invites[invite[1]])
        return reply(404, {})
      })
      await use(api)
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})

/** Doesn't wait for music, video and below-the-fold pictures to download. */
export const open = (page, path) => page.goto(path, { waitUntil: 'domcontentloaded' })

export const login = (page) =>
  page.addInitScript(() => localStorage.setItem('inviteque_user', JSON.stringify({ token: 'e2e', name: 'Test', email: 'e2e@example.test', roles: ['USER'] })))

/** A saved classic invite, as the API returns older ones: without a version. */
export const classicInvite = (templateId, code) => ({
  id: '00000000-0000-0000-0000-000000000001',
  templateId,
  code,
  status: 'PAID',
  hasRsvp: false,
  coupleData: { groomName: 'Zubin', brideName: 'Yamini' },
  heroData: { groomName: 'Zubin', brideName: 'Yamini', weddingDate: '5', weddingMonth: 'May', weddingYear: '2027', weddingTime: '10:00 AM' },
  venueData: { mahalName: 'Test Hall', venueAddress: 'Test Street', venueCity: 'Chennai' },
  storyData: { photos: [] },
  scheduleData: { showSchedule: true, items: [{ time: '10:00 AM', title: 'Wedding' }] },
  invitationData: {},
  rsvpData: {},
  groomName: 'Zubin',
  brideName: 'Yamini',
  weddingDate: { day: '5', month: 'May', year: '2027' },
})

export { expect }

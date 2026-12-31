import { beforeEach, expect, it, vi } from 'vitest'
import { Suspense } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'

let user = { token: 't', roles: ['USER'] }
vi.mock('../../context/AuthContext.jsx', () => ({ useAuth: () => ({ user }) }))
vi.mock('../../pages/Builder.jsx', () => ({ default: () => <p>classic builder</p> }))
vi.mock('../../pages/TemplateRoute.jsx', () => ({ default: () => <p>classic invite</p> }))
vi.mock('../editor/EditorPage.jsx', () => ({
  default: function Editor({ templateId }) {
    return <p>v2 editor {templateId} {useLocation().search}</p>
  },
}))
vi.mock('../checkout/V2Checkout.jsx', () => ({ default: ({ templateId }) => <p>v2 checkout {templateId}</p> }))
vi.mock('./V2InvitePage.jsx', () => ({ default: ({ templateId }) => <p>v2 invite {templateId}</p> }))
const { BuilderRoute, CheckoutRoute, InviteRoute } = await import('./VersionedRoutes.jsx')

const DUAL = 'southern-serenade'
const ON = { 'v2.enabled': true, [`v2.template.${DUAL}`]: true }
let server

beforeEach(() => {
  user = { token: 't', roles: ['USER'] }
  server = { flags: {}, invites: {}, down: false }
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.stubGlobal('fetch', vi.fn(async (url) => {
    if (server.down) throw new TypeError('offline')
    if (url.endsWith('/feature-flags')) return Response.json({ flags: server.flags })
    const invite = server.invites[url.split('/').pop()]
    return invite ? Response.json(invite) : new Response('', { status: 404 })
  }))
})

const open = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Suspense fallback="…">
        <Routes>
          <Route path="/" element={<p>home</p>} />
          <Route path="/builder/:templateId" element={<BuilderRoute />} />
          <Route path="/builder/:templateId/checkout" element={<CheckoutRoute />} />
          <Route path="/templates/:templateId" element={<InviteRoute />} />
          <Route path="/templates/:templateId/:code" element={<InviteRoute />} />
        </Routes>
      </Suspense>
    </MemoryRouter>,
  )
const sees = (text) => screen.findByText(text)

it('sends templates without a V2 pack to the classic pages without any request', async () => {
  server.flags = { 'v2.enabled': true, 'v2.template.house-warming-2': true }
  open('/builder/house-warming-2')
  await sees('classic builder')
  open('/templates/house-warming-2/ABC234')
  await sees('classic invite')
  expect(fetch).not.toHaveBeenCalled()
})

it('gives new customers classic while the flags are off', async () => {
  open(`/builder/${DUAL}`)
  await sees('classic builder')
})

it('gives new customers V2 once both flags are on', async () => {
  server.flags = ON
  open(`/builder/${DUAL}`)
  await sees(new RegExp(`v2 editor ${DUAL}`))
  open(`/templates/${DUAL}`)
  await sees(`v2 invite ${DUAL}`)
})

it('gives new customers classic when the flags cannot be read', async () => {
  server.down = true
  open(`/builder/${DUAL}`)
  await sees('classic builder')
})

it.each([
  ['classic invite with flags on', 1, ON, 'classic invite', 'classic builder'],
  ['V2 invite with flags off', 2, {}, `v2 invite ${DUAL}`, /v2 editor/],
])('%s keeps its own version', async (_, templateVersion, flags, page, editor) => {
  server.flags = flags
  server.invites.ABC234 = { templateId: DUAL, templateVersion }
  open(`/templates/${DUAL}/ABC234`)
  await sees(page)
  open(`/builder/${DUAL}?code=ABC234`)
  await sees(editor)
})

it('offers a retry instead of guessing the version when the server is down', async () => {
  server.down = true
  server.invites.ABC234 = { templateId: DUAL, templateVersion: 2 }
  open(`/builder/${DUAL}?code=ABC234`)
  const retry = await screen.findByRole('button', { name: 'Try again' })
  server.down = false
  fireEvent.click(retry)
  await sees(/v2 editor/)
})

it('leaves an unknown code to the classic page', async () => {
  open(`/templates/${DUAL}/NOPE22`)
  await sees('classic invite')
})

it('turns ?edit=<id> into ?code= for V2 invites', async () => {
  server.invites['id-1'] = { templateId: DUAL, templateVersion: 2 }
  open(`/builder/${DUAL}?edit=id-1`)
  await sees(/\?code=id-1/)
})

it('keeps Chapel open when the flags cannot be read', async () => {
  server.down = true
  open('/builder/Chapel-Of-Grace')
  await sees(/v2 editor chapel-of-grace/)
})

it('stops new Chapel designs when it is off sale, but not one in progress or already bought', async () => {
  server.flags = { 'v2.template.chapel-of-grace': false }
  const { unmount } = open('/builder/chapel-of-grace')
  await sees('Chapel of Grace is not available right now')
  unmount()
  open('/builder/chapel-of-grace?code=ABC234')
  await sees(/v2 editor chapel-of-grace \?code=ABC234/)
  localStorage.setItem('inviteque_v2_draft_chapel-of-grace', '{}')
  open('/builder/chapel-of-grace')
  expect(await screen.findAllByText(/v2 editor chapel-of-grace/)).toHaveLength(2)
})

it('has a checkout only for V2 templates', async () => {
  open('/builder/chapel-of-grace/checkout')
  await sees('v2 checkout chapel-of-grace')
  open('/builder/house-warming-2/checkout')
  await sees('home')
})

// Picks the classic or V2 page for a template that may exist in both versions.
// Templates without a V2 pack go straight to the classic page: no request, no delay.

import { lazy, useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { API_URL } from '../../config'
import { useAuth } from '../../context/AuthContext.jsx'
import InvitequeLoader from '../../components/InvitequeLoader.jsx'
import { normalizeTemplateId, v2Entry } from '../manifest.js'
import { isOnSale, loadFlags } from '../core/featureFlags.js'
import { hasV2Draft, inviteVersion, localVersion, newStartVersion, V1, V2 } from '../core/versionResolver.js'

const Builder = lazy(() => import('../../pages/Builder.jsx'))
const TemplateRoute = lazy(() => import('../../pages/TemplateRoute.jsx'))
const V2EditorPage = lazy(() => import('../editor/EditorPage.jsx'))
const V2Checkout = lazy(() => import('../checkout/V2Checkout.jsx'))
const V2InvitePage = lazy(() => import('./V2InvitePage.jsx'))

const Loading = () => <InvitequeLoader fullScreen size="md" />

/**
 * Version of a saved invite. An unknown or private code counts as classic, whose page already handles it.
 * Throws when the server can't be reached: guessing could open a V2 invite in the classic editor.
 */
async function savedInviteVersion(code, token) {
  const res = await fetch(`${API_URL}/api/invites/${encodeURIComponent(code)}`, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined)
  if (res.ok) return inviteVersion(await res.json())
  if (res.status >= 500 || res.status === 429) throw new Error(`HTTP ${res.status}`)
  return V1
}

/** V1 or V2 once known, null while finding out, 'error' if the saved invite could not be loaded. */
function useVersion(templateId, code) {
  const { user } = useAuth()
  const { search } = useLocation()
  const token = user?.token
  // Decided once, so nothing that happens while editing can swap the page under the customer.
  const [version, setVersion] = useState(() => (code ? null : localVersion(templateId, new URLSearchParams(search), user)))

  useEffect(() => {
    if (version) return
    let active = true
    const decide = code ? savedInviteVersion(code, token) : loadFlags().then((flags) => newStartVersion(templateId, flags))
    decide.catch(() => 'error').then((v) => active && setVersion(v))
    return () => {
      active = false
    }
  }, [version, code, templateId, token])

  return [version, () => setVersion(null)]
}

function LoadError({ onRetry }) {
  return (
    <Message title="We could not load this invitation" text="Please check your internet connection and try again.">
      <button type="button" onClick={onRetry} className={BUTTON}>
        Try again
      </button>
    </Message>
  )
}

const BUTTON = 'rounded-full bg-black px-6 py-3 text-sm font-semibold text-white'

function Message({ title, text, children }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-iqBg p-8 text-center font-saas">
      <h1 className="text-2xl font-bold text-black">{title}</h1>
      <p className="max-w-sm text-sm text-black/60">{text}</p>
      {children}
    </main>
  )
}

/** /builder/:templateId */
export function BuilderRoute() {
  const { templateId } = useParams()
  const { search } = useLocation()
  const params = new URLSearchParams(search)
  const entry = v2Entry(templateId)
  if (!entry) return <Builder />

  const id = normalizeTemplateId(templateId)
  const code = params.get('code') || params.get('edit') || '' // the account menu links with ?edit=<invite id>
  const needsCodeParam = code && !params.get('code')
  if (entry.v2Only && needsCodeParam) return <UseCodeParam code={code} />
  if (entry.v2Only) return code ? <V2EditorPage key={`${id}|${code}`} templateId={id} /> : <V2OnlyBuilder key={id} templateId={id} />
  return <VersionedBuilder key={`${id}|${code}`} templateId={id} code={code} needsCodeParam={needsCodeParam} />
}

// The V2 editor only reads ?code=, which accepts an invite id as well.
const UseCodeParam = ({ code }) => <Navigate to={`?code=${encodeURIComponent(code)}`} replace />

function VersionedBuilder({ templateId, code, needsCodeParam }) {
  const [version, retry] = useVersion(templateId, code)
  if (!version) return <Loading />
  if (version === 'error') return <LoadError onRetry={retry} />
  if (version === V1) return <Builder />
  return needsCodeParam ? <UseCodeParam code={code} /> : <V2EditorPage templateId={templateId} />
}

/** The editor opens at once; the message only replaces it if the template was taken off sale. */
function V2OnlyBuilder({ templateId }) {
  // A design already in progress can always be finished.
  const [hadDraft] = useState(() => hasV2Draft(templateId))
  const [offSale, setOffSale] = useState(false)

  useEffect(() => {
    if (hadDraft) return
    let active = true
    loadFlags().then((flags) => active && setOffSale(!isOnSale(templateId, flags)))
    return () => {
      active = false
    }
  }, [hadDraft, templateId])

  if (!offSale) return <V2EditorPage templateId={templateId} />
  return (
    <Message title={`${v2Entry(templateId).name} is not available right now`} text="Please choose another template, or check back soon.">
      <Link to="/#templates" className={BUTTON}>
        See all templates
      </Link>
    </Message>
  )
}

/** /builder/:templateId/checkout */
export function CheckoutRoute() {
  const { templateId } = useParams()
  if (!v2Entry(templateId)) return <Navigate to="/" replace />
  const id = normalizeTemplateId(templateId)
  return <V2Checkout key={id} templateId={id} />
}

/** /templates/:templateId[/:code[/:groupSlug]] */
export function InviteRoute() {
  const { templateId } = useParams()
  const { pathname } = useLocation()
  if (!v2Entry(templateId)) return <TemplateRoute />
  return <VersionedInvite key={pathname} templateId={normalizeTemplateId(templateId)} />
}

function VersionedInvite({ templateId }) {
  const { code } = useParams()
  const [version, retry] = useVersion(templateId, code)
  if (!version) return <Loading />
  if (version === 'error') return <LoadError onRetry={retry} />
  return version === V2 ? <V2InvitePage templateId={templateId} /> : <TemplateRoute />
}

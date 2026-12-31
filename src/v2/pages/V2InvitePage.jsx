// Guest-facing page for V2 templates.
//   /templates/<id>                 -> demo of the template (catalog "Preview")
//   /templates/<id>/<code>[/group]  -> a customer's published invite

import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { API_URL } from '../../config'
import { useAuth } from '../../context/AuthContext.jsx'
import InviteGate from '../../components/InviteGate.jsx'
import { firstScreenReady, preloadImage } from '../../lib/inviteSplash.js'
import { getPack } from '../templates/registry.js'
import { loadSkin } from '../templates/skins.js'
import { createDocument, inviteNames, normalizeDocument } from '../core/document.js'
import InviteRenderer from '../render/InviteRenderer.jsx'

export default function V2InvitePage({ templateId }) {
  const { pathname } = useLocation()
  // A different invite starts again from the loading screen.
  return <V2Invite key={pathname} templateId={templateId} />
}

function V2Invite({ templateId }) {
  const { code, groupSlug } = useParams()
  const pack = getPack(templateId)
  const navigate = useNavigate()
  const { user } = useAuth()
  const [doc, setDoc] = useState(null)
  const [missing, setMissing] = useState(false)
  const demoDoc = useMemo(() => (pack ? createDocument(pack) : null), [pack])

  const loadInvite = async (isActive) => {
    if (code) {
      const data = await fetch(`${API_URL}/api/invites/${encodeURIComponent(code)}`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
      if (!data) {
        if (isActive()) navigate('/', { replace: true })
        return false
      }
      if (data.templateId && data.templateId.toLowerCase() !== templateId) {
        if (isActive()) navigate(`/templates/${data.templateId.toLowerCase()}/${code}${groupSlug ? `/${groupSlug}` : ''}`, { replace: true })
        return false
      }
      const stored = data?.invitationData?.v2Document
      if (!stored) {
        setMissing(true)
        return
      }
      setDoc(normalizeDocument(stored, pack))
    }
    await firstScreenReady(templateId, Promise.all([loadSkin(pack).catch(() => {}), ...(pack.art?.first || []).map(preloadImage)]))
  }

  useEffect(() => {
    const hero = (doc || demoDoc)?.sections.find((s) => s.type === 'hero')?.content
    if (hero) document.title = `${inviteNames(hero, pack)} · ${pack?.occasion ?? 'Wedding '}Invitation`
  }, [doc, demoDoc, pack])

  if (!pack) return null
  if (!code) {
    return (
      <InviteGate load={loadInvite}>
        <InviteRenderer doc={demoDoc} pack={pack} mode="preview" demo />
        <div className="fixed bottom-5 left-1/2 z-[70] flex -translate-x-1/2 gap-2 rounded-full bg-white/95 p-1.5 shadow-2xl ring-1 ring-black/5 backdrop-blur">
          <button type="button" onClick={() => navigate('/')} className="whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100">
            ← All templates
          </button>
          <button type="button" onClick={() => navigate(user ? `/builder/${templateId}` : '/login')} className="whitespace-nowrap rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
            Customise this
          </button>
        </div>
      </InviteGate>
    )
  }

  return (
    <InviteGate load={loadInvite}>
      {missing ? (
        <div className="flex min-h-screen items-center justify-center p-8 text-center text-sm text-slate-600">This invitation is still being prepared. Please check back soon.</div>
      ) : (
        doc && <InviteRenderer doc={doc} pack={pack} mode="live" inviteCode={code} groupSlug={groupSlug} />
      )}
    </InviteGate>
  )
}

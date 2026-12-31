import { useCallback, useEffect, useState } from 'react'
import { API_URL } from '../../config'
import { V2_MANIFEST } from '../../v2/manifest.js'
import { GLOBAL_FLAG, templateFlag } from '../../v2/core/featureFlags.js'

// Only templates with a V2 pack in this build are listed: switching on any other one would do nothing.
const TEMPLATES = Object.entries(V2_MANIFEST)
const SWITCHABLE = TEMPLATES.filter(([, t]) => !t.v2Only)
const V2_ONLY = TEMPLATES.filter(([, t]) => t.v2Only)

function Switch({ label, hint, on, busy, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-bold text-slate-800">{label}</p>
        <p className="text-xs font-medium text-slate-500">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        disabled={busy}
        onClick={onChange}
        className={`relative h-7 w-12 flex-none rounded-full transition disabled:opacity-50 ${on ? 'bg-emerald-600' : 'bg-slate-300'}`}
      >
        <span className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  )
}

export default function FeatureFlagsPanel({ token }) {
  const [flags, setFlags] = useState(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  const request = useCallback(
    async (path = '', body) => {
      const res = await fetch(`${API_URL}/api/admin/feature-flags${path}`, {
        method: body ? 'PUT' : 'GET',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: body && JSON.stringify(body),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        throw new Error(res.status === 401 || res.status === 403 ? 'Your admin login has ended. Please log in again.' : data?.message || 'Something went wrong. Please try again.')
      }
      return res.json()
    },
    [token],
  )

  useEffect(() => {
    if (!token) return
    let active = true
    request()
      .then((list) => active && setFlags(Object.fromEntries(list.map((f) => [f.key, f.enabled]))))
      .catch((err) => active && setError(err.message))
    return () => {
      active = false
    }
  }, [request, token])

  const toggle = async (key) => {
    setBusy(key)
    setError('')
    try {
      const saved = await request(`/${key}`, { enabled: !flags[key] })
      setFlags((f) => ({ ...f, [saved.key]: saved.enabled }))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  const row = (key, label, hint) => <Switch key={key} label={label} hint={hint} on={Boolean(flags[key])} busy={Boolean(busy)} onChange={() => toggle(key)} />

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-sm font-bold text-slate-800">New editor (V2)</h3>
      <p className="mt-1 text-xs font-medium text-slate-500">These switches only affect customers starting a new invitation. Existing invitations and designs in progress never change.</p>
      {error && <p role="alert" className="mt-3 text-xs font-bold text-red-600">{error}</p>}
      {!flags && !error && <p className="mt-3 text-xs text-slate-500">Loading…</p>}
      {flags && (
        <div className="mt-2 divide-y divide-slate-100">
          {row(GLOBAL_FLAG, 'Use the new editor', 'Main switch for the templates that also have a classic version.')}
          {SWITCHABLE.length ? (
            SWITCHABLE.map(([id, t]) => row(templateFlag(id), t.name, 'Needs the main switch too. Off: new customers get the classic version.'))
          ) : (
            <p className="py-3 text-xs font-medium text-slate-500">No classic template has been moved to the new editor yet, so the main switch has no effect.</p>
          )}
          {V2_ONLY.map(([id, t]) => row(templateFlag(id), `${t.name} on sale`, 'Only exists in the new editor. Off: new customers cannot start one.'))}
        </div>
      )}
    </section>
  )
}

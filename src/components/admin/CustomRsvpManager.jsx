import { useCallback, useEffect, useState } from 'react'
import { API_URL } from '../../config'
import { templates } from '../../templates/templates'

// RSVP for fully customized invites: the couple has no account and opens their guest list with a PIN.

const FIELD = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-800 outline-none transition focus:border-slate-900 focus:bg-white disabled:text-slate-400'
const PRIMARY = 'rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-700 disabled:opacity-50'
const SECONDARY = 'rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50'

const newPin = () => {
  // Skip PINs the server refuses as too easy.
  for (;;) {
    const pin = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0')
    if (new Set(pin).size >= 3 && !'0123456789 9876543210'.includes(pin)) return pin
  }
}
let eventKey = 0
const newEvent = (event = {}) => ({ key: ++eventKey, name: '', date: '', time: '', ...event })
const emptyForm = () => ({
  code: '', templateId: 'pink-blossom', brideName: '', groomName: '', invitePath: '', open: true, pin: newPin(), events: [newEvent()],
})
// Accepts a pasted full link as well as "/KajalAndAditya".
const toPath = (value) => {
  const path = value.trim().replace(/^https?:\/\/[^/]+/i, '').replace(/[?#].*$/, '').replace(/\/+$/, '')
  return path && !path.startsWith('/') ? `/${path}` : path
}
const shareText = ({ names, path, pin }) =>
  `${names}\n\nInvitation for your guests:\n${window.location.origin}${path}\n\nYour private RSVP dashboard:\n${window.location.origin}${path}/rsvp\nPIN: ${pin}\n\nPlease keep the PIN to yourselves.`

function Label({ text, hint, children }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-bold text-slate-700">{text}</span>
      {children}
      {hint && <span className="block text-[11px] font-medium text-slate-500">{hint}</span>}
    </label>
  )
}

export default function CustomRsvpManager({ token }) {
  const [items, setItems] = useState(null)
  const [listError, setListError] = useState('')
  const [form, setForm] = useState(null)
  const [editingCode, setEditingCode] = useState(null)
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [share, setShare] = useState(null)
  const [copied, setCopied] = useState(false)
  const [pinFor, setPinFor] = useState(null) // { code, pin, error }

  const request = useCallback(async (path = '', method = 'GET', body) => {
    const res = await fetch(`${API_URL}/api/admin/custom-rsvp${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: body ? JSON.stringify(body) : undefined,
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      throw new Error(res.status === 401 || res.status === 403 ? 'Your admin login has ended. Please log in again.' : data?.message || 'Something went wrong. Please try again.')
    }
    return data
  }, [token])

  const load = useCallback(async () => {
    try {
      setItems(await request())
      setListError('')
    } catch (err) {
      setListError(err.message)
    }
  }, [request])

  useEffect(() => {
    load()
  }, [load])

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }))
  const setEvent = (index, key, value) => setForm(f => ({ ...f, events: f.events.map((ev, i) => (i === index ? { ...ev, [key]: value } : ev)) }))

  const openForm = (item) => {
    setShare(null)
    setPinFor(null)
    setFormError('')
    setEditingCode(item?.code || null)
    setForm(item ? { ...item, events: item.events.map(newEvent) } : emptyForm())
  }

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    setFormError('')
    const body = {
      ...form,
      invitePath: toPath(form.invitePath),
      events: form.events.map(({ name, date, time }) => ({ name, date, time })),
    }
    try {
      const saved = await request(editingCode ? `/${editingCode}` : '', editingCode ? 'PUT' : 'POST', body)
      if (!editingCode) showShare(saved, form.pin)
      setForm(null)
      load()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const showShare = (item, pin) => {
    setCopied(false)
    setShare(shareText({ names: `${item.brideName} & ${item.groomName}`, path: item.invitePath, pin }))
  }

  const savePin = async (item) => {
    setBusy(true)
    try {
      await request(`/${item.code}/pin`, 'PUT', { pin: pinFor.pin })
      showShare(item, pinFor.pin)
      setPinFor(null)
    } catch (err) {
      setPinFor(p => ({ ...p, error: err.message }))
    } finally {
      setBusy(false)
    }
  }

  const copyShare = async () => {
    try {
      await navigator.clipboard.writeText(share)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="space-y-6">
      {!form && <button type="button" onClick={() => openForm(null)} className={PRIMARY}>New custom RSVP</button>}

      {share && (
        <section className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5" aria-live="polite">
          <h2 className="text-sm font-bold text-emerald-900">Ready to share</h2>
          <p className="text-xs font-semibold text-emerald-800">Copy this now. The PIN can’t be shown again after you leave this page, but you can set a new one any time.</p>
          <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-white p-4 font-saas text-sm text-slate-800">{share}</pre>
          <div className="flex gap-2">
            <button type="button" onClick={copyShare} className={PRIMARY}>{copied ? 'Copied' : 'Copy message'}</button>
            <button type="button" onClick={() => setShare(null)} className={SECONDARY}>Done</button>
          </div>
        </section>
      )}

      {form && (
        <form onSubmit={save} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-bold text-slate-900">{editingCode ? `Edit ${editingCode}` : 'New custom RSVP'}</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Label text="Bride’s name"><input required value={form.brideName} onChange={set('brideName')} className={FIELD} /></Label>
            <Label text="Groom’s name"><input required value={form.groomName} onChange={set('groomName')} className={FIELD} /></Label>
            <Label text="Invite code" hint={editingCode ? 'The code can’t be changed.' : 'Must match the code in the invite’s data.js. 4 to 10 letters or numbers.'}>
              <input required disabled={Boolean(editingCode)} maxLength={10} value={form.code} onChange={(e) => setForm(f => ({ ...f, code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') }))} className={FIELD} />
            </Label>
            <Label text="Invite link" hint="For example /KajalAndAditya">
              <input required value={form.invitePath} onChange={set('invitePath')} className={FIELD} />
            </Label>
            <Label text="Based on template">
              <select disabled={Boolean(editingCode)} value={form.templateId} onChange={set('templateId')} className={FIELD}>
                {!templates.some(t => t.id === form.templateId) && <option value={form.templateId}>{form.templateId}</option>}
                {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </Label>
            {!editingCode && (
              <Label text="Dashboard PIN" hint="6 digits. Share it only with the couple.">
                <span className="flex gap-2">
                  <input required inputMode="numeric" pattern="[0-9]{6}" title="6 digits" maxLength={6} value={form.pin} onChange={set('pin')} className={`${FIELD} tracking-[0.3em]`} />
                  <button type="button" onClick={() => setForm(f => ({ ...f, pin: newPin() }))} className={SECONDARY}>New</button>
                </span>
              </Label>
            )}
          </div>

          <fieldset className="space-y-3">
            <legend className="mb-1 text-xs font-bold text-slate-700">Events (use the same names as on the invite)</legend>
            {form.events.map((event, index) => (
              <div key={event.key} className="grid grid-cols-2 gap-2 border-b border-slate-100 pb-3 sm:grid-cols-[2fr_2fr_1fr_auto] sm:border-0 sm:pb-0">
                <input required aria-label={`Event ${index + 1} name`} placeholder="Haldi" value={event.name} onChange={(e) => setEvent(index, 'name', e.target.value)} className={`${FIELD} col-span-2 sm:col-span-1`} />
                <input aria-label={`Event ${index + 1} date`} placeholder="11 February 2027" value={event.date} onChange={(e) => setEvent(index, 'date', e.target.value)} className={FIELD} />
                <input aria-label={`Event ${index + 1} time`} placeholder="10:30 AM" value={event.time} onChange={(e) => setEvent(index, 'time', e.target.value)} className={FIELD} />
                <button type="button" disabled={form.events.length === 1} onClick={() => setForm(f => ({ ...f, events: f.events.filter((_, i) => i !== index) }))} className="px-2 py-2 text-left text-xs font-bold text-red-600 disabled:text-slate-300">Remove</button>
              </div>
            ))}
            <button type="button" onClick={() => setForm(f => ({ ...f, events: [...f.events, newEvent({ date: f.events.at(-1)?.date || '' })] }))} className={SECONDARY}>Add event</button>
          </fieldset>

          <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
            <input type="checkbox" checked={form.open} onChange={(e) => setForm(f => ({ ...f, open: e.target.checked }))} className="h-5 w-5 accent-slate-900" />
            Guests can reply
          </label>

          {formError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{formError}</p>}
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className={PRIMARY}>{busy ? 'Saving…' : editingCode ? 'Save changes' : 'Create RSVP'}</button>
            <button type="button" onClick={() => setForm(null)} className={SECONDARY}>Cancel</button>
          </div>
        </form>
      )}

      {listError && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
          {listError}
          <button type="button" onClick={load} className={SECONDARY}>Try again</button>
        </div>
      )}
      {!items && !listError && <p className="py-10 text-center text-sm font-semibold text-slate-500">Loading…</p>}
      {items?.length === 0 && !form && <p className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-sm font-semibold text-slate-500">No custom RSVPs yet.</p>}

      {items?.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm">
          {items.map(item => (
            <li key={item.code} className="space-y-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900">{item.brideName} &amp; {item.groomName}</p>
                  <p className="text-xs font-semibold text-slate-500">
                    {item.code} · {item.replies} {item.replies === 1 ? 'reply' : 'replies'} · {item.open ? 'Open for replies' : 'Closed'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a href={item.invitePath} target="_blank" rel="noreferrer" className={SECONDARY}>Invite</a>
                  <a href={`${item.invitePath}/rsvp`} target="_blank" rel="noreferrer" className={SECONDARY}>Dashboard</a>
                  <button type="button" onClick={() => setPinFor({ code: item.code, pin: newPin() })} className={SECONDARY}>New PIN</button>
                  <button type="button" onClick={() => openForm(item)} className={SECONDARY}>Edit</button>
                </div>
              </div>
              {pinFor?.code === item.code && (
                <div className="space-y-2 rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-slate-600">The old PIN stops working and anyone signed in with it is signed out.</p>
                  <div className="flex flex-wrap gap-2">
                    <input aria-label="New PIN" inputMode="numeric" maxLength={6} value={pinFor.pin} onChange={(e) => setPinFor(p => ({ ...p, pin: e.target.value.replace(/\D/g, '') }))} className={`${FIELD} !w-36 tracking-[0.3em]`} />
                    <button type="button" disabled={busy} onClick={() => savePin(item)} className={PRIMARY}>Set PIN</button>
                    <button type="button" onClick={() => setPinFor(null)} className={SECONDARY}>Cancel</button>
                  </div>
                  {pinFor.error && <p role="alert" className="text-xs font-semibold text-red-700">{pinFor.error}</p>}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

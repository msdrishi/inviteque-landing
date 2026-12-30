import { useCallback, useEffect, useMemo, useState } from 'react'
import { API_URL } from '../config.js'
import InvitequeLoader from '../components/InvitequeLoader.jsx'

// Private guest list of a fully customized invite, opened with a PIN instead of a login.
// Normal purchases use CustomerRsvpDashboard.

const STATUS = {
  yes: { label: 'Attending', chip: 'bg-emerald-100 text-emerald-900' },
  no: { label: 'Not attending', chip: 'bg-rose-100 text-rose-900' },
  maybe: { label: 'Maybe', chip: 'bg-amber-100 text-amber-900' },
}
const statusOf = (rsvp) => (rsvp.attendanceStatus || '').toLowerCase()
const guestsOf = (rsvp) => (statusOf(rsvp) === 'yes' ? rsvp.guestCount || 0 : 0)
const isAt = (rsvp, eventId) => rsvp.eventResponses?.some(e => e.eventId === eventId && e.response?.toLowerCase() === 'yes')
const eventsOf = (rsvp) => (rsvp.eventResponses || []).filter(e => e.response?.toLowerCase() === 'yes').map(e => e.eventName)
const formatDate = (rsvp, utcOffset) => (rsvp.submittedAt ? new Date(rsvp.submittedAt + utcOffset).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '')

// Guests type these values: a leading = + - @ would run as a formula in Excel, so it is kept as text.
const csvCell = (value) => {
  const text = String(value ?? '')
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`
}

function downloadCsv(code, rsvps, utcOffset) {
  const rows = [
    ['Guest name', 'Reply', 'Number of guests', 'Events', 'Message', 'Sent on'],
    ...rsvps.map(r => [r.guestName, STATUS[statusOf(r)]?.label || r.attendanceStatus, guestsOf(r), eventsOf(r).join('; '), r.message, formatDate(r, utcOffset)]),
  ]
  const url = URL.createObjectURL(new Blob(['\uFEFF', rows.map(row => row.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `guest-list-${code}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function PinRsvpDashboard({ weddingCode, coupleName }) {
  const storageKey = `iq_rsvp_pass_${weddingCode}`
  const [pass, setPass] = useState(() => {
    try { return localStorage.getItem(storageKey) } catch { return null }
  })
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    const previous = document.title
    document.title = `${coupleName} | Guest list`
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex, nofollow'
    document.head.appendChild(robots)
    return () => {
      document.title = previous
      robots.remove()
    }
  }, [coupleName])

  const savePass = useCallback((next) => {
    try {
      if (next) localStorage.setItem(storageKey, next)
      else localStorage.removeItem(storageKey)
    } catch { /* private browsing: the PIN is asked again next time */ }
    setPass(next)
    if (!next) setData(null)
  }, [storageKey])

  const load = useCallback(async () => {
    if (!pass) return
    setRefreshing(true)
    try {
      const res = await fetch(`${API_URL}/api/public/custom-rsvp/${weddingCode}/dashboard`, { headers: { 'X-Rsvp-Pass': pass } })
      if (res.status === 401) {
        setNotice('Please enter your PIN again.')
        savePass(null)
        return
      }
      if (!res.ok) throw new Error()
      setData(await res.json())
      setError('')
    } catch {
      setError('We couldn’t load your guest list. Please check your internet and try again.')
    } finally {
      setRefreshing(false)
    }
  }, [pass, savePass, weddingCode])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server when the pass changes
    load()
  }, [load])

  if (!pass) {
    return <PinScreen code={weddingCode} coupleName={coupleName} notice={notice} onUnlock={(next) => { setNotice(''); savePass(next) }} />
  }
  if (!data) {
    return error ? (
      <main className="flex min-h-[100svh] flex-col items-center justify-center gap-5 bg-[#FBF7F2] p-6 text-center font-saas">
        <p role="alert" className="max-w-xs text-neutral-700">{error}</p>
        <button type="button" onClick={load} disabled={refreshing} className="min-h-[46px] rounded-full bg-[#8B1848] px-8 text-sm font-bold text-white disabled:opacity-60">Try again</button>
      </main>
    ) : <InvitequeLoader fullScreen size="md" text="Opening your guest list…" />
  }
  return <GuestList code={weddingCode} data={data} error={error} refreshing={refreshing} onRefresh={load} onLock={() => savePass(null)} />
}

function PinScreen({ code, coupleName, notice, onUnlock }) {
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    if (pin.length !== 6) {
      setError('Please enter all 6 digits.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const res = await fetch(`${API_URL}/api/public/custom-rsvp/${code}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      })
      const body = await res.json().catch(() => null)
      if (res.ok && body?.token) {
        onUnlock(body.token)
        return
      }
      setPin('')
      setError(body?.message || 'Something went wrong. Please try again.')
    } catch {
      setError('We couldn’t connect. Please check your internet and try again.')
    }
    setBusy(false)
  }

  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center bg-[#FBF7F2] px-6 py-10 font-saas text-neutral-900">
      <form onSubmit={submit} className="w-full max-w-sm text-center">
        <h1 className="font-serif text-3xl font-bold text-[#8B1848]">{coupleName}</h1>
        <p className="mt-2 text-sm text-neutral-600">Enter your 6-digit PIN to see your guest list.</p>
        <label htmlFor="rsvp-pin" className="sr-only">6-digit PIN</label>
        <input
          id="rsvp-pin"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          maxLength={6}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
          aria-invalid={Boolean(error)}
          aria-describedby="rsvp-pin-message"
          className="mt-8 h-16 w-full rounded-2xl border border-[#8B1848]/30 bg-white pl-[0.5em] text-center text-3xl tracking-[0.5em] outline-none focus:border-[#8B1848] focus:ring-2 focus:ring-[#8B1848]/25"
        />
        <p id="rsvp-pin-message" role="alert" className={`mt-3 min-h-[20px] text-sm font-semibold ${error ? 'text-rose-700' : 'text-neutral-600'}`}>{error || notice}</p>
        <button type="submit" disabled={busy} className="mt-3 min-h-[50px] w-full rounded-full bg-[#8B1848] text-sm font-bold text-white transition hover:bg-[#6F1239] disabled:opacity-60">
          {busy ? 'Checking…' : 'Open guest list'}
        </button>
        <p className="mt-6 text-xs text-neutral-600">Forgot your PIN? Ask Inviteque for a new one.</p>
      </form>
    </main>
  )
}

function GuestList({ code, data, error, refreshing, onRefresh, onLock }) {
  const { rsvps, events } = data
  const [status, setStatus] = useState('all')
  const [eventId, setEventId] = useState('all')
  const [search, setSearch] = useState('')

  const count = (key) => rsvps.filter(r => statusOf(r) === key).length
  const totalGuests = rsvps.reduce((sum, r) => sum + guestsOf(r), 0)
  const filters = [['all', 'All', rsvps.length], ['yes', 'Attending', count('yes')], ['no', 'Not attending', count('no')]]
  if (count('maybe')) filters.push(['maybe', 'Maybe', count('maybe')])

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rsvps.filter(r =>
      (status === 'all' || statusOf(r) === status)
      && (eventId === 'all' || isAt(r, eventId))
      && (!q || `${r.guestName} ${r.message || ''}`.toLowerCase().includes(q)))
  }, [rsvps, status, eventId, search])

  return (
    <div className="min-h-[100svh] bg-[#FBF7F2] font-saas text-neutral-900">
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:pt-10">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#8B1848] sm:text-3xl">{data.coupleNames}</h1>
            <p className="mt-1 text-sm text-neutral-600">{data.open ? 'Your guest list' : 'Your guest list. Replies are closed.'}</p>
          </div>
          <button type="button" onClick={onLock} className="min-h-[44px] shrink-0 rounded-full border border-neutral-300 bg-white px-5 text-sm font-semibold hover:bg-neutral-50">Lock</button>
        </header>

        {error && <p role="alert" className="mt-4 rounded-xl bg-rose-100 p-3 text-sm font-semibold text-rose-900">{error}</p>}

        <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-4xl font-bold tabular-nums">{totalGuests}</p>
          <p className="text-sm text-neutral-600">{totalGuests === 1 ? 'guest' : 'guests'} coming · {rsvps.length} {rsvps.length === 1 ? 'reply' : 'replies'} so far</p>
          {events.length > 0 && (
            <dl className="mt-5 grid gap-x-8 border-t border-neutral-200 pt-2 sm:grid-cols-2">
              {events.map(event => (
                <div key={event.eventId} className="flex items-baseline justify-between gap-4 py-2">
                  <dt className="text-sm"><span className="font-semibold">{event.eventName}</span>{event.eventTime && <span className="ml-2 text-neutral-600">{event.eventTime}</span>}</dt>
                  <dd className="font-bold tabular-nums">{rsvps.reduce((sum, r) => sum + (isAt(r, event.eventId) ? guestsOf(r) : 0), 0)}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        <div className="mt-6 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by reply">
          {filters.map(([key, label, total]) => (
            <button
              key={key}
              type="button"
              aria-pressed={status === key}
              onClick={() => setStatus(key)}
              className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-semibold ${status === key ? 'border-[#8B1848] bg-[#8B1848] text-white' : 'border-neutral-300 bg-white text-neutral-800'}`}
            >
              {label} {total}
            </button>
          ))}
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input type="search" aria-label="Search guests" placeholder="Search by name or message" value={search} onChange={(e) => setSearch(e.target.value)} className="h-12 w-full min-w-0 rounded-xl border border-neutral-300 bg-white px-4 text-base outline-none placeholder:text-neutral-500 focus:border-[#8B1848]" />
          <select aria-label="Filter by event" value={eventId} onChange={(e) => setEventId(e.target.value)} className="h-12 w-full min-w-0 rounded-xl border border-neutral-300 bg-white px-3 text-base outline-none focus:border-[#8B1848]">
            <option value="all">All events</option>
            {events.map(event => <option key={event.eventId} value={event.eventId}>{event.eventName}</option>)}
          </select>
        </div>
        <div className="mt-3 flex gap-3">
          <button type="button" onClick={() => downloadCsv(code, rsvps, data.utcOffset)} disabled={!rsvps.length} className="min-h-[46px] flex-1 rounded-full bg-[#8B1848] px-4 text-sm font-bold text-white hover:bg-[#6F1239] disabled:opacity-50">Download list</button>
          <button type="button" onClick={onRefresh} disabled={refreshing} className="min-h-[46px] flex-1 rounded-full border border-neutral-300 bg-white px-4 text-sm font-bold hover:bg-neutral-50 disabled:opacity-60">{refreshing ? 'Refreshing…' : 'Refresh'}</button>
        </div>

        {shown.length === 0 ? (
          <p className="mt-10 text-center text-neutral-600">{rsvps.length ? 'No guests match your search.' : 'No replies yet. They will appear here as guests respond.'}</p>
        ) : (
          <ul className="mt-6 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white">
            {shown.map(r => (
              <li key={r.id} className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="min-w-0 break-words text-base font-bold" style={{ fontFamily: 'inherit' }}>{r.guestName}</h2>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${STATUS[statusOf(r)]?.chip || 'bg-neutral-100 text-neutral-800'}`}>{STATUS[statusOf(r)]?.label || r.attendanceStatus}</span>
                </div>
                {statusOf(r) === 'yes' && (
                  <p className="mt-1 text-sm text-neutral-700">{r.guestCount} {r.guestCount === 1 ? 'guest' : 'guests'}{eventsOf(r).length > 0 && `: ${eventsOf(r).join(', ')}`}</p>
                )}
                {r.message && <p className="mt-2 whitespace-pre-line break-words text-sm italic text-neutral-800">“{r.message}”</p>}
                <p className="mt-2 text-xs text-neutral-600">{formatDate(r, data.utcOffset)}</p>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}

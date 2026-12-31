// Everything behind an RSVP form except its looks. Same public endpoints as the classic
// templates, so replies land in the customer's RSVP dashboard. The server decides whether
// RSVP is active (paid add-on); `enabled` is false when it is not.
import { useEffect, useState } from 'react'
import { useInvite } from './InviteContext.js'
import { scheduleEvents } from '../core/document.js'
import { API_URL } from '../../config'

export function useRsvpForm({ allEvents = false } = {}) {
  const { doc, mode, inviteCode, groupSlug } = useInvite()
  const events = scheduleEvents(doc)
  const [enabled, setEnabled] = useState(mode !== 'live')
  const [name, setName] = useState('')
  const [attending, setAttending] = useState('yes')
  const [count, setCount] = useState(1)
  const [touched, setTouched] = useState(null) // null until the guest changes the events
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | done
  const [error, setError] = useState('')
  const [idempotencyKey] = useState(() => 'idemp_' + Math.random().toString(36).slice(2, 12) + '_' + Date.now())
  const picked = touched || (allEvents ? events.map((e) => e.name) : [])

  useEffect(() => {
    if (mode !== 'live' || !inviteCode) return
    let active = true
    const q = groupSlug ? `?group=${encodeURIComponent(groupSlug)}` : ''
    fetch(`${API_URL}/api/public/rsvp/config/${encodeURIComponent(inviteCode)}${q}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => active && setEnabled(Boolean(data) && data.enabled !== false))
      .catch(() => active && setEnabled(false))
    return () => {
      active = false
    }
  }, [mode, inviteCode, groupSlug])

  const submit = async (e) => {
    e.preventDefault()
    if (mode === 'edit' || status === 'sending') return
    if (!name.trim()) {
      setError('Please enter your name.')
      return
    }
    setError('')
    setStatus('sending')
    if (mode !== 'live' || !inviteCode) {
      setTimeout(() => setStatus('done'), 500)
      return
    }
    try {
      const res = await fetch(`${API_URL}/api/public/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weddingCode: inviteCode,
          invitationLink: groupSlug || null,
          guestName: name.trim().slice(0, 80),
          attendance: attending,
          guestCount: attending === 'no' ? 0 : count,
          message: message.trim().slice(0, 500) || null,
          idempotencyKey,
          events: attending === 'yes' ? picked.map((n) => ({ eventName: n, response: 'yes' })) : [],
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.message || 'Could not send your reply. Please try again.')
      }
      setStatus('done')
    } catch (err) {
      setError(err.message)
      setStatus('idle')
    }
  }

  const toggleEvent = (eventName) => setTouched(picked.includes(eventName) ? picked.filter((x) => x !== eventName) : [...picked, eventName])
  return { mode, enabled, events, name, setName, attending, setAttending, count, setCount, picked, toggleEvent, message, setMessage, status, error, submit }
}

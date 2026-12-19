// Step 3 of the V2 flow: publish & pay.
// Uses exactly the same backend endpoints as the existing Payment page
// (save invite -> create Razorpay order -> verify), so payments, coupons,
// the RSVP add-on, admin and account pages keep working unchanged.
//
// The whole V2 document is stored in invitationData.v2Document. The classic
// fields (names, date, venue, schedule) are filled too, so dashboards and
// link previews that read them keep showing the right details.

import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { API_URL } from '../../config'
import { uploadToR2 } from '../../utils/r2Upload'
import InvitequeLoader from '../../components/InvitequeLoader.jsx'
import { getPack } from '../templates/registry.js'
import { findSection, normalizeDocument, scheduleEvents } from '../core/document.js'
import { clearDraft, loadDraft, saveDraft } from '../core/draftStorage.js'
import { dataUrlToFile, formatDateLong, formatDateShort, formatTime, parseDate, MONTHS } from '../core/utils.js'
import { getTrack } from '../core/music.js'
import { SECTION_TYPES } from '../core/sectionRegistry.js'
import { draftKeyFor, StepBar } from '../editor/EditorPage.jsx'
import { DialogHost } from '../editor/Dialog.jsx'
import { showMessage } from '../editor/dialogs.js'

const RSVP_PRICE = 500

// Templates with `rsvpIncluded` have one flat price. The payment server prices every order as
// template + RSVP, so these always order both and show the sum as a single amount: a ₹2999
// template is stored as ₹2499 in the `templates` table. What is shown is what is charged.

/** Replace every local (data:) photo in the document with an uploaded URL. */
async function uploadLocalImages(doc, onProgress) {
  const found = new Set()
  const walk = (v) => {
    if (typeof v === 'string' && v.startsWith('data:image/')) found.add(v)
    else if (Array.isArray(v)) v.forEach(walk)
    else if (v && typeof v === 'object') Object.values(v).forEach(walk)
  }
  walk(doc)
  const map = new Map()
  let done = 0
  for (const dataUrl of found) {
    let url
    try {
      url = await uploadToR2(dataUrlToFile(dataUrl, `v2-photo-${done + 1}`))
    } catch {
      throw new Error('Your photos could not be uploaded, so no payment was taken. Please check your internet connection and try again.')
    }
    map.set(dataUrl, url)
    done += 1
    onProgress?.(done, found.size)
  }
  const replace = (v) => {
    if (typeof v === 'string') return map.get(v) || v
    if (Array.isArray(v)) return v.map(replace)
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, replace(x)]))
    return v
  }
  return replace(doc)
}

export function buildInviteRequest(doc, { id, code, templateId, wantsRsvp, rsvpPaid, couponCode }) {
  const hero = findSection(doc, 'hero')?.content || {}
  const venue = doc.sections.find((s) => s.type === 'venue' && !s.hidden)?.content || {}
  const d = parseDate(hero.date)
  const day = d ? String(d.getDate()) : ''
  const month = d ? MONTHS[d.getMonth()] : ''
  const year = d ? String(d.getFullYear()) : ''
  const time = formatTime(hero.time)
  const events = scheduleEvents(doc)
  const scheduleItems = events.map((e) => ({ title: e.name, time: formatTime(e.time), date: formatDateShort(e.date), venue: e.venue || '' }))
  const welcome = doc.sections.find((s) => s.type === 'welcome' && !s.hidden)?.content
  const photos = (doc.sections.find((s) => s.type === 'photos' && !s.hidden)?.content?.cards || []).map((c) => c.src).filter(Boolean)
  const visible = (type) => doc.sections.some((s) => s.type === type && !s.hidden)

  return {
    id,
    code,
    templateId,
    coupleNames: `${hero.name1 || ''} & ${hero.name2 || ''}`.trim(),
    coupleData: { groomName: hero.name1, brideName: hero.name2 },
    heroData: { groomName: hero.name1, brideName: hero.name2, weddingDate: day, weddingMonth: month, weddingYear: year, weddingTime: time },
    venueData: { mahalName: venue.name || '', venueAddress: venue.address || '', venueCity: hero.city || '', state: '', mapLink: venue.mapLink || '' },
    groomName: hero.name1,
    brideName: hero.name2,
    weddingDate: { day, month, year },
    weddingTime: time,
    mahalName: venue.name || '',
    venueAddress: venue.address || '',
    venueCity: hero.city || '',
    venueName: venue.address || '',
    state: '',
    mapLink: venue.mapLink || '',
    photos,
    eventSchedule: scheduleItems,
    scheduleData: { showSchedule: visible('schedule'), showGallery: visible('photos'), items: scheduleItems },
    storyData: { photos },
    invitationData: {
      engine: 'v2',
      v2Document: doc,
      showGallery: visible('photos'),
      showSchedule: visible('schedule'),
      showWelcome: visible('welcome'),
      showVenue: visible('venue'),
      showCountdown: visible('countdown'),
      welcomeMessage: welcome?.message || '',
      hasRsvp: Boolean(wantsRsvp),
      isRsvpPaid: Boolean(rsvpPaid),
    },
    isRsvpPaid: Boolean(rsvpPaid),
    wasRsvpPaid: Boolean(rsvpPaid),
    rsvpData: { enabled: Boolean(wantsRsvp && rsvpPaid), isPaid: Boolean(rsvpPaid), allowGuestCount: true, allowEventSelection: true, allowMessage: true, allowMaybe: false },
    couponCode: couponCode || null,
  }
}

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })

export default function V2Checkout({ templateId }) {
  const pack = getPack(templateId)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const code = params.get('code')
  const draftKey = draftKeyFor(templateId, code)
  const { user, loading: authLoading, saveInvitation } = useAuth()

  const [doc, setDoc] = useState(() => {
    const raw = pack ? loadDraft(draftKey) : null
    return raw ? normalizeDocument(raw, pack) : null
  })
  const [loadedInvite, setLoadedInvite] = useState(null)
  const [loadingInvite, setLoadingInvite] = useState(Boolean(code))
  const [price, setPrice] = useState(pack?.price || 2499)
  const [couponCode, setCouponCode] = useState('')
  const [coupon, setCoupon] = useState(null)
  const [couponMsg, setCouponMsg] = useState({ type: '', text: '' })
  const [checkingCoupon, setCheckingCoupon] = useState(false)
  const [busy, setBusy] = useState('')
  // Set once the draft is stored, so paying again after closing the payment window reuses it
  // instead of creating a second invitation.
  const savedRef = useRef(null)

  useEffect(() => {
    if (!authLoading && !user) navigate('/login')
  }, [authLoading, user, navigate])

  useEffect(() => {
    if (!doc && pack) navigate(`/builder/${templateId}${code ? `?code=${encodeURIComponent(code)}` : ''}`, { replace: true })
  }, [doc, pack, templateId, code, navigate])

  useEffect(() => {
    if (!code || !user?.token) return
    fetch(`${API_URL}/api/invites/${encodeURIComponent(code)}`, { headers: { Authorization: `Bearer ${user.token}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => data && setLoadedInvite(data))
      .catch(() => {})
      .finally(() => setLoadingInvite(false))
  }, [code, user?.token])

  useEffect(() => {
    fetch(`${API_URL}/api/templates/${encodeURIComponent(templateId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const p = data && (data.priceInRupees || data.priceInPaise / 100)
        if (p > 0) setPrice(pack?.rsvpIncluded ? p + RSVP_PRICE : p)
      })
      .catch(() => {})
  }, [templateId, pack?.rsvpIncluded])

  const summary = useMemo(() => {
    if (!doc) return null
    const hero = findSection(doc, 'hero')?.content || {}
    const venue = doc.sections.find((s) => s.type === 'venue' && !s.hidden)?.content || {}
    return {
      couple: `${hero.name1 || ''} & ${hero.name2 || ''}`,
      date: formatDateLong(hero.date),
      time: formatTime(hero.time),
      venue: venue.name,
      sections: doc.sections.filter((s) => !s.hidden && s.type !== 'opener' && s.type !== 'hero').map((s) => SECTION_TYPES[s.type]?.label),
      music: doc.music?.enabled === false ? 'Off' : getTrack(doc.music?.trackId)?.title,
    }
  }, [doc])

  if (!pack) return <div className="p-10 text-center">Template not found.</div>
  if (authLoading || loadingInvite || !doc || !user) return <InvitequeLoader fullScreen size="md" />

  const rsvpSection = doc.sections.find((s) => s.type === 'rsvp')
  const wantsRsvp = Boolean(pack.rsvpIncluded || (rsvpSection && !rsvpSection.hidden))
  const isTemplatePaid = Boolean(loadedInvite && (String(loadedInvite.status).toUpperCase() === 'PAID' || Number(loadedInvite.amountPaid) > 0))
  const wasRsvpPaid = Boolean(isTemplatePaid && loadedInvite?.hasRsvp === true)
  const isRsvpUpgrade = isTemplatePaid && wantsRsvp && !wasRsvpPaid
  const isAlreadyFullyPaid = isTemplatePaid && (!wantsRsvp || wasRsvpPaid)
  const templateCharge = isTemplatePaid ? 0 : price
  const rsvpCharge = wantsRsvp && !wasRsvpPaid && !(pack.rsvpIncluded && !isTemplatePaid) ? RSVP_PRICE : 0
  const base = templateCharge + rsvpCharge
  const discount = coupon ? Number(((base * coupon.discountPercentage) / 100).toFixed(2)) : 0
  const finalPrice = Number((base - discount).toFixed(2))
  const willHaveRsvpPaid = Boolean(wasRsvpPaid || (wantsRsvp && (isRsvpUpgrade || !isTemplatePaid)))

  const toggleRsvp = () => {
    if (!rsvpSection) return
    const next = { ...doc, sections: doc.sections.map((s) => (s.id === rsvpSection.id ? { ...s, hidden: !s.hidden } : s)) }
    setDoc(next)
    saveDraft(draftKey, next)
  }

  const applyCoupon = async () => {
    if (!couponCode.trim()) return
    setCheckingCoupon(true)
    setCouponMsg({ type: '', text: '' })
    try {
      const res = await fetch(`${API_URL}/api/coupons/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ code: couponCode.trim() }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      if (data.isValid || data.valid) {
        setCoupon({ code: data.code, discountPercentage: data.discountPercentage })
        setCouponMsg({ type: 'ok', text: data.message || 'Coupon applied!' })
      } else {
        setCoupon(null)
        setCouponMsg({ type: 'err', text: data.message || 'Invalid coupon code.' })
      }
    } catch {
      setCouponMsg({ type: 'err', text: 'Could not check the coupon. Please try again.' })
    } finally {
      setCheckingCoupon(false)
    }
  }

  const pay = async () => {
    setBusy('Uploading photos…')
    try {
      const finalDoc = await uploadLocalImages(doc, (n, total) => setBusy(`Uploading photos ${n}/${total}…`))
      saveDraft(draftKey, finalDoc)
      setDoc(finalDoc)
      setBusy('Saving your invitation…')

      const request = buildInviteRequest(finalDoc, {
        id: loadedInvite?.id || savedRef.current?.id,
        code: code || savedRef.current?.code,
        templateId,
        wantsRsvp,
        rsvpPaid: willHaveRsvpPaid,
        couponCode: coupon?.code,
      })
      const saved = await saveInvitation(request)
      // Never take money unless the server really stored the design.
      if (!saved?.code || !saved?.invitationData?.v2Document?.sections?.length) {
        throw new Error('Your design could not be saved, so no payment was taken. Please try again.')
      }
      savedRef.current = { id: saved.id, code: saved.code }
      request.id = saved.id
      request.code = saved.code
      const inviteUrl = `${window.location.origin}/templates/${templateId}/${saved.code}`
      const hero = findSection(finalDoc, 'hero')?.content || {}
      const d = parseDate(hero.date)
      const confirmation = (amount, isUpdate) => {
        clearDraft(draftKey)
        navigate('/payment-confirmation', {
          state: {
            orderId: saved.id,
            inviteUrl,
            template: { id: templateId, name: pack.name, price },
            amount,
            code: saved.code,
            isUpdate,
            draftData: {
              groomName: hero.name1,
              brideName: hero.name2,
              weddingDate: d ? String(d.getDate()) : '',
              weddingMonth: d ? MONTHS[d.getMonth()] : '',
              weddingYear: d ? String(d.getFullYear()) : '',
              weddingTime: formatTime(hero.time),
              mahalName: request.mahalName,
              hasRsvp: wantsRsvp,
            },
          },
        })
      }

      if (isAlreadyFullyPaid) return confirmation(0, true)

      const verify = async (extra = {}) => {
        const res = await fetch(`${API_URL}/api/payments/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
          body: JSON.stringify({ inviteCode: saved.code, wantsRsvp, couponCode: coupon?.code || null, inviteRequest: { ...request, code: saved.code }, ...extra }),
        })
        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          throw new Error(err.message || 'Payment verification failed.')
        }
      }

      if (finalPrice <= 0) {
        await verify()
        return confirmation(0, isTemplatePaid)
      }

      setBusy('Opening payment…')
      const orderRes = await fetch(`${API_URL}/api/payments/order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ code: saved.code, discountPercentage: coupon?.discountPercentage ?? null, amount: finalPrice, wantsRsvp, couponCode: coupon?.code || null }),
      })
      if (!orderRes.ok) throw new Error('Failed to create payment order.')
      const order = await orderRes.json()

      if (!order.enabled || order.free) {
        await verify()
        return confirmation(order.free ? 0 : finalPrice, isTemplatePaid)
      }

      if (!(await loadRazorpay())) throw new Error('Failed to load the payment gateway. Please try again.')
      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'InviteQue',
        description: `${pack.name} invitation`,
        image: '/assets/logo/inviteq-logo.webp',
        order_id: order.orderId,
        prefill: { contact: user.phoneNumber || '', email: user.email || '' },
        theme: { color: '#0f172a' },
        handler: async (response) => {
          try {
            setBusy('Confirming payment…')
            await verify({ razorpayOrderId: response.razorpay_order_id, razorpayPaymentId: response.razorpay_payment_id, razorpaySignature: response.razorpay_signature })
            confirmation(finalPrice, isTemplatePaid)
          } catch (err) {
            showMessage(err.message || 'Payment verification failed. Please contact support.', { title: 'Payment not confirmed' })
            setBusy('')
          }
        },
        modal: { ondismiss: () => setBusy('') },
      })
      rzp.on('payment.failed', (resp) => {
        // Razorpay shows the reason and a retry option in its own window.
        console.warn('Payment attempt failed:', resp?.error?.description)
      })
      rzp.open()
    } catch (err) {
      console.error('V2 checkout error:', err)
      showMessage(err.message || 'Something went wrong. Please try again.', { title: 'Could not continue' })
      setBusy('')
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 font-saas text-slate-900">
      <DialogHost />
      <header className="flex h-14 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 sm:px-5">
        <Link to="/" className="flex items-center gap-2">
          <img src="/assets/logo/inviteq-logo.webp" alt="Inviteque" className="h-7 w-auto" />
        </Link>
        <StepBar step={3} />
        <button type="button" onClick={() => navigate(`/builder/${templateId}?step=preview${code ? `&code=${encodeURIComponent(code)}` : ''}`)} className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold hover:bg-slate-50">
          ← Back
        </button>
      </header>

      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-8">
        <h1 className="text-center text-2xl font-bold sm:text-3xl">{isAlreadyFullyPaid ? 'Update your invitation' : 'Publish your invitation'}</h1>
        <p className="mt-1 text-center text-sm text-slate-500">{isAlreadyFullyPaid ? 'Your live link will show the new design right away.' : 'Review and pay to get your shareable link.'}</p>

        <section className="mt-6 overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-slate-200">
          <div className="bg-gradient-to-br from-slate-900 to-slate-700 px-6 py-6 text-white">
            <div className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-60">{pack.name}</div>
            <div className="mt-1 text-2xl font-semibold" style={{ fontFamily: "'Great Vibes', cursive" }}>
              {summary.couple}
            </div>
            <div className="mt-1 text-sm opacity-80">
              {[summary.date, summary.time].filter(Boolean).join(' · ')}
              {summary.venue ? ` · ${summary.venue}` : ''}
            </div>
          </div>
          <div className="space-y-5 p-6">
            <div>
              <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">Sections</div>
              <div className="flex flex-wrap gap-1.5">
                {['Tap to Open', 'Hero', ...summary.sections].map((s, i) => (
                  <span key={`${s}-${i}`} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    {s}
                  </span>
                ))}
              </div>
              <div className="mt-2 text-xs text-slate-500">Music: {summary.music}</div>
            </div>

            {rsvpSection && !pack.rsvpIncluded ? (
              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 p-4">
                <span>
                  <span className="block text-sm font-semibold">RSVP & guest list {wasRsvpPaid ? '(active)' : `+₹${RSVP_PRICE}`}</span>
                  <span className="block text-xs text-slate-500">Guests confirm attendance; replies appear in your account.</span>
                </span>
                <input type="checkbox" className="h-5 w-5 accent-slate-900" checked={wantsRsvp} disabled={wasRsvpPaid} onChange={toggleRsvp} />
              </label>
            ) : null}

            {!isAlreadyFullyPaid && (
              <div>
                <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">Have a coupon?</div>
                <div className="flex gap-2">
                  <input value={couponCode} onChange={(e) => setCouponCode(e.target.value)} disabled={Boolean(coupon) || checkingCoupon} placeholder="Coupon code" className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-slate-900 disabled:bg-slate-50" />
                  {coupon ? (
                    <button type="button" onClick={() => { setCoupon(null); setCouponCode(''); setCouponMsg({ type: '', text: '' }) }} className="rounded-xl bg-red-50 px-4 text-sm font-bold text-red-600">
                      Remove
                    </button>
                  ) : (
                    <button type="button" onClick={applyCoupon} disabled={checkingCoupon || !couponCode.trim()} className="rounded-xl bg-slate-900 px-5 text-sm font-bold text-white disabled:opacity-40">
                      {checkingCoupon ? '…' : 'Apply'}
                    </button>
                  )}
                </div>
                {couponMsg.text ? <p className={['mt-1.5 text-xs font-semibold', couponMsg.type === 'ok' ? 'text-emerald-600' : 'text-red-600'].join(' ')}>{couponMsg.text}</p> : null}
              </div>
            )}

            <div className="space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
              <div className="flex justify-between">
                <span>Template design</span>
                <span className="font-semibold text-slate-900">{isTemplatePaid ? 'Already paid ✓' : `₹${price}`}</span>
              </div>
              {rsvpCharge > 0 && (
                <div className="flex justify-between">
                  <span>RSVP add-on</span>
                  <span className="font-semibold text-slate-900">+₹{RSVP_PRICE}</span>
                </div>
              )}
              {coupon && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount ({coupon.discountPercentage}%)</span>
                  <span>−₹{discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex items-end justify-between border-t border-dashed border-slate-200 pt-3">
                <span className="font-bold text-slate-900">Total</span>
                <span className="text-2xl font-bold text-slate-900">₹{finalPrice.toFixed(2)}</span>
              </div>
              <p className="text-center text-[10px] font-bold uppercase tracking-widest text-slate-400">Inclusive of all taxes</p>
            </div>
          </div>
        </section>

        <button type="button" onClick={pay} disabled={Boolean(busy)} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 py-4 text-sm font-semibold text-white shadow-lg transition hover:bg-slate-800 disabled:opacity-60">
          {busy ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              {busy}
            </>
          ) : isAlreadyFullyPaid ? (
            'Update invitation'
          ) : (
            `Pay ₹${finalPrice.toFixed(0)} · Publish`
          )}
        </button>
      </main>
    </div>
  )
}

// /payment-status/:code — the one page that runs a payment, for classic and V2 templates.
// It opens Razorpay, shows the time left, and keeps asking our server whether the money arrived.
// The answer comes from the server, so it stays right when the customer pays in a UPI app and the
// phone reloads this page, or when the Razorpay window comes back blank.

import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { getWhatsAppLink } from '../config'
import { clearDraft } from '../v2/core/draftStorage.js'
import { createOrder, fetchPaymentStatus, loadRazorpay, verifyPayment } from './paymentApi.js'
import { clearPending, loadPending, savePending } from './pendingPayment.js'
import { formatClock, paymentView } from './paymentView.js'

const LOGO = '/assets/logo/inviteq-logo.webp'
const POLL_MS = 4000
const SLOW_POLL_MS = 15000
const WINDOW_SECONDS = 15 * 60

const COPY = {
  login: { tone: 'wait', title: 'Log in to see your payment', text: 'Your payment is linked to your Inviteque account. Log in with the same account to see its status.' },
  checking: { tone: 'wait', title: 'Checking your payment…', text: 'This takes a few seconds. Please keep this page open.' },
  opening: { tone: 'wait', title: 'Opening secure payment…', text: 'The Razorpay window will open in a moment.' },
  window: { tone: 'wait', title: 'Complete your payment', text: 'Finish the payment in the Razorpay window or your UPI app. Then come back here: this page updates by itself.' },
  processing: { tone: 'wait', title: 'Waiting for your payment', text: 'Approve the request in your UPI or bank app, then come back here. This page updates by itself. If you have already approved it, please do not pay again.' },
  confirming: { tone: 'wait', title: 'Payment received. Confirming…', text: 'We are activating your invitation. Please keep this page open.' },
  'confirming-long': { tone: 'wait', title: 'Still confirming your payment', text: 'This is taking longer than usual. Please do not pay again. Your invitation will show as paid in your account as soon as it is confirmed.' },
  paid: { tone: 'good', title: 'Payment successful', text: 'Taking you to your invitation…' },
  unpaid: { tone: 'warn', title: 'Payment not completed', text: 'We have not received a payment yet. Your invitation is saved, so you can continue from here.' },
  failed: { tone: 'bad', title: 'Payment failed', text: 'Your invitation is saved, so you can try again. If money left your account, your bank normally returns it for a failed payment.' },
  expired: { tone: 'warn', title: 'Time is up', text: 'We have not received a payment. If money has left your account, please do not pay again: we keep checking, and your invitation will show as paid in your account.' },
  offline: { tone: 'wait', title: 'Trying to reach the payment service', text: 'We cannot confirm your payment right now. If you have paid, please do not pay again. We are still checking.' },
  error: { tone: 'bad', title: 'Could not open the payment', text: '' },
  none: { tone: 'warn', title: 'No payment started', text: 'There is no payment in progress for this invitation.' },
}
const TONES = { wait: 'bg-iqText', good: 'bg-emerald-600', warn: 'bg-amber-500', bad: 'bg-red-600' }
const CAN_PAY = ['unpaid', 'failed', 'expired', 'error']
const TIMED = ['opening', 'window', 'processing', 'unpaid', 'failed', 'checking', 'offline']

function StatusIcon({ tone }) {
  return (
    <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full text-white ${TONES[tone]}`} aria-hidden="true">
      {tone === 'wait' ? (
        <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-white/35 border-t-white" />
      ) : (
        <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {tone === 'good' ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : tone === 'bad' ? <path d="M7 7l10 10M17 7L7 17" /> : <path d="M12 6.5v6.5M12 17.2v.1" />}
        </svg>
      )}
    </div>
  )
}

export default function PaymentStatus() {
  const { code } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, loading } = useAuth()
  const token = user?.token

  const [pending, setPending] = useState(() => loadPending(code))
  const [server, setServer] = useState(null)
  const [offline, setOffline] = useState(false)
  const [error, setError] = useState('')
  const [opening, setOpening] = useState(false)
  const [windowOpen, setWindowOpen] = useState(false)
  const [confirming, setConfirming] = useState(null) // { since, paymentId }
  const [now, setNow] = useState(() => Date.now())
  const razorpay = useRef(null)
  const finished = useRef(false)
  const alive = useRef(true)

  const closeWindow = useCallback(() => {
    const open = razorpay.current
    razorpay.current = null
    setWindowOpen(false)
    try {
      open?.close()
    } catch {
      // already closed
    }
  }, [])

  const finish = useCallback(
    (status) => {
      if (finished.current) return
      finished.current = true
      closeWindow()
      const saved = loadPending(code)
      if (saved?.draftKey) clearDraft(saved.draftKey)
      clearPending(code)
      const templateId = status?.templateId || saved?.confirmation?.template?.id
      navigate('/payment-confirmation', {
        replace: true,
        state: saved?.confirmation || {
          orderId: code,
          code,
          inviteUrl: `${window.location.origin}/templates/${templateId}/${code}`,
          template: { id: templateId, name: (templateId || 'Invitation').replace(/-/g, ' ') },
          amount: status?.amount || 0,
          draftData: { templateId },
        },
      })
    },
    [closeWindow, code, navigate],
  )

  const check = useCallback(async () => {
    if (!token || finished.current) return
    try {
      const status = await fetchPaymentStatus(token, code, loadPending(code)?.order?.orderId)
      if (!alive.current) return
      setOffline(false)
      setServer(status)
      if (status.state === 'PAID') finish(status)
    } catch (err) {
      if (!alive.current) return
      if (err.status === 403 || err.status === 404) {
        clearPending(code)
        setServer({ state: 'NONE' })
      } else {
        setOffline(true)
      }
    }
  }, [code, finish, token])

  const openWindow = useCallback(
    async (current) => {
      setError('')
      setOpening(true)
      try {
        if (!(await loadRazorpay())) throw new Error('The payment window could not load. Please check your internet connection and try again.')
        if (!alive.current || finished.current) return
        const { order } = current
        const rzp = new window.Razorpay({
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          order_id: order.orderId,
          name: 'Inviteque',
          description: current.description,
          image: LOGO,
          prefill: { contact: user?.phoneNumber || '', email: user?.email || '' },
          theme: { color: '#0f172a' },
          timeout: Math.max(60, Math.round((current.expiresAt - Date.now()) / 1000)),
          handler: async (response) => {
            razorpay.current = null
            setWindowOpen(false)
            setConfirming({ since: Date.now(), paymentId: response.razorpay_payment_id })
            try {
              await verifyPayment(token, {
                inviteCode: code,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              })
              finish()
            } catch (err) {
              // The status check asks Razorpay itself, so it still completes the purchase.
              console.error('Payment verification will be retried:', err)
              check()
            }
          },
          modal: {
            confirm_close: true,
            ondismiss: () => {
              razorpay.current = null
              setWindowOpen(false)
              check()
            },
          },
        })
        razorpay.current = rzp
        rzp.open()
        setWindowOpen(true)
      } catch (err) {
        if (alive.current) setError(err.message)
      } finally {
        if (alive.current) setOpening(false)
      }
    },
    [check, code, finish, token, user],
  )

  // Asks the server for the order again: it first looks for a payment that already arrived, and reuses the
  // same order, so trying again can never charge twice.
  const tryAgain = async () => {
    setError('')
    setOpening(true)
    try {
      const order = await createOrder(token, pending.orderRequest)
      if (order.alreadyPaid) return finish()
      const next = { ...pending, order, expiresAt: Date.now() + (order.expiresInSeconds || WINDOW_SECONDS) * 1000 }
      savePending(next)
      setPending(next)
      setServer(null)
      await openWindow(next)
    } catch (err) {
      setError(err.message)
      setOpening(false)
    }
  }

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      const open = razorpay.current
      razorpay.current = null
      open?.close?.()
    }
  }, [])

  // Coming from the checkout opens Razorpay once; a reload of this page only checks the status.
  useEffect(() => {
    if (!location.state?.open || !token) return
    const timer = setTimeout(() => {
      navigate(location.pathname, { replace: true, state: { ...location.state, open: false } })
      if (pending) openWindow(pending)
    }, 0)
    return () => clearTimeout(timer)
  }, [location, navigate, openWindow, pending, token])

  const secondsLeft = Math.max(0, Math.round(((pending?.expiresAt || now + (server?.secondsLeft || 0) * 1000) - now) / 1000))
  const slow = secondsLeft === 0 && !confirming

  useEffect(() => {
    if (!token) return
    // Checks run one after another, never on top of each other.
    let timer
    let stopped = false
    const loop = async () => {
      if (!document.hidden) await check()
      if (!stopped && !finished.current) timer = setTimeout(loop, slow ? SLOW_POLL_MS : POLL_MS)
    }
    loop()
    const onReturn = () => {
      setNow(Date.now())
      if (!document.hidden) check()
    }
    document.addEventListener('visibilitychange', onReturn)
    window.addEventListener('pageshow', onReturn)
    window.addEventListener('online', onReturn)
    return () => {
      stopped = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onReturn)
      window.removeEventListener('pageshow', onReturn)
      window.removeEventListener('online', onReturn)
    }
  }, [check, slow, token])

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const view = loading
    ? 'checking'
    : paymentView({
        signedIn: Boolean(token),
        server,
        offline,
        windowOpen,
        opening,
        error,
        secondsLeft,
        confirming: Boolean(confirming),
        confirmingLong: Boolean(confirming) && now - confirming.since > 45000,
      })
  const copy = COPY[view]
  const amount = pending?.order?.amount ? pending.order.amount / 100 : server?.amount
  const couple = [pending?.confirmation?.draftData?.groomName, pending?.confirmation?.draftData?.brideName].filter(Boolean).join(' & ')
  const showTimer = TIMED.includes(view) && secondsLeft > 0
  const canPay = CAN_PAY.includes(view) && pending?.orderRequest
  const needsHelp = ['confirming-long', 'expired', 'failed', 'offline'].includes(view)
  const button = 'flex w-full items-center justify-center rounded-full py-3.5 text-sm font-bold transition'

  return (
    <div className="flex min-h-screen flex-col bg-iqBg font-saas text-iqText">
      <header className="border-b border-iqBorder bg-white/70 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl items-center gap-2 px-6 py-4">
          <img src={LOGO} alt="Inviteque" className="h-8 w-auto" />
          <span className="text-sm font-bold">Payment</span>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-md overflow-hidden rounded-[2rem] border border-iqBorder bg-white shadow-luxury" data-payment-view={view}>
          <div className="px-6 pb-7 pt-9 text-center sm:px-8" role="status" aria-live="polite">
            <StatusIcon tone={copy.tone} />
            <h1 className="mt-5 text-2xl font-bold">{copy.title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-iqText/65">{view === 'error' ? error : copy.text}</p>
            {view === 'failed' && server?.failure ? <p className="mt-3 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">{server.failure}</p> : null}
          </div>

          {showTimer ? (
            <div className="mx-6 mb-6 rounded-2xl bg-iqBg px-5 py-4 sm:mx-8" role="timer" aria-label="Time left to pay">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-iqText/65">Time left to pay</span>
                <span className={`text-2xl font-bold tabular-nums ${secondsLeft <= 60 ? 'text-red-600' : ''}`}>{formatClock(secondsLeft)}</span>
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-iqText/10">
                <div className={`h-full rounded-full ${secondsLeft <= 60 ? 'bg-red-600' : 'bg-iqText'}`} style={{ width: `${Math.min(100, (secondsLeft / WINDOW_SECONDS) * 100)}%` }} />
              </div>
            </div>
          ) : null}

          {amount && view !== 'none' ? (
            <dl className="mx-6 space-y-2 border-t border-dashed border-iqBorder py-5 text-sm sm:mx-8">
              {couple ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-iqText/55">Invitation</dt>
                  <dd className="text-right font-semibold">{couple}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-4">
                <dt className="text-iqText/55">Amount</dt>
                <dd className="font-semibold">₹{Number(amount).toLocaleString('en-IN')}</dd>
              </div>
              {confirming?.paymentId ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-iqText/55">Payment ID</dt>
                  <dd className="break-all text-right font-semibold">{confirming.paymentId}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}

          <div className="space-y-2.5 px-6 pb-8 sm:px-8">
            {canPay ? (
              <button type="button" onClick={tryAgain} className={`${button} bg-black text-white hover:opacity-90`}>
                {view === 'unpaid' ? 'Continue payment' : 'Try again'}
              </button>
            ) : null}
            {canPay && location.state?.fromCheckout ? (
              <button type="button" onClick={() => navigate(-1)} className={`${button} border border-iqBorder hover:bg-iqBg`}>
                Back to order
              </button>
            ) : null}
            {view === 'login' ? (
              <Link to="/login" className={`${button} bg-black text-white hover:opacity-90`}>
                Log in
              </Link>
            ) : null}
            {['none', 'expired', 'confirming-long', 'offline'].includes(view) ? (
              <Link to="/account" className={`${button} border border-iqBorder hover:bg-iqBg`}>
                Go to my account
              </Link>
            ) : null}
            {needsHelp ? (
              <a
                href={getWhatsAppLink(`Hello Inviteque, I need help with a payment. Invitation code: ${code}${confirming?.paymentId ? `, payment ID: ${confirming.paymentId}` : ''}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="block pt-1.5 text-center text-sm font-semibold text-iqText/65 underline underline-offset-4 hover:text-iqText"
              >
                Get help on WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { clearPending, loadPending } from './pendingPayment.js'
import { fetchPaymentStatus } from './paymentApi.js'

/** For a customer who paid in another app and came back to the home or account page instead. */
export default function PendingPaymentBanner() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const token = user?.token
  const [found, setFound] = useState(null)
  const show = pathname === '/' || pathname === '/account'

  useEffect(() => {
    const pending = show && token ? loadPending() : null
    if (!pending) return undefined
    let current = true
    fetchPaymentStatus(token, pending.code, pending.order?.orderId)
      .then((status) => current && status.state !== 'NONE' && setFound({ code: pending.code, paid: status.state === 'PAID' }))
      .catch((err) => (err.status === 403 || err.status === 404) && clearPending())
    return () => {
      current = false
    }
  }, [show, token])

  if (!show || !found) return null
  return (
    <div role="status" className="fixed inset-x-4 bottom-4 z-[60] mx-auto flex max-w-lg items-center gap-3 rounded-2xl bg-iqText px-4 py-3 font-saas text-white shadow-2xl">
      <p className="flex-1 text-sm font-medium">{found.paid ? 'Your payment was successful.' : 'You have a payment that is not completed.'}</p>
      <Link to={`/payment-status/${found.code}`} className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-bold text-iqText">
        {found.paid ? 'View invitation' : 'See status'}
      </Link>
      <button
        type="button"
        aria-label="Close"
        onClick={() => {
          clearPending()
          setFound(null)
        }}
        className="shrink-0 px-1 text-lg leading-none text-white/70 hover:text-white"
      >
        ×
      </button>
    </div>
  )
}

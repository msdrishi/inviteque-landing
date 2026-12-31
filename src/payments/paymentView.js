// Decides which message the payment page shows. Rule: never say "not paid" unless Razorpay was really asked.

export function paymentView({ signedIn, server, offline, windowOpen, confirming, confirmingLong, opening, error, secondsLeft }) {
  if (!signedIn) return 'login'
  if (server?.state === 'PAID') return 'paid'
  if (confirming) return confirmingLong ? 'confirming-long' : 'confirming'
  if (opening) return 'opening'
  if (windowOpen) return 'window'
  if (error) return 'error'
  if (offline || server?.checked === false) return 'offline'
  if (!server) return 'checking'
  if (server.state === 'NONE') return 'none'
  if (server.processing) return 'processing'
  if (server.failure) return 'failed'
  return secondsLeft > 0 ? 'unpaid' : 'expired'
}

export const formatClock = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

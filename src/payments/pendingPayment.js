// Remembers the payment a customer has started, so it can be picked up again when the phone
// reloads the page while GPay / PhonePe is open.

const KEY = 'iq_pending_payment'
const KEEP_MS = 3 * 24 * 60 * 60 * 1000

export function savePending(pending) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...pending, savedAt: Date.now() }))
  } catch {
    // Storage full or blocked: the server still records the payment on its own.
  }
}

export function loadPending(code) {
  try {
    const pending = JSON.parse(localStorage.getItem(KEY))
    if (!pending?.code || Date.now() - pending.savedAt > KEEP_MS) return null
    return !code || pending.code === code ? pending : null
  } catch {
    return null
  }
}

export function clearPending(code) {
  if (loadPending(code)) localStorage.removeItem(KEY)
}

/** Only what the confirmation page shows; photos and long texts would not fit in storage. */
export function confirmationDetails({ orderId, inviteUrl, template, amount, code, isUpdate, draftData = {} }) {
  const { templateId, groomName, brideName, weddingDate, weddingMonth, weddingYear, weddingTime, mahalName, venueAddress, venueCity, hasRsvp } = draftData
  return {
    orderId,
    inviteUrl,
    template: { id: template?.id, name: template?.name, price: template?.price },
    amount,
    code,
    isUpdate,
    draftData: { templateId, groomName, brideName, weddingDate, weddingMonth, weddingYear, weddingTime, mahalName, venueAddress, venueCity, hasRsvp },
  }
}

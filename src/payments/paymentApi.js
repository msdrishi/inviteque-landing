import { API_URL } from '../config'

async function call(path, token, body) {
  const res = await fetch(`${API_URL}/api/payments/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.message || 'Something went wrong. Please try again.'), { status: res.status })
  return data
}

export const createOrder = (token, request) => call('order', token, request)
export const verifyPayment = (token, request) => call('verify', token, request)
export const fetchPaymentStatus = (token, code, orderId) =>
  call(`status?code=${encodeURIComponent(code)}${orderId ? `&orderId=${encodeURIComponent(orderId)}` : ''}`, token)

export const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => {
      script.remove()
      resolve(false)
    }
    document.body.appendChild(script)
  })

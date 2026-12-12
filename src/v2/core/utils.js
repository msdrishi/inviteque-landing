// Small helpers shared by the V2 template engine.

export const uid = (prefix = 'id') => `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`

export const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)))

export const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

/** Read a dotted path such as "items.2.name". */
export function getPath(obj, path) {
  if (!path) return obj
  return String(path)
    .split('.')
    .reduce((o, k) => (o == null ? undefined : o[k]), obj)
}

/** Immutable write of a dotted path. Arrays stay arrays. */
export function setPath(obj, path, value) {
  const keys = String(path).split('.')
  const write = (node, i) => {
    const key = keys[i]
    const isIndex = /^\d+$/.test(key)
    const base = node == null ? (isIndex ? [] : {}) : node
    const copy = Array.isArray(base) ? [...base] : { ...base }
    copy[isIndex && Array.isArray(copy) ? Number(key) : key] =
      i === keys.length - 1 ? value : write(base[isIndex && Array.isArray(base) ? Number(key) : key], i + 1)
    return copy
  }
  return write(obj, 0)
}

/** Only http(s) links are allowed anywhere a customer can type a URL. */
export function safeUrl(input) {
  if (!input || typeof input !== 'string') return null
  try {
    const url = new URL(input.trim())
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

/** Images may be http(s) URLs (uploaded) or local data URLs (draft, before payment). */
export function safeImage(input) {
  if (!input || typeof input !== 'string') return null
  if (/^data:image\/(png|jpe?g|webp|gif|avif);base64,/i.test(input)) return input
  return safeUrl(input)
}

/** "2026-12-12" -> local Date (no timezone shift). */
export function parseDate(value) {
  if (!value || typeof value !== 'string') return null
  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return null
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return Number.isNaN(d.getTime()) ? null : d
}

/** Combine "2026-12-12" + "18:30" into a Date. */
export function parseDateTime(date, time) {
  const d = parseDate(date)
  if (!d) return null
  const t = typeof time === 'string' ? time.match(/^(\d{1,2}):(\d{2})/) : null
  if (t) d.setHours(Number(t[1]), Number(t[2]), 0, 0)
  return d
}

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}

export function formatDateLong(value) {
  const d = parseDate(value)
  if (!d) return ''
  return `${WEEKDAYS[d.getDay()]}, ${ordinal(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export function formatDateShort(value) {
  const d = parseDate(value)
  if (!d) return ''
  return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`
}

/** "18:30" -> "6:30 PM" */
export function formatTime(value) {
  if (!value || typeof value !== 'string') return ''
  const m = value.match(/^(\d{1,2}):(\d{2})/)
  if (!m) return value
  let h = Number(m[1])
  const ampm = h >= 12 ? 'PM' : 'AM'
  h = h % 12 || 12
  return `${h}:${m[2]} ${ampm}`
}

/** Hex colour + alpha -> rgba() */
export function alpha(hex, a) {
  const h = String(hex || '#000000').replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = parseInt(full, 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
}

export function dataUrlToFile(dataUrl, name = 'photo') {
  const [head, body] = dataUrl.split(',')
  const mime = head.match(/data:(.*?);/)?.[1] || 'image/webp'
  const bin = atob(body)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  const ext = mime.split('/')[1] || 'webp'
  return new File([bytes], `${name}.${ext}`, { type: mime })
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

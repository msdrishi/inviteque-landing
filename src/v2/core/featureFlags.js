// Rollout switches from the server. If they can't be read, everyone gets today's behaviour:
// classic templates stay classic, and V2-only templates stay on sale.
import { API_URL } from '../../config'
import { normalizeTemplateId, v2Entry } from '../manifest.js'

export const GLOBAL_FLAG = 'v2.enabled'
export const templateFlag = (id) => `v2.template.${normalizeTemplateId(id)}`

const TIMEOUT_MS = 4000
let pending = null

// AbortSignal.timeout() is missing on iOS 15.
function fetchWithTimeout(url) {
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS)
  return fetch(url, { signal: abort.signal }).finally(() => clearTimeout(timer))
}

/** Asked once per page load. Resolves to {} on any problem, and then tries again next time. */
export function loadFlags() {
  pending ??= fetchWithTimeout(`${API_URL}/api/public/feature-flags`)
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
    .then((data) => (data?.flags && typeof data.flags === 'object' ? data.flags : {}))
    .catch((err) => {
      console.warn('Feature flags unavailable, using the classic version:', err)
      pending = null
      return {}
    })
  return pending
}

export const resetFlags = () => {
  pending = null
}

/** Whether new customers get the V2 version of a template that also has a classic one. */
export function isV2Live(templateId, flags) {
  const entry = v2Entry(templateId)
  return Boolean(entry && !entry.v2Only && flags?.[GLOBAL_FLAG] === true && flags?.[templateFlag(templateId)] === true)
}

/** V2-only templates are on sale unless switched off. */
export const isOnSale = (templateId, flags) => flags?.[templateFlag(templateId)] !== false

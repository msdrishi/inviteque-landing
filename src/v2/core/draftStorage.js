// Drafts are kept in the browser until checkout, then saved to the backend.
// Separate keys from the old builder (inviteque_draft_*) so nothing collides.

const memory = new Map()

const key = (templateId) => `inviteque_v2_draft_${templateId}`

export function loadDraft(templateId) {
  if (memory.has(templateId)) return memory.get(templateId)
  try {
    const raw = localStorage.getItem(key(templateId))
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/** Returns false when the browser storage is full (usually too many large photos). */
export function saveDraft(templateId, doc) {
  memory.set(templateId, doc)
  try {
    localStorage.setItem(key(templateId), JSON.stringify({ ...doc, savedAt: Date.now() }))
    return true
  } catch {
    return false
  }
}

export function clearDraft(templateId) {
  memory.delete(templateId)
  try {
    localStorage.removeItem(key(templateId))
  } catch {
    /* ignore */
  }
}

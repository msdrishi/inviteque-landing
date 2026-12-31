// Decides between the classic (1) and live-editor (2) version of a template.
// An existing invite always follows its own version. Flags only matter for a new start.
import { normalizeTemplateId, v2Entry } from '../manifest.js'
import { isV2Live } from './featureFlags.js'

export const V1 = 1
export const V2 = 2

/** Version of a saved invite. The server applies the same rules in TemplateVersions.java. */
export function inviteVersion(invite) {
  if (v2Entry(invite?.templateId)?.v2Only) return V2
  if (invite?.templateVersion === V1 || invite?.templateVersion === V2) return invite.templateVersion
  return invite?.invitationData?.engine === 'v2' ? V2 : V1
}

// The classic builder writes an empty draft just by opening, so only one with real details counts.
function hasClassicDraft(templateId) {
  try {
    const draft = JSON.parse(localStorage.getItem(`inviteque_draft_${templateId}`))
    return Boolean(draft && [draft.groomName, draft.brideName, draft.mahalName, draft.weddingDate].some((v) => String(v || '').trim()))
  } catch {
    return false
  }
}

export function hasV2Draft(templateId) {
  try {
    return Boolean(localStorage.getItem(`inviteque_v2_draft_${normalizeTemplateId(templateId)}`))
  } catch {
    return false
  }
}

/**
 * Version for work that is not tied to a saved invite, when it can be told without asking the server:
 * a design already in progress stays in the editor it was started in. Returns null for a new start.
 */
export function localVersion(templateId, search, user) {
  const id = normalizeTemplateId(templateId)
  const entry = v2Entry(id)
  if (!entry) return V1
  if (entry.v2Only) return V2
  if (search.get('engine') === 'v2' && user?.roles?.includes('ADMIN')) return V2 // try it before release
  if (search.get('customPreview') === 'true' || /^\d+$/.test(search.get('step') || '')) return V1 // links made by the classic builder
  if (hasV2Draft(id)) return V2
  if (hasClassicDraft(id)) return V1
  return null
}

export const newStartVersion = (templateId, flags) => (isV2Live(templateId, flags) ? V2 : V1)

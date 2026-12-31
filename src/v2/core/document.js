// The invite document: ONE JSON object that fully describes an invite.
// The editor changes it; the preview and the live invite only read it.
//
// {
//   v: 1, templateId, fit,
//   theme:  { palette, background, fontPair },
//   music:  { trackId, enabled },
//   sections: [{ id, type, variant, hidden, content, styles, layers }]
// }
//
// styles[path] = per-text overrides { dx, dy, scale, align, color, font, hidden }
// fit          = long names shrink to stay inside their column. Missing on designs made before this
//                existed: those keep their exact published look.
// layers       = free text boxes the customer added and placed anywhere
//
// All functions here are pure: they return a new document.

import { getVariants, SECTION_TYPES } from './sectionRegistry.js'
import { clone, uid, setPath, clamp } from './utils.js'
import { MUSIC_LIBRARY } from './music.js'

export const DOC_VERSION = 1
const MAX_TEXT = 2000

/** Starting copy: the pack's own, else the section's generic copy from the registry. */
const defaultContent = (type, pack) => pack.defaults?.[type] || SECTION_TYPES[type]?.defaults || {}

// Designs whose classic version opens straight on the hero: their opening screen exists, but is
// switched off until the customer wants one.
const hidesOpener = (type, pack) => type === 'opener' && Boolean(pack?.optionalOpener)
/** Can the customer switch this section on and off? */
export const canHide = (type, pack) => !SECTION_TYPES[type]?.locked || hidesOpener(type, pack)

export function createSection(type, pack) {
  return {
    id: uid(type),
    type,
    variant: getVariants(type, pack)[0]?.id || null,
    hidden: hidesOpener(type, pack),
    content: clone(defaultContent(type, pack)),
    styles: {},
    layers: [],
  }
}

export function createDocument(pack) {
  return {
    v: DOC_VERSION,
    fit: true,
    templateId: pack.id,
    theme: { ...pack.defaultTheme },
    music: { ...pack.defaultMusic },
    // An entry is a type, or { type, variant, content } where a design uses a type in two ways.
    sections: pack.defaultOrder.map((entry) => {
      if (typeof entry === 'string') return createSection(entry, pack)
      const section = createSection(entry.type, pack)
      return { ...section, variant: entry.variant || section.variant, content: { ...section.content, ...clone(entry.content || {}) } }
    }),
  }
}

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v)

function cleanValue(v) {
  if (typeof v === 'string') return v.slice(0, v.startsWith('data:image/') ? 3_000_000 : MAX_TEXT)
  if (Array.isArray(v)) return v.slice(0, 20).map(cleanValue)
  if (isObj(v)) return Object.fromEntries(Object.entries(v).slice(0, 40).map(([k, x]) => [k, cleanValue(x)]))
  if (typeof v === 'number' || typeof v === 'boolean' || v == null) return v
  return null
}

function cleanStyle(s) {
  if (!isObj(s)) return {}
  const out = {}
  if (Number.isFinite(s.dx)) out.dx = clamp(s.dx, -400, 400)
  if (Number.isFinite(s.dy)) out.dy = clamp(s.dy, -600, 600)
  if (Number.isFinite(s.scale)) out.scale = clamp(s.scale, 0.5, 2.5)
  if (['left', 'center', 'right'].includes(s.align)) out.align = s.align
  if (typeof s.color === 'string' && /^[a-z]+$/.test(s.color)) out.color = s.color
  if (['script', 'heading', 'body'].includes(s.font)) out.font = s.font
  if (s.hidden === true) out.hidden = true
  return out
}

function cleanLayer(l) {
  if (!isObj(l)) return null
  return {
    id: typeof l.id === 'string' ? l.id.slice(0, 40) : uid('layer'),
    text: typeof l.text === 'string' ? l.text.slice(0, 400) : '',
    x: Number.isFinite(l.x) ? clamp(l.x, 0, 100) : 50,
    y: Number.isFinite(l.y) ? clamp(l.y, 0, 100) : 50,
    ...cleanStyle(l),
  }
}

/**
 * Makes any stored/loaded document safe and complete:
 * unknown section types are dropped, limits enforced, locked sections restored
 * to their pinned place, and theme values limited to what the pack offers.
 */
export function normalizeDocument(raw, pack) {
  if (!isObj(raw)) return createDocument(pack)
  const theme = isObj(raw.theme) ? raw.theme : {}
  const doc = {
    v: DOC_VERSION,
    ...(raw.fit === true ? { fit: true } : null),
    templateId: pack.id,
    theme: {
      palette: pack.palettes[theme.palette] ? theme.palette : pack.defaultTheme.palette,
      background: pack.backgrounds[theme.background] ? theme.background : pack.defaultTheme.background,
      fontPair: pack.fontPairs.includes(theme.fontPair) ? theme.fontPair : pack.defaultTheme.fontPair,
    },
    music: {
      trackId: MUSIC_LIBRARY.some((t) => t.id === raw.music?.trackId) ? raw.music.trackId : pack.defaultMusic.trackId,
      enabled: raw.music?.enabled !== false,
    },
    sections: [],
  }

  const counts = {}
  for (const s of Array.isArray(raw.sections) ? raw.sections : []) {
    const def = isObj(s) && SECTION_TYPES[s.type]
    if (!def) continue
    counts[s.type] = (counts[s.type] || 0) + 1
    if (counts[s.type] > def.max) continue
    doc.sections.push({
      id: typeof s.id === 'string' ? s.id.slice(0, 40) : uid(s.type),
      type: s.type,
      variant: getVariants(s.type, pack).some((v) => v.id === s.variant) ? s.variant : getVariants(s.type, pack)[0]?.id || null,
      hidden: canHide(s.type, pack) && s.hidden === true,
      content: isObj(s.content) ? cleanValue(s.content) : clone(defaultContent(s.type, pack)),
      styles: isObj(s.styles) ? Object.fromEntries(Object.entries(s.styles).slice(0, 60).map(([k, v]) => [k.slice(0, 40), cleanStyle(v)])) : {},
      layers: Array.isArray(s.layers) ? s.layers.slice(0, 12).map(cleanLayer).filter(Boolean) : [],
    })
  }

  // Locked sections always exist, in their pinned position.
  const take = (type) => {
    const i = doc.sections.findIndex((s) => s.type === type)
    return i >= 0 ? doc.sections.splice(i, 1)[0] : createSection(type, pack)
  }
  const opener = take('opener')
  const hero = take('hero')
  doc.sections = [opener, hero, ...doc.sections]
  return doc
}

// ---------------------------------------------------------------------------
// Operations (pure)
// ---------------------------------------------------------------------------

const mapSection = (doc, id, fn) => ({
  ...doc,
  sections: doc.sections.map((s) => (s.id === id ? fn(s) : s)),
})

export const countOf = (doc, type) => doc.sections.filter((s) => s.type === type).length

export const canAdd = (doc, type) => {
  const def = SECTION_TYPES[type]
  return Boolean(def && !def.locked && countOf(doc, type) < def.max)
}

/** Some heroes repeat the venue's name. It follows the Venue section until the customer writes something else there. */
function followVenue(before, after) {
  const [was, now] = [before, after].map((d) => d.sections.find((s) => s.type === 'venue')?.content.name)
  const place = findSection(before, 'hero')?.content.place
  if (was === now || !place || place !== was) return after
  return { ...after, sections: after.sections.map((s) => (s.type === 'hero' ? { ...s, content: { ...s.content, place: now } } : s)) }
}

export function setContent(doc, sectionId, path, value) {
  const next = followVenue(doc, mapSection(doc, sectionId, (s) => ({ ...s, content: setPath(s.content, path, value) })))
  if (path !== 'name1' && path !== 'name2') return next
  // The welcome message may be signed with the couple's names: keep it in step with the hero,
  // unless the customer already wrote something else there.
  const signed = (d) => `${findSection(d, 'hero')?.content.name1 || ''} & ${findSection(d, 'hero')?.content.name2 || ''}`
  const before = signed(doc)
  return {
    ...next,
    sections: next.sections.map((s) => (s.type === 'welcome' && s.content.signoff === before ? { ...s, content: { ...s.content, signoff: signed(next) } } : s)),
  }
}

export function setVariant(doc, sectionId, variant) {
  return mapSection(doc, sectionId, (s) => ({ ...s, variant }))
}

export function addSection(doc, type, pack, afterId, presetId) {
  if (!canAdd(doc, type)) return { doc, id: null }
  const section = { ...createSection(type, pack), ...(presetId ? { id: presetId } : {}) }
  const sections = [...doc.sections]
  const afterIndex = afterId ? sections.findIndex((s) => s.id === afterId) : -1
  const insertAt = afterIndex >= 1 ? afterIndex + 1 : sections.length
  sections.splice(Math.max(2, insertAt), 0, section)
  return { doc: { ...doc, sections }, id: section.id }
}

export function removeSection(doc, sectionId) {
  const s = doc.sections.find((x) => x.id === sectionId)
  if (!s || SECTION_TYPES[s.type]?.locked) return doc
  return { ...doc, sections: doc.sections.filter((x) => x.id !== sectionId) }
}

export function duplicateSection(doc, sectionId) {
  const s = doc.sections.find((x) => x.id === sectionId)
  if (!s || !canAdd(doc, s.type)) return doc
  const copy = { ...clone(s), id: uid(s.type) }
  const sections = [...doc.sections]
  sections.splice(sections.indexOf(s) + 1, 0, copy)
  return { ...doc, sections }
}

export function toggleHidden(doc, sectionId, pack) {
  return mapSection(doc, sectionId, (s) => (canHide(s.type, pack) ? { ...s, hidden: !s.hidden } : s))
}

/** Move a section to a new index. Locked sections never move and nothing moves above them. */
export function moveSection(doc, sectionId, toIndex) {
  const from = doc.sections.findIndex((s) => s.id === sectionId)
  if (from < 0 || SECTION_TYPES[doc.sections[from].type]?.locked) return doc
  const sections = [...doc.sections]
  const [item] = sections.splice(from, 1)
  const target = clamp(toIndex, 2, sections.length)
  sections.splice(target, 0, item)
  return { ...doc, sections }
}

export function setTextStyle(doc, sectionId, key, patch) {
  return mapSection(doc, sectionId, (s) => {
    const next = { ...(s.styles?.[key] || {}), ...patch }
    Object.keys(next).forEach((k) => next[k] === undefined && delete next[k])
    return { ...s, styles: { ...s.styles, [key]: next } }
  })
}

/**
 * Reorder / remove items of a list field. `order` = old indexes in their new order.
 * Moved or restyled texts are keyed by position ("events.2.name"), so their
 * styles must travel with the item.
 */
export function reorderList(doc, sectionId, key, order) {
  return mapSection(doc, sectionId, (s) => {
    const items = s.content[key] || []
    const styles = {}
    for (const [path, style] of Object.entries(s.styles || {})) {
      if (!path.startsWith(`${key}.`)) {
        styles[path] = style
        continue
      }
      const [, index, ...rest] = path.split('.')
      const to = order.indexOf(Number(index))
      if (to >= 0) styles[[key, to, ...rest].join('.')] = style
    }
    return { ...s, styles, content: { ...s.content, [key]: order.map((i) => items[i]) } }
  })
}

export function resetTextStyle(doc, sectionId, key) {
  return mapSection(doc, sectionId, (s) => {
    const styles = { ...s.styles }
    delete styles[key]
    return { ...s, styles }
  })
}

export function addLayer(doc, sectionId, layer = {}, presetId) {
  const id = presetId || uid('layer')
  return {
    doc: mapSection(doc, sectionId, (s) => ({
      ...s,
      // The opener is dark with the envelope in the middle: start light, below the button.
      layers: [...(s.layers || []), { id, text: 'Your text here', x: 50, y: 50, font: 'heading', ...(s.type === 'opener' ? { y: 86, color: 'light' } : {}), ...layer }].slice(0, 12),
    })),
    id,
  }
}

export function updateLayer(doc, sectionId, layerId, patch) {
  return mapSection(doc, sectionId, (s) => ({
    ...s,
    layers: (s.layers || []).map((l) => {
      if (l.id !== layerId) return l
      const next = { ...l, ...patch }
      Object.keys(next).forEach((k) => next[k] === undefined && delete next[k])
      return next
    }),
  }))
}

export function removeLayer(doc, sectionId, layerId) {
  return mapSection(doc, sectionId, (s) => ({ ...s, layers: (s.layers || []).filter((l) => l.id !== layerId) }))
}

// ---------------------------------------------------------------------------
// Read helpers used by sections and checkout
// ---------------------------------------------------------------------------

export const findSection = (doc, type) => doc.sections.find((s) => s.type === type)
export const visibleSections = (doc) => doc.sections.filter((s) => !s.hidden)

/** "Ananya & Rohan" for titles, summaries and calendars; a pack can join its two names differently. */
export const inviteNames = (hero, pack) => [hero?.name1, hero?.name2].filter(Boolean).join(pack?.nameJoin || ' & ')

export function mainDate(doc) {
  const hero = findSection(doc, 'hero')
  return { date: hero?.content?.date || '', time: hero?.content?.time || '' }
}

export function scheduleEvents(doc) {
  const sched = doc.sections.find((s) => s.type === 'schedule' && !s.hidden)
  return (sched?.content?.events || []).filter((e) => e && e.name)
}

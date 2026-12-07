/**
 * Single source of truth for invitation CONTENT.
 *
 * Every template shows the same customer-entered fields (names, date, venue, welcome note, photos,
 * events, family + custom sections). Where those values come from depends on the mode:
 *
 *   live  - a purchased invite loaded from the backend (`savedData`)
 *   draft - the customer's in-progress builder preview (`?customPreview=true`, DraftContext)
 *   demo  - the catalog preview with no customer data
 *
 * Templates must not dig through `savedData.coupleData?.x || savedData.x || draft.x || 'Hardcoded'`
 * themselves. They call `resolveInviteContent()` and get one flat, normalized object. Demo/default
 * values live in each template's `content.json`, never inline in components.
 *
 * Fallback rules:
 *  - demo:  everything comes from the template's content.json.
 *  - draft: a field the customer has not filled yet shows the template default, so the preview
 *           always looks complete while they type.
 *  - live:  only the core fields (names, date, welcome note) fall back to defaults. Venue and other
 *           details (venue name, time, address/city/state, map link) stay empty when the customer left them empty,
 *           so a purchased invite never shows another couple's demo address.
 */

/** Fields that may fall back to template defaults on a purchased (live) invite. */
const LIVE_FALLBACK_FIELDS = new Set(['groomName', 'brideName', 'weddingDate', 'weddingMonth', 'weddingYear', 'welcomeMessage'])

const isBlank = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '')

/** First non-blank value. */
export function pick(...values) {
  for (const v of values) if (!isBlank(v)) return v
  return undefined
}

const asArray = (v) => (Array.isArray(v) ? v : [])

/** Reads the customer-entered fields from a backend invite response (all legacy shapes supported). */
export function readSavedFields(saved) {
  if (!saved || typeof saved !== 'object') return {}
  const couple = saved.coupleData || {}
  const hero = saved.heroData || {}
  const venue = saved.venueData || {}
  const inv = saved.invitationData || {}
  const flatDate = saved.weddingDate && typeof saved.weddingDate === 'object' ? saved.weddingDate : {}
  const heroDateObj = hero.weddingDate && typeof hero.weddingDate === 'object' ? hero.weddingDate : {}
  const str = (v) => (typeof v === 'object' ? undefined : v)

  return {
    groomName: pick(couple.groomName, saved.groomName, hero.groomName),
    brideName: pick(couple.brideName, saved.brideName, hero.brideName),
    weddingDate: pick(str(hero.weddingDate), heroDateObj.day, flatDate.day, str(saved.weddingDate)),
    weddingMonth: pick(hero.weddingMonth, heroDateObj.month, flatDate.month, saved.weddingMonth),
    weddingYear: pick(hero.weddingYear, heroDateObj.year, flatDate.year, saved.weddingYear),
    weddingTime: pick(hero.weddingTime, saved.weddingTime),
    mahalName: pick(venue.mahalName, hero.mahalName, saved.mahalName),
    venueAddress: pick(venue.venueAddress, saved.venueAddress),
    venueCity: pick(venue.venueCity, hero.venueCity, saved.venueCity),
    state: pick(venue.state, saved.state),
    mapLink: pick(venue.mapLink, saved.mapLink),
    welcomeMessage: pick(inv.welcomeMessage, saved.invitation?.message, saved.welcomeMessage),
    photos: asArray(saved.storyData?.photos ?? saved.photos),
    scheduleItems: asArray(saved.scheduleData?.items ?? saved.eventSchedule ?? saved.scheduleItems),
    showFamilySection: Boolean(inv.showFamilySection ?? saved.showFamilySection),
    familyMessage: pick(inv.familyMessage, saved.familyMessage),
    familyPhoto: pick(inv.familyPhoto, saved.familyPhoto),
    showCustomSection: Boolean(inv.showCustomSection ?? saved.showCustomSection),
    customSectionTitle: pick(inv.customSectionTitle, saved.customSectionTitle),
    customSectionSubtitle: pick(inv.customSectionSubtitle, saved.customSectionSubtitle),
    customSectionDate: pick(inv.customSectionDate, saved.customSectionDate),
    customSectionLocation: pick(inv.customSectionLocation, saved.customSectionLocation),
    customSectionContent: pick(inv.customSectionContent, saved.customSectionContent),
    customSectionPosition: pick(inv.customSectionPosition, saved.customSectionPosition),
  }
}

/** Reads the customer-entered fields from the builder draft (DraftContext shape). */
export function readDraftFields(draft) {
  if (!draft || typeof draft !== 'object') return {}
  const d = draft
  const dateObj = d.weddingDate && typeof d.weddingDate === 'object' ? d.weddingDate : null
  return {
    groomName: pick(d.groomName),
    brideName: pick(d.brideName),
    weddingDate: pick(dateObj ? dateObj.day : d.weddingDate),
    weddingMonth: pick(dateObj ? dateObj.month : undefined, d.weddingMonth),
    weddingYear: pick(dateObj ? dateObj.year : undefined, d.weddingYear),
    weddingTime: pick(d.weddingTime),
    mahalName: pick(d.mahalName),
    venueAddress: pick(d.venueAddress),
    venueCity: pick(d.venueCity),
    state: pick(d.state),
    mapLink: pick(d.mapLink),
    welcomeMessage: pick(d.welcomeMessage),
    photos: asArray(d.photos),
    scheduleItems: asArray(d.scheduleItems ?? d.eventSchedule),
    showFamilySection: Boolean(d.showFamilySection),
    familyMessage: pick(d.familyMessage),
    familyPhoto: pick(d.familyPhoto),
    showCustomSection: Boolean(d.showCustomSection),
    customSectionTitle: pick(d.customSectionTitle),
    customSectionSubtitle: pick(d.customSectionSubtitle),
    customSectionDate: pick(d.customSectionDate),
    customSectionLocation: pick(d.customSectionLocation),
    customSectionContent: pick(d.customSectionContent),
    customSectionPosition: pick(d.customSectionPosition),
  }
}

/** Works out where the content comes from. */
export function getContentMode({ savedData, draftData, isCustomPreview }) {
  if (savedData) return 'live'
  if (isCustomPreview && draftData && Object.keys(draftData).length > 0) return 'draft'
  return 'demo'
}

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']

/** Parses "February" / "Feb" / "2" / "02" into a 0-based month index, or -1. */
export function monthIndex(month) {
  if (isBlank(month)) return -1
  const m = String(month).trim().toLowerCase()
  const n = Number(m)
  if (Number.isInteger(n) && n >= 1 && n <= 12) return n - 1
  return MONTHS.findIndex((name) => name.startsWith(m.slice(0, 3)))
}

/** Parses "10:30 AM", "7 PM", "19:30" or "09:00 AM - 10:30 AM" (first time wins) into [h, m]. */
export function parseTime(time) {
  if (isBlank(time)) return null
  const match = String(time).match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i)
  if (!match) return null
  let h = Number(match[1])
  const min = Number(match[2] || 0)
  const ap = (match[3] || '').toLowerCase()
  if (ap === 'pm' && h < 12) h += 12
  if (ap === 'am' && h === 12) h = 0
  if (h > 23 || min > 59) return null
  return [h, min]
}

/**
 * The wedding moment as a Date in the viewer's local clock (an Indian wedding at 10:30 AM counts down
 * to 10:30 AM, not to a UTC-shifted time). Returns null when the date is incomplete/invalid.
 */
export function weddingDateTime({ weddingDate, weddingMonth, weddingYear, weddingTime }, fallbackTime = '09:00 AM') {
  const day = Number(weddingDate)
  const mi = monthIndex(weddingMonth)
  const year = Number(weddingYear)
  if (!day || mi < 0 || !year) return null
  const [h, m] = parseTime(weddingTime) || parseTime(fallbackTime) || [9, 0]
  const d = new Date(year, mi, day, h, m, 0)
  return isNaN(d.getTime()) ? null : d
}

/**
 * Resolves the full, normalized content for a template.
 *
 * @param {object}  args
 * @param {object}  args.savedData        backend invite (live mode)
 * @param {object}  args.draftData        builder draft (draft mode)
 * @param {boolean} args.isCustomPreview  `?customPreview=true`
 * @param {object}  args.defaults         the template's content.json `fields` block
 */
export function resolveInviteContent({ savedData = null, draftData = null, isCustomPreview = false, defaults = {} } = {}) {
  const mode = getContentMode({ savedData, draftData, isCustomPreview })
  const user = mode === 'live' ? readSavedFields(savedData) : mode === 'draft' ? readDraftFields(draftData) : {}
  const def = defaults || {}

  const field = (key) => (mode === 'live' && !LIVE_FALLBACK_FIELDS.has(key) ? pick(user[key]) : pick(user[key], def[key]))

  const content = {
    mode,
    groomName: field('groomName'),
    brideName: field('brideName'),
    weddingDate: field('weddingDate'),
    weddingMonth: field('weddingMonth'),
    weddingYear: field('weddingYear'),
    weddingTime: field('weddingTime'),
    mahalName: field('mahalName'),
    venueAddress: field('venueAddress'),
    venueCity: field('venueCity'),
    state: field('state'),
    mapLink: field('mapLink'),
    welcomeMessage: field('welcomeMessage'),
  }

  // Lists: the customer's list wins when it has anything in it; otherwise the template's demo list.
  const userPhotos = asArray(user.photos).filter((p) => !isBlank(p))
  content.userPhotos = userPhotos
  content.photos = userPhotos.length > 0 ? userPhotos : asArray(def.photos)

  // The builder only collects time + title per event; customer events have no per-event date.
  // Templates must then show no date (never their demo date) for those events.
  const userEvents = asArray(user.scheduleItems).filter((e) => e && (!isBlank(e.title) || !isBlank(e.time)))
  content.userEvents = userEvents
  content.events = userEvents.length > 0 ? userEvents : asArray(def.events)

  // Optional sections (never shown from demo data unless the template's demo turns them on).
  const showFamily = mode === 'demo' ? Boolean(def.showFamilySection) : Boolean(user.showFamilySection)
  content.family = {
    show: showFamily,
    message: pick(user.familyMessage, mode === 'demo' ? def.familyMessage : undefined) || '',
    photo: pick(user.familyPhoto, mode === 'demo' ? def.familyPhoto : undefined) || null,
  }
  const showCustom = mode === 'demo' ? Boolean(def.showCustomSection) : Boolean(user.showCustomSection)
  content.custom = {
    show: showCustom,
    title: pick(user.customSectionTitle) || '',
    subtitle: pick(user.customSectionSubtitle) || '',
    date: pick(user.customSectionDate) || '',
    location: pick(user.customSectionLocation) || '',
    content: pick(user.customSectionContent) || '',
    position: pick(user.customSectionPosition) || 'top-center',
  }

  // Derived, display-ready values.
  const when = weddingDateTime(content)
  content.weddingDateTime = when
  content.weddingDateISO = when ? when.toISOString() : pick(def.weddingDateISO) || null
  content.dayOfWeek = when ? when.toLocaleDateString('en-US', { weekday: 'long' }) : pick(def.dayOfWeek) || ''
  content.dayOfWeekShort = content.dayOfWeek ? content.dayOfWeek.slice(0, 3) : ''
  content.dateLine = [content.weddingDate, content.weddingMonth, content.weddingYear].filter((v) => !isBlank(v)).join(' ')
  content.coupleNames = [content.groomName, content.brideName].filter((v) => !isBlank(v)).join(' & ')
  content.addressLines = [content.venueAddress, content.venueCity, content.state].filter((v) => !isBlank(v))

  return content
}

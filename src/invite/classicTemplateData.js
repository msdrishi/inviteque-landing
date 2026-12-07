/**
 * Builds the `data` object used by the classic templates (Aura of Elegance, Twilight Serenade,
 * Everlasting Vows, Sunflower Fields, Midnight Waltz family) from resolved invite content.
 *
 * Their demo (catalog) data comes from weddingData.js / inviteData.json; this only shapes the
 * customer's own content (live invite or builder preview) into the same structure.
 *
 * @param {object} c          result of resolveInviteContent()
 * @param {object} staticData weddingData (template demo / labels)
 * @param {object} [opts]
 * @param {Array}  [opts.storyFallback]     story items shown until the couple uploads photos
 * @param {boolean}[opts.heroCityWithState] hero.venueCity = "City, State" instead of "City"
 * @param {string} [opts.welcomeFallback]   welcome text when the couple left it empty
 */
const ICONS = ['✦', '◎', '✿', '◆', '♪']

export function buildClassicTemplateData(c, staticData, opts = {}) {
  const { storyFallback = staticData.story?.items || [], heroCityWithState = false, welcomeFallback = '' } = opts
  const addressParts = [c.mahalName, c.venueAddress, c.venueCity, c.state].filter(Boolean)
  const compact = (v) => String(v || '').replace(/\s+/g, '')

  return {
    ...staticData,
    hero: {
      ...staticData.hero,
      names: c.coupleNames,
      groomName: c.groomName,
      brideName: c.brideName,
      dateLine: c.dateLine,
      weddingTime: c.weddingTime || '',
      venueName: c.mahalName || '',
      venueCity: (heroCityWithState ? [c.venueCity, c.state].filter(Boolean).join(', ') : c.venueCity) || '',
      addressParts,
      fullAddress: addressParts.join(', '),
      mapUrl: c.mapLink || '',
      hashtag: `#${compact(c.groomName)}${compact(c.brideName)}Forever`,
      dayOfWeek: c.dayOfWeek,
    },
    venue: {
      ...staticData.venue,
      venueName: c.mahalName || '',
      venueLine1: [c.mahalName, c.venueAddress].filter(Boolean).join(', '),
      venueLine2: [c.venueCity, c.state].filter(Boolean).join(', '),
      location: addressParts.join(', '),
      mapUrl: c.mapLink || '',
    },
    countdown: {
      ...staticData.countdown,
      targetDateTimeISO: c.weddingDateISO || staticData.countdown?.targetDateTimeISO,
    },
    story: {
      ...staticData.story,
      items: c.userPhotos.length > 0 ? c.userPhotos.map((image) => ({ image })) : storyFallback,
    },
    events: {
      ...staticData.events,
      items: c.userEvents.map((item, index) => ({
        icon: ICONS[index % ICONS.length],
        time: item.time,
        name: item.title,
        date: item.date,
      })),
    },
    invitation: {
      ...staticData.invitation,
      message: c.welcomeMessage || welcomeFallback,
      groomName: c.groomName,
      brideName: c.brideName,
    },
  }
}

/** Template demo values from weddingData.js, as resolveInviteContent() defaults. */
export function classicDefaults(staticData, overrides = {}) {
  return {
    groomName: staticData.hero?.groomName,
    brideName: staticData.hero?.brideName,
    weddingDate: staticData.date?.day,
    weddingMonth: staticData.date?.month,
    weddingYear: staticData.date?.year,
    weddingTime: staticData.hero?.weddingTime,
    mahalName: staticData.venue?.venueName,
    mapLink: staticData.venue?.mapUrl,
    dayOfWeek: staticData.hero?.dayOfWeek,
    ...overrides,
  }
}

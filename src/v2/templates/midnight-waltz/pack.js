// V2 version of "Midnight Waltz". Same artwork, texts and sizes as src/pages/TemplateMidnightWaltz.jsx.
import { area, field, GARDEN, OTHER_FONTS, RSVP_FIELDS, VENUE_FIELDS, kicker } from '../shared/packDefaults.js'

const ART = '/assets/templates/midnight-waltz'

const base = {
  bg: '#FDFBF7',
  surface: '#FDFBF7',
  tint: '#F5EFE6',
  accent: '#B09060',
  light: '#FDFBF7',
  onPrimary: '#FDFBF7',
  footerTheme: 'traditional',
}

export const MIDNIGHT_WALTZ = {
  id: 'midnight-waltz',
  engine: 'v2',
  name: 'Midnight Waltz',
  price: 2499,
  skin: 'midnight-waltz',

  art: {
    first: [`${ART}/hero-mobile.webp`],
    film: `${ART}/taptoopenvideo.mp4`,
    poster: `${ART}/hero-mobile.webp`,
    hero: `${ART}/hero-mobile.webp`,
    photos: `${ART}/photo-bg-mobile.webp`,
    welcome: `${ART}/welcome-mobile.webp`,
    venue: `${ART}/venue-mobile.webp`,
    countdown: `${ART}/countdown-mobile.webp`,
    petal: '/assets/decorations/midnight-waltz-rosePetal.webp',
    samples: [1, 2, 3].map((n) => `${ART}/sample-photo-${n}.webp`),
    side: '#F0E8D8',
  },

  variants: { opener: [{ id: 'curtain', label: 'Painted Mandap' }], hero: [{ id: 'mandap', label: 'Painted Mandap' }] },

  hideFields: { ...GARDEN.hideFields, opener: ['monogram', 'invitedLine', 'guestLine'], photos: ['subtitle'] },
  extraFields: {
    hero: [field('timeNote', 'Words after the time', 40), field('place', 'Venue name under the date', 80), area('address', 'Address under the date', 160), field('scrollText', 'Word at the bottom', 20)],
    photos: [kicker],
    welcome: [kicker, field('title2', 'Second line of the title', 40)],
    venue: VENUE_FIELDS.slice(1),
    schedule: [kicker],
    rsvp: RSVP_FIELDS,
  },
  extraItemFields: GARDEN.extraItemFields,

  // primary: names; soft: titles; deep/moss: events and countdown; gold: event cards
  palettes: {
    olive: { ...base, label: 'Antique Olive', primary: '#4A3E20', deep: '#2B3B25', band: '#4A3E20', text: '#4A3E20', soft: '#7A6840', muted: '#7A6840', moss: '#4E6540', gold: '#C09D5C' },
    rosewood: { ...base, label: 'Rosewood', primary: '#5E2A2A', deep: '#5E2A2A', band: '#5E2A2A', text: '#5E2A2A', soft: '#8C4F47', muted: '#8C4F47', moss: '#8C4F47', gold: '#C09D5C' },
    forest: { ...base, label: 'Forest Dusk', primary: '#2B3B25', deep: '#2B3B25', band: '#2B3B25', text: '#2B3B25', soft: '#4E6540', muted: '#4E6540', moss: '#4E6540', gold: '#A8905A' },
  },
  backgrounds: { mandap: { label: 'Mandap Artwork', pattern: 'plain', thumb: `${ART}/hero-mobile.webp` } },
  fontPairs: ['waltz', ...OTHER_FONTS],

  defaultTheme: { palette: 'olive', background: 'mandap', fontPair: 'waltz' },
  defaultMusic: { trackId: 'anbil-avan', enabled: true },
  defaultOrder: GARDEN.defaultOrder,

  defaults: {
    ...GARDEN.defaults,
    opener: { buttonText: 'Tap to Open' },
    hero: { kicker: 'Save the Date', name1: 'Rohan', joiner: 'and', name2: 'Anaya', tagline: 'Are Getting Married', date: '2027-11-28', time: '09:00', timeNote: '', place: 'The Leela Palace', address: 'Diplomatic Enclave\nChanakyapuri\nNew Delhi, Delhi', scrollText: 'Scroll' },
    photos: {
      kicker: 'Celebrating the Moments',
      title: 'Our Moments',
      cards: [
        { src: '', caption: '"In your arms, I have found my forever home."' },
        { src: '', caption: '"Every love story is beautiful, but ours is my favorite."' },
        { src: '', caption: '"Two hearts, one soul, a lifetime of beautiful moments."' },
      ],
    },
    welcome: { kicker: 'Welcome', title: 'Dear Friends', title2: '& Family,', message: 'Your presence is a cherished part of our celebration. Join us as we gather with love, laughter, and blessings to celebrate the beginning of our beautiful journey together.' },
    venue: { ...GARDEN.defaults.venue, title: 'Our Venue', scanText: 'Scan for Location', buttonText: 'Open Location' },
    schedule: { ...GARDEN.defaults.schedule, title: 'Wedding Schedule' },
  },
}

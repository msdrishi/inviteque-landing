// V2 version of "Everlasting Vows". Same artwork, texts and sizes as src/pages/TemplateEverlastingVows.jsx.
import { GARDEN, OTHER_FONTS } from '../shared/packDefaults.js'

const ART = '/assets/templates/everlasting-vows'

const HERO = `${ART}/hero-mobile.webp`

const base = {
  bg: '#FFFDF2',
  surface: '#FFFDF2',
  tint: '#FFFDF2',
  light: '#FFFDF2',
  onPrimary: '#FFFFFF',
  earth: '#5A2C16',
  footerTheme: 'gold',
}

export const EVERLASTING_VOWS = {
  id: 'everlastingvows',
  engine: 'v2',
  name: 'Everlasting Vows',
  price: 1999,
  skin: 'everlastingvows',
  optionalOpener: true,

  art: {
    first: [HERO],
    hero: HERO,
    photos: `${ART}/photo-mobile.webp`,
    welcome: '/backgrounds/everlasting/welcome-mobile-everlasting.webp',
    board: '/backgrounds/everlasting/welcome-board-everlasting.webp',
    venue: `${ART}/venue-mobile.webp`,
    countdown: `${ART}/countdown-mobile.webp`,
    samples: [1, 2, 3].map((n) => `${ART}/photocard-${n}.webp`),
    side: '#F3E9C9',
  },

  variants: { hero: [{ id: 'arch', label: 'Palace Arch' }] },

  hideFields: GARDEN.hideFields,
  extraFields: GARDEN.extraFields,
  extraItemFields: GARDEN.extraItemFields,

  palettes: {
    gold: { ...base, label: 'Palace Gold', primary: '#8A6E1E', deep: '#705915', band: '#8A6E1E', accent: '#8A6E1E', soft: '#B0923E', text: '#8A6E1E', muted: '#B0923E' },
    maroon: { ...base, label: 'Royal Maroon', primary: '#7A1F2B', deep: '#57131C', band: '#7A1F2B', accent: '#7A1F2B', soft: '#A0525C', text: '#7A1F2B', muted: '#A0525C' },
    umber: { ...base, label: 'Deep Umber', primary: '#6B4423', deep: '#4A2E16', band: '#6B4423', accent: '#6B4423', soft: '#976D49', text: '#6B4423', muted: '#976D49' },
  },
  backgrounds: { gold: { label: 'Palace Artwork', pattern: 'plain', thumb: HERO } },
  fontPairs: ['capitals', ...OTHER_FONTS],

  defaultTheme: { palette: 'gold', background: 'gold', fontPair: 'capitals' },
  defaultMusic: { trackId: 'golden-hour', enabled: false },
  defaultOrder: GARDEN.defaultOrder,

  defaults: {
    ...GARDEN.defaults,
    hero: { kicker: 'Save the Date', name1: 'Rohan', joiner: '&', name2: 'Anaya', tagline: 'Are Getting Married', date: '2027-11-28', time: '09:00', timeNote: '', place: 'The Leela Palace, Diplomatic Enclave, Chanakyapuri', placeCity: 'New Delhi, Delhi 110021' },
    photos: {
      title: 'Our Moments',
      subtitle: 'A lifetime of love and beautiful memories',
      cards: [
        { src: '', caption: '"In your arms, I have found my forever home."' },
        { src: '', caption: '"Every love story is beautiful, but ours is my favorite."' },
        { src: '', caption: '"Two hearts, one soul, a lifetime of beautiful moments."' },
      ],
    },
    welcome: { title: 'Our story, our journey,', title2: 'ours forever', message: '' },
  },
}

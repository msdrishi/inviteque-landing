// V2 version of "Twilight Serenade". Same artwork, texts and sizes as src/pages/TemplateTwilightSerenade.jsx.
import { area, field, GARDEN, OTHER_FONTS } from '../shared/packDefaults.js'

const ART = '/assets/templates/twilight-serenade'

const HERO = `${ART}/hero-desktop.webp`

const base = {
  bg: '#FBF7F0',
  surface: '#FBF7F0',
  light: '#FBF7F0',
  onPrimary: '#FCFBF7',
  footerTheme: 'green',
}

export const TWILIGHT_SERENADE = {
  id: 'twilight-serenade',
  engine: 'v2',
  name: 'Twilight Serenade',
  price: 1999,
  skin: 'twilight-serenade',
  optionalOpener: true,

  art: {
    first: [HERO],
    hero: HERO,
    photos: `${ART}/photo-section-mobile.webp`,
    welcome: `${ART}/message-section-mobile.webp`,
    board: `${ART}/welcome-board.webp`, // decorations/divider-flowers-mobile.webp without its painted words
    venue: `${ART}/location-section-mobile.webp`,
    countdown: `${ART}/countdown-section-mobile.webp`,
    samples: [1, 2, 3].map((n) => `${ART}/twilight-photo-${n}.webp`),
    side: '#E4E9DD',
  },

  variants: { hero: [{ id: 'arch', label: 'Garden Arch' }] },

  hideFields: GARDEN.hideFields,
  extraFields: {
    ...GARDEN.extraFields,
    welcome: [...GARDEN.extraFields.welcome, field('board1', 'Board: title', 20), field('board2', 'Board: second line', 30), area('boardText', 'Board: message', 200)],
  },
  extraItemFields: GARDEN.extraItemFields,

  palettes: {
    sage: { ...base, label: 'Garden Sage', primary: '#3D5236', deep: '#2B3B25', band: '#3D5236', accent: '#3D5236', soft: '#5F7C56', text: '#3D5236', muted: '#5F7C56', tint: '#EAF0E8' },
    teal: { ...base, label: 'Evening Teal', primary: '#24504F', deep: '#183938', band: '#24504F', accent: '#24504F', soft: '#4B7A78', text: '#24504F', muted: '#4B7A78', tint: '#E4EFEE' },
    earth: { ...base, label: 'Warm Earth', primary: '#5E4630', deep: '#433120', band: '#5E4630', accent: '#5E4630', soft: '#8A6F55', text: '#5E4630', muted: '#8A6F55', tint: '#F3EBE1' },
  },
  backgrounds: { sage: { label: 'Garden Artwork', pattern: 'plain', thumb: HERO } },
  fontPairs: ['capitals', ...OTHER_FONTS],

  defaultTheme: { palette: 'sage', background: 'sage', fontPair: 'capitals' },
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
    welcome: { title: 'Our story, our journey,', title2: 'ours forever', message: '', board1: 'WELCOME', board2: 'DEAR FAMILY & FRIENDS', boardText: 'Love is in the air!\nWe’re finally making it official\nand would be thrilled to have\nour favourite people by our side.' },
  },
}

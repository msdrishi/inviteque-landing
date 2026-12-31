// V2 version of "Aura of Elegance". Same artwork, texts and sizes as src/pages/TemplateAuraOfElegance.jsx.
import { field, GARDEN, OTHER_FONTS } from '../shared/packDefaults.js'

const ART = '/assets/templates/aura-of-elegance'

const base = {
  bg: '#FFF6F2',
  surface: '#FFF7F2',
  tint: '#FFF0EC',
  accent: '#D8B26E',
  light: '#FFF7F2',
  onPrimary: '#FFFFFF',
  text: '#4A3A3A',
  footerTheme: 'default',
}

export const AURA_OF_ELEGANCE = {
  id: 'aura-of-elegance',
  engine: 'v2',
  name: 'Aura of Elegance',
  price: 1999,
  skin: 'aura-of-elegance',
  optionalOpener: true,

  art: {
    first: [`${ART}/hero-bg.webp`],
    hero: `${ART}/hero-bg.webp`,
    photos: `${ART}/texture-pink.webp`,
    letter: '/assets/decorations/invitation-letter-bg.webp',
    petal: '/assets/decorations/rose-petal.webp',
    venue: `${ART}/location-bg.webp`,
    countdown: `${ART}/countdown-bg.webp`,
    samples: [1, 2, 3].map((n) => `${ART}/sample-photo-${n}.webp`),
    side: '#F7DFDA',
  },

  variants: { hero: [{ id: 'aura', label: 'Blossom Sky' }] },

  hideFields: GARDEN.hideFields,
  extraFields: { ...GARDEN.extraFields, hero: [...GARDEN.extraFields.hero, field('hashtag', 'Hashtag (empty = from your names)', 40)], welcome: [...GARDEN.extraFields.welcome, { key: 'salutation', label: 'Greeting on the letter', type: 'textarea', max: 60 }] },
  extraItemFields: GARDEN.extraItemFields,

  // primary: names; wine: titles; berry: letter and events; rose, heart: little hearts; reply: RSVP
  palettes: {
    aura: { ...base, label: 'Rose Maroon', primary: '#7B0F1A', deep: '#5C0A14', band: '#7B0F1A', wine: '#7B1E2B', berry: '#8B1E2D', rose: '#B95462', heart: '#D45B68', soft: '#9C5E67', muted: '#9C5E67', dust: '#A07870', reply: '#8A4B58' },
    mauve: { ...base, label: 'Dusky Mauve', primary: '#5E2750', deep: '#43193A', band: '#5E2750', wine: '#66305A', berry: '#74336A', rose: '#A4669A', heart: '#B87CAE', soft: '#8C6485', muted: '#8C6485', dust: '#94788F', reply: '#6E4467' },
    copper: { ...base, label: 'Warm Copper', primary: '#8A3B1C', deep: '#632812', band: '#8A3B1C', wine: '#8A3B1C', berry: '#994621', rose: '#C07650', heart: '#D08A62', soft: '#A56E52', muted: '#A56E52', dust: '#A5826F', reply: '#8F5236' },
  },
  backgrounds: { aura: { label: 'Blossom Artwork', pattern: 'plain', thumb: `${ART}/hero-bg.webp` } },
  fontPairs: ['aura', ...OTHER_FONTS],

  defaultTheme: { palette: 'aura', background: 'aura', fontPair: 'aura' },
  defaultMusic: { trackId: 'golden-hour', enabled: false },
  defaultOrder: GARDEN.defaultOrder,

  defaults: {
    ...GARDEN.defaults,
    hero: { kicker: 'Save the Date', name1: 'Rohan', joiner: '&', name2: 'Anaya', tagline: 'Are Getting Married', date: '2027-11-28', time: '09:00', timeNote: '', place: 'The Leela Palace, Diplomatic Enclave, Chanakyapuri', placeCity: 'New Delhi, Delhi 110021', hashtag: '' },
    photos: {
      title: 'OUR MOMENTS',
      subtitle: 'A few clicks that hold\na lifetime of love and memories.',
      cards: [{ src: '', caption: '' }, { src: '', caption: '' }, { src: '', caption: '' }],
    },
    welcome: {
      title: 'Our story, our journey,',
      title2: 'ours forever',
      salutation: 'DEAR\nFAMILY & FRIENDS',
      message: 'We are excited to invite you to celebrate our wedding with us. This special day would not be complete without your presence.',
    },
    schedule: { ...GARDEN.defaults.schedule, kicker: 'Celebrating Love, Together' },
  },
}

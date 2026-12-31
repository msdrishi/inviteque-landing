// V2 version of "Sunflower Fields". Same artwork, texts and sizes as src/pages/TemplateSunflowersFields.jsx.
import { field, GARDEN, OTHER_FONTS } from '../shared/packDefaults.js'

const ART = '/assets/templates/sunflower-fields'

const base = {
  bg: '#FEF1D6',
  surface: '#FFFDF6',
  tint: '#FFFDF2',
  accent: '#C59B3F',
  light: '#FFFDF6',
  onPrimary: '#FFFDF6',
  footerTheme: 'gold',
}

export const SUNFLOWER_FIELDS = {
  id: 'sunflower-fields',
  engine: 'v2',
  name: 'Sunflower Fields',
  price: 1999,
  skin: 'sunflower-fields',
  optionalOpener: true,

  art: {
    first: [`${ART}/hero-first-frame-mobile.webp`],
    hero: `${ART}/hero-first-frame-mobile.webp`,
    heroFilm: `${ART}/sunflower-swaying-mobile.mp4`,
    welcome: `${ART}/welcome-mobile.webp`,
    banner: `${ART}/welcome-banner.webp`,
    venue: `${ART}/venue-mobile.webp`,
    countdown: `${ART}/countdown-mobile.webp`,
    samples: [1, 2, 3].map((n) => `${ART}/sunflower-${n}.webp`),
    side: '#F3E2BC',
  },

  variants: { hero: [{ id: 'field', label: 'Sunflower Field' }] },

  hideFields: { ...GARDEN.hideFields, hero: ['city'] },
  extraFields: {
    ...GARDEN.extraFields,
    hero: [field('line2', 'Second line at the top', 60), field('line3', 'Third line at the top', 60), ...GARDEN.extraFields.hero],
    photos: [field('kicker', 'Small line above the title')],
  },
  extraItemFields: GARDEN.extraItemFields,

  // primary: names; umber: photo page; olive: events; reply: RSVP
  palettes: {
    sunflower: { ...base, label: 'Sunflower Brown', primary: '#5A2C16', deep: '#705915', band: '#5A2C16', text: '#5A2C16', soft: '#7D553E', muted: '#7D553E', umber: '#735C2A', amber: '#D48825', olive: '#8A6E1E', reply: '#5C0A14' },
    meadow: { ...base, label: 'Meadow Green', primary: '#3F4A1E', deep: '#4B5722', band: '#3F4A1E', text: '#3F4A1E', soft: '#66703F', muted: '#66703F', umber: '#5B6630', amber: '#C07F22', olive: '#66752C', reply: '#3F4A1E' },
    berry: { ...base, label: 'Harvest Berry', primary: '#6A1F2B', deep: '#6A1F2B', band: '#6A1F2B', text: '#6A1F2B', soft: '#8C4B54', muted: '#8C4B54', umber: '#7F3540', amber: '#C8762A', olive: '#8C3441', reply: '#6A1F2B' },
  },
  backgrounds: { sunflower: { label: 'Sunflower Artwork', pattern: 'plain', thumb: `${ART}/hero-first-frame-mobile.webp` } },
  fontPairs: ['sunflower', ...OTHER_FONTS],

  defaultTheme: { palette: 'sunflower', background: 'sunflower', fontPair: 'sunflower' },
  defaultMusic: { trackId: 'golden-hour', enabled: false },
  defaultOrder: GARDEN.defaultOrder,

  defaults: {
    ...GARDEN.defaults,
    hero: { kicker: 'TOGETHER WITH THEIR FAMILIES', line2: 'WE INVITE YOU TO CELEBRATE', line3: 'THE WEDDING OF', name1: 'Rohan', joiner: '&', name2: 'Anaya', tagline: 'ARE GETTING MARRIED', date: '2027-11-28', time: '09:00', timeNote: '', place: 'The Leela Palace', placeCity: 'New Delhi' },
    photos: {
      kicker: 'OUR MOMENTS',
      title: 'Captured Love',
      subtitle: '',
      cards: [
        { src: '', caption: '"In your arms, I have found my forever home."' },
        { src: '', caption: '"Every love story is beautiful, but ours is my favorite."' },
        { src: '', caption: '"Two hearts, one soul, a lifetime of beautiful moments."' },
      ],
    },
    welcome: { title: 'Our story, our journey,', title2: 'ours forever', message: '' },
  },
}

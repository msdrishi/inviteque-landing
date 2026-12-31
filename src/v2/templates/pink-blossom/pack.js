// V2 version of "Pink Blossom". Same artwork, texts and sizes as src/templates/pink-blossom.
import { area, field, kicker, OTHER_FONTS, RSVP_FIELDS, VENUE_FIELDS } from '../shared/packDefaults.js'

const ART = '/assets/templates/pinkblossom'

const ICONS = [
  { value: '', label: 'Automatic' },
  { value: 'haldi', label: 'Haldi bowl' },
  { value: 'mehendi', label: 'Mehendi' },
  { value: 'rings', label: 'Rings' },
  { value: 'mandap', label: 'Mandap' },
  { value: 'toast', label: 'Glasses' },
]

const base = {
  bg: '#FAF3E4',
  surface: '#FBF6ED',
  accent: '#B8963E',
  light: '#FAF3E4',
  onPrimary: '#FAF3E4',
  text: '#4A6741',
  muted: '#4A6741',
  leaf: '#2E4427',
  footerTheme: 'default',
}

export const PINK_BLOSSOM = {
  id: 'pink-blossom',
  engine: 'v2',
  name: 'Pink Blossom',
  price: 2499,
  skin: 'pink-blossom',

  art: {
    first: [`${ART}/PinkBlossom-envelope-poster.webp`, `${ART}/PinkBlossom-hero-mobile.webp`],
    film: `${ART}/PinkBlossom-envelope.mp4`,
    poster: `${ART}/PinkBlossom-envelope-poster.webp`,
    hero: `${ART}/PinkBlossom-hero-mobile.webp`,
    plain: `${ART}/PinkBlossom-light-background.webp`,
    painted: `${ART}/PinkBlossom-background-mobile.webp`,
    venue: `${ART}/PinkBlossom-venue-mobile.webp`,
    countdown: `${ART}/PinkBlossom-countdown-mobile.webp`,
    ornament: `${ART}/Ivory Floral Tassel Ornament.webp`,
    arrow: '/assets/templates/royal-heritage/arrow.webp',
    samples: [1, 2, 3].map((n) => `/assets/templates/royal-heirloom/photo-${n}.webp`),
    side: '#F3E5EC',
  },

  variants: { opener: [{ id: 'lotus', label: 'Lotus Envelope' }], hero: [{ id: 'lotus', label: 'Lotus Garden' }] },

  hideFields: {
    opener: ['monogram', 'invitedLine', 'guestLine'],
    hero: ['city', 'tagline'],
    photos: ['subtitle'],
    venue: ['showMap', 'note', 'photo'],
    schedule: ['subtitle', 'dress'],
    calendar: ['note'],
  },
  extraFields: {
    hero: [area('motto', 'Lines under the names', 80), field('timeNote', 'Words after the time', 40), field('place', 'Venue name under the date'), field('placeCity', 'City under the venue', 60)],
    welcome: [field('mark', 'Symbol after the title', 4), field('pullText', 'Words on the cord', 24)],
    venue: [field('subtitle', 'Line below the title', 120), field('label', 'Small line above the venue name', 40), ...VENUE_FIELDS],
    schedule: [kicker],
    calendar: [kicker],
    rsvp: RSVP_FIELDS,
  },
  extraItemFields: { photos: [area('note', 'A few words', 120)], schedule: [{ key: 'icon', label: 'Picture', type: 'select', options: ICONS }] },

  palettes: {
    blossom: { ...base, label: 'Lotus Pink', primary: '#C8195E', deep: '#8B1848', band: '#C8195E' },
    plum: { ...base, label: 'Royal Plum', primary: '#7A2E6E', deep: '#521C4A', band: '#7A2E6E' },
    leafy: { ...base, label: 'Lotus Leaf', primary: '#2F6B45', deep: '#1D4A2E', band: '#2F6B45' },
  },
  backgrounds: { blossom: { label: 'Lotus Artwork', pattern: 'plain', thumb: `${ART}/PinkBlossom-hero-mobile.webp` } },
  fontPairs: ['blossom', ...OTHER_FONTS],

  defaultTheme: { palette: 'blossom', background: 'blossom', fontPair: 'blossom' },
  defaultMusic: { trackId: 'thousand-years', enabled: true },
  defaultOrder: ['opener', 'hero', 'photos', 'welcome', 'schedule', 'venue', 'calendar', 'rsvp', 'countdown'],

  defaults: {
    opener: { buttonText: 'Tap to Open' },
    hero: {
      kicker: 'TOGETHER WITH\nOUR FAMILIES',
      name1: 'Rohan',
      joiner: '&',
      name2: 'Anaya',
      motto: 'TWO HEARTS\nONE BEAUTIFUL JOURNEY',
      date: '2027-11-28',
      time: '09:00',
      timeNote: 'ONWARDS',
      place: 'The Leela Palace',
      placeCity: 'New Delhi',
    },
    photos: {
      title: 'OUR STORY',
      cards: [
        { src: '', caption: 'Where It Began', note: '' },
        { src: '', caption: 'A Timeless Promise', note: '' },
        { src: '', caption: 'Forever & Always', note: '' },
      ],
    },
    welcome: {
      title: 'Welcome',
      mark: '♡',
      pullText: 'PULL DOWN',
      message: 'Your presence adds warmth and joy to our special day. We are truly delighted to have you with us as we begin this beautiful new chapter together.',
      signoff: '',
    },
    schedule: {
      kicker: 'TIMELINE OF EVENTS',
      title: 'WEDDING SCHEDULE',
      events: [
        { name: 'Haldi Ceremony', date: '', time: '11:00', venue: '', note: '', icon: '' },
        { name: 'Wedding Vows', date: '', time: '16:00', venue: '', note: '', icon: '' },
        { name: 'Grand Reception', date: '', time: '19:00', venue: '', note: '', icon: '' },
      ],
    },
    venue: {
      kicker: 'WHERE WE UNITE',
      title: 'OUR VENUE',
      subtitle: 'A royal architectural heritage where our vows will be celebrated.',
      label: 'CELEBRATION VENUE & DIRECTIONS',
      name: 'The Leela Palace',
      address: 'Diplomatic Enclave, Chanakyapuri, New Delhi, Delhi 110021',
      mapLink: '',
      scanText: 'Scan to Navigate',
      buttonText: 'GET DIRECTIONS',
    },
    calendar: { kicker: 'MARK YOUR CALENDAR', title: 'THE DATE', date: '' },
    rsvp: { kicker: 'SAVE THE DATE', title: "We'd love to celebrate with you", subtitle: 'Please let us know if you will be able to join our celebration.', deadline: '' },
    countdown: { title: 'THE COUNTDOWN BEGINS', date: '', time: '', doneMessage: 'The celebrations have begun!' },
    note: { title: 'A LITTLE NOTE', text: 'Write anything here: dress code, gift wishes, travel tips or a few lines from your heart.' },
  },
}

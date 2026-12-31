// V2 version of "Rajasthani Vows". Same artwork, texts and sizes as src/templates/rajasthani-vows.
import { area, field, iconField, kicker, OTHER_FONTS, RSVP_FIELDS, VENUE_FIELDS } from '../shared/packDefaults.js'

const ART = '/assets/templates/rajestani-vows'

const base = {
  bg: '#FAF6EE',
  surface: '#FAF5EB',
  accent: '#C59A4E',
  light: '#FFFDFA',
  onPrimary: '#FAF6EE',
  footerTheme: 'rajasthani',
}

export const RAJASTHANI_VOWS = {
  id: 'rajasthani-vows',
  engine: 'v2',
  name: 'Rajasthani Vows',
  price: 2499,
  skin: 'rajasthani-vows',

  art: {
    first: [`${ART}/cover-first-frame.webp`, `${ART}/hero-mobile.webp`],
    film: `${ART}/rajastani-cover-opening.mp4`,
    poster: `${ART}/cover-first-frame.webp`,
    hero: `${ART}/hero-mobile.webp`,
    ganesha: `${ART}/ganesha-logo.webp`,
    welcome: `${ART}/welcome-mobile.webp`,
    plain: `${ART}/background-general.webp`,
    venue: `${ART}/venue-mobile.webp`,
    countdown: `${ART}/countdown-mobile.webp`,
    samples: [1, 2, 3].map((n) => `${ART}/photo-${n}.webp`),
    side: '#F1E7D6',
  },

  variants: { opener: [{ id: 'haveli', label: 'Royal Haveli' }], hero: [{ id: 'umbrellas', label: 'Royal Umbrellas' }] },

  hideFields: {
    opener: ['monogram', 'invitedLine'],
    hero: ['kicker', 'city'],
    welcome: ['signoff'],
    venue: ['showMap', 'note', 'photo'],
    schedule: ['dress'],
  },
  extraFields: {
    hero: [field('timeNote', 'Words after the time', 30), field('place', 'Venue name under the date'), area('address', 'Address under the date', 160), field('scrollText', 'Scroll hint', 20)],
    photos: [kicker, field('signature', 'Line below the photos', 40), { ...field('dateLine', 'Date below the photos', 30), help: 'Leave empty to show the main date.' }],
    welcome: [kicker],
    venue: VENUE_FIELDS,
    schedule: [kicker],
    countdown: [kicker],
    rsvp: RSVP_FIELDS,
  },
  extraItemFields: { photos: [field('tag', 'Small line above the caption', 30)], schedule: [iconField] },

  palettes: {
    ruby: { ...base, label: 'Royal Ruby', primary: '#7A1228', muted: '#8A1D33', text: '#7A1228', deep: '#54121B', band: '#7A1228', bronze: '#A87B32' },
    indigo: { ...base, label: 'Jodhpur Indigo', primary: '#1F3A68', muted: '#345184', text: '#1F3A68', deep: '#142747', band: '#1F3A68', bronze: '#9A7230' },
    emerald: { ...base, label: 'Udaipur Emerald', primary: '#175243', muted: '#2B6A59', text: '#175243', deep: '#0E382D', band: '#175243', bronze: '#9A7230' },
  },
  backgrounds: { haveli: { label: 'Haveli Artwork', pattern: 'plain', thumb: `${ART}/hero-mobile.webp` } },
  fontPairs: ['rajasthani', ...OTHER_FONTS],

  defaultTheme: { palette: 'ruby', background: 'haveli', fontPair: 'rajasthani' },
  defaultMusic: { trackId: 'thousand-years', enabled: true },
  defaultOrder: ['opener', 'hero', 'welcome', 'photos', 'schedule', 'venue', 'rsvp', 'countdown'],

  defaults: {
    opener: { buttonText: 'Tap to Open', guestLine: 'A Royal Invitation' },
    hero: {
      name1: 'Abhishek',
      joiner: 'and',
      name2: 'Kanika',
      tagline: 'ARE GETTING MARRIED',
      date: '2027-12-18',
      time: '09:00',
      timeNote: '- 10:30 AM',
      place: 'The Leela Palace',
      address: 'Chanakyapuri, New Delhi',
      scrollText: 'Scroll Down',
    },
    welcome: {
      kicker: 'Welcome',
      title: 'DEAR FRIENDS & FAMILY,',
      message: 'Your presence is a cherished part of our celebration.\nJoin us as we gather with love, laughter, and blessings to celebrate the beginning of our beautiful journey together.',
    },
    photos: {
      kicker: 'CHAPTERS OF LOVE',
      title: 'OUR MOMENTS',
      subtitle: 'Cherished moments from our pre-wedding journey.',
      cards: [
        { src: '', tag: 'MOMENT 01', caption: 'Where It Began' },
        { src: '', tag: 'MOMENT 02', caption: 'A Timeless Promise' },
        { src: '', tag: 'MOMENT 03', caption: 'Forever & Always' },
      ],
      signature: 'Forever in Love',
      dateLine: '',
    },
    schedule: {
      kicker: 'TIMELINE OF EVENTS',
      title: 'WEDDING SCHEDULE',
      subtitle: 'Follow the rhythm of our sacred moments and festivities.',
      events: [
        { name: 'Haldi & Phoolon Ki Holi', date: '2027-12-18', time: '10:30', venue: '', note: '', icon: 'bouquet' },
        { name: 'Varmala & Ring Ceremony', date: '2027-12-18', time: '16:30', venue: '', note: '', icon: 'rings' },
        { name: 'Welcome Cocktails & Sangeet', date: '2027-12-18', time: '19:30', venue: '', note: '', icon: 'drinks' },
        { name: 'Grand Royal Feast & Dinner', date: '2027-12-18', time: '21:30', venue: '', note: '', icon: 'dinner' },
      ],
    },
    venue: {
      kicker: 'CELEBRATION VENUE',
      title: 'THE VENUE',
      name: 'The Leela Palace',
      address: 'Diplomatic Enclave, Chanakyapuri\nNew Delhi, Delhi 110021',
      mapLink: '',
      scanText: 'Scan for Location',
      buttonText: 'Get Directions',
    },
    rsvp: { kicker: 'SAVE THE DATE', title: "We'd love to celebrate with you", subtitle: 'Please let us know if you will be able to join our celebration.', deadline: '' },
    countdown: { kicker: 'COUNTING DOWN TO', title: 'THE BIG DAY', date: '', time: '', doneMessage: 'The celebrations have begun!' },
    note: { title: 'A LITTLE NOTE', text: 'Write anything here: dress code, gift wishes, travel tips or a few lines from your heart.' },
  },
}

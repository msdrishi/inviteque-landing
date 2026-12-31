// V2 version of "Royal Heritage". Same artwork, texts and sizes as src/pages/TemplateRoyalHeritage.jsx.
import { area, field, iconField, kicker, OTHER_FONTS, RSVP_FIELDS, VENUE_FIELDS } from '../shared/packDefaults.js'

const ART = '/assets/templates/royal-heritage'

const base = {
  bg: '#F9F5EC',
  surface: '#F9F5EC',
  accent: '#D4AF37',
  light: '#FFFDF8',
  onPrimary: '#F9F5EC',
  text: '#4A3E20',
  muted: '#4A3E20',
  cream: '#F7E8D2',
  footerTheme: 'default',
}

export const ROYAL_HERITAGE = {
  id: 'royal-heritage',
  engine: 'v2',
  name: 'Royal Heritage',
  price: 2499,
  skin: 'royal-heritage',

  art: {
    first: [`${ART}/entrance-video-frame.webp`, `${ART}/hero-mobile.webp`],
    film: `${ART}/cover-video.mp4`,
    poster: `${ART}/entrance-video-frame.webp`,
    hero: `${ART}/hero-mobile.webp`,
    welcome: `${ART}/welcome-section-mobile.webp`,
    venue: `${ART}/venue-mobile.webp`,
    calendar: `${ART}/calender-mobile.webp`,
    countdown: `${ART}/countdown-mobile.webp`,
    arrow: `${ART}/arrow.webp`,
    samples: [1, 2, 3].map((n) => `/assets/templates/royal-heirloom/photo-${n}.webp`),
    side: '#EFE7D6',
  },

  variants: { opener: [{ id: 'gate', label: 'Heritage Gate' }], hero: [{ id: 'palace', label: 'Heritage Palace' }] },

  hideFields: {
    opener: ['monogram', 'invitedLine', 'guestLine'],
    hero: ['city'],
    photos: ['subtitle'],
    venue: ['showMap', 'note', 'photo'],
    schedule: ['subtitle', 'dress'],
    calendar: ['note'],
  },
  extraFields: {
    hero: [field('place', 'Venue name under the date'), area('address', 'Address under the date', 160), { ...field('hashtag', 'Hashtag', 40), help: 'Leave empty to use your names.' }],
    welcome: [field('mark', 'Symbol after the title', 4)],
    venue: [field('subtitle', 'Line below the title', 120), field('label', 'Small line above the venue name', 40), ...VENUE_FIELDS],
    schedule: [kicker],
    calendar: [kicker],
    rsvp: RSVP_FIELDS,
  },
  extraItemFields: { photos: [area('note', 'A few words', 120)], schedule: [iconField] },

  palettes: {
    maroon: { ...base, label: 'Heritage Maroon', primary: '#8A202A', deep: '#6B1821', band: '#8A202A', ink: '#4A2810', gold: '#F5D78E' },
    navy: { ...base, label: 'Midnight Navy', primary: '#23395F', deep: '#162543', band: '#23395F', ink: '#23395F', gold: '#F5E3B5' },
    forest: { ...base, label: 'Forest Court', primary: '#2C5140', deep: '#1B372A', band: '#2C5140', ink: '#2C5140', gold: '#F5E3B5' },
  },
  backgrounds: { heritage: { label: 'Heritage Artwork', pattern: 'plain', thumb: `${ART}/hero-mobile.webp` } },
  fontPairs: ['heritage', ...OTHER_FONTS],

  defaultTheme: { palette: 'maroon', background: 'heritage', fontPair: 'heritage' },
  defaultMusic: { trackId: 'thousand-years', enabled: true },
  defaultOrder: ['opener', 'hero', 'photos', 'welcome', 'schedule', 'venue', 'calendar', 'rsvp', 'countdown'],

  defaults: {
    opener: { buttonText: 'Tap to Open' },
    hero: {
      kicker: 'WEDDING INVITATION',
      name1: 'Rohan',
      joiner: '&',
      name2: 'Anaya',
      tagline: 'TOGETHER WITH THEIR FAMILIES INVITE YOU TO THEIR WEDDING CELEBRATION',
      date: '2027-11-28',
      time: '09:00',
      place: 'The Leela Palace',
      address: 'Diplomatic Enclave, Chanakyapuri, New Delhi, Delhi 110021',
      hashtag: '',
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
      message: 'Your presence adds warmth and joy to our special day. We are truly delighted to have you with us as we begin this beautiful new chapter together.',
      signoff: '',
    },
    schedule: {
      kicker: 'TIMELINE OF EVENTS',
      title: 'WEDDING SCHEDULE',
      events: [
        { name: 'Haldi Ceremony', date: '', time: '11:00', venue: '', note: '', icon: 'bouquet' },
        { name: 'Wedding Vows', date: '', time: '16:00', venue: '', note: '', icon: 'camera' },
        { name: 'Grand Reception', date: '', time: '19:00', venue: '', note: '', icon: 'rings' },
      ],
    },
    venue: {
      kicker: 'WHERE WE UNITE',
      title: 'OUR VENUE',
      subtitle: 'A royal architectural heritage where our vows will be celebrated.',
      label: 'CELEBRATION VENUE',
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

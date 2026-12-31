// V2 version of "Southern Serenade". Same artwork, texts and sizes as src/templates/southern-serenade.
import { field, kicker, OTHER_FONTS, RSVP_FIELDS, VENUE_FIELDS } from '../shared/packDefaults.js'

const ART = '/assets/templates/southern-serenade'

const base = {
  bg: '#F8F3EA',
  surface: '#FAF4EB',
  accent: '#C5A059',
  light: '#FDFBF7',
  onPrimary: '#FDFBF7',
  text: '#352520',
  rose: '#8A2230',
  footerTheme: 'traditional',
}

export const SOUTHERN_SERENADE = {
  id: 'southern-serenade',
  engine: 'v2',
  name: 'Southern Serenade',
  price: 2499,
  skin: 'southern-serenade',

  art: {
    first: [`${ART}/envelope-poster.webp`, `${ART}/hero-mobile.webp`],
    film: `${ART}/cover-video.mp4`,
    poster: `${ART}/envelope-poster.webp`,
    hero: `${ART}/hero-mobile.webp`,
    welcome: `${ART}/welcome-tray.webp`,
    plain: `${ART}/plain-bg.webp`,
    venue: `${ART}/venue-mobile.webp`,
    countdown: `${ART}/countdown-mobile.webp`,
    petal: '/assets/decorations/midnight-waltz-rosePetal.webp',
    samples: [1, 2, 3].map((n) => `/assets/templates/midnight-waltz/sample-photo-${n}.webp`),
    side: '#EBDCB9', // colour beside the invite on a computer
  },

  variants: { opener: [{ id: 'envelope', label: 'Lotus Envelope' }], hero: [{ id: 'temple', label: 'Temple Artwork' }] },

  hideFields: {
    opener: ['monogram', 'invitedLine', 'guestLine'],
    welcome: ['signoff'],
    venue: ['title', 'showMap', 'note', 'photo'],
    schedule: ['subtitle', 'dress'],
  },
  extraFields: {
    hero: [field('timeNote', 'Words after the time', 30), field('place', 'Venue name under the date'), field('scrollText', 'Scroll hint', 20)],
    photos: [kicker],
    welcome: [kicker, field('closing', 'Closing line', 80)],
    venue: [field('city', 'City line', 100), ...VENUE_FIELDS],
    schedule: [kicker],
    countdown: [kicker],
    rsvp: RSVP_FIELDS,
  },

  extraItemFields: { photos: [field('caption', 'Caption', 80)] },

  palettes: {
    temple: { ...base, label: 'Temple Maroon', primary: '#731924', muted: '#8B6834', deep: '#4A0F17', band: '#731924' },
    peacock: { ...base, label: 'Peacock Teal', primary: '#0F4C4F', muted: '#7C6434', deep: '#0A3234', band: '#0F4C4F' },
    plum: { ...base, label: 'Silk Plum', primary: '#5A1E4B', muted: '#86643A', deep: '#3A1230', band: '#5A1E4B' },
  },
  backgrounds: { temple: { label: 'Temple Artwork', pattern: 'plain', thumb: `${ART}/hero-mobile.webp` } },
  fontPairs: ['southern', ...OTHER_FONTS],

  defaultTheme: { palette: 'temple', background: 'temple', fontPair: 'southern' },
  defaultMusic: { trackId: 'temple-bgm', enabled: true },
  defaultOrder: ['opener', 'hero', 'photos', 'welcome', 'venue', 'schedule', 'rsvp', 'countdown'],

  defaults: {
    opener: { buttonText: 'TAP TO OPEN' },
    hero: {
      kicker: 'THE WEDDING OF',
      name1: 'Abhishek',
      joiner: '&',
      name2: 'Anaya',
      tagline: 'ARE GETTING MARRIED',
      date: '2027-11-26',
      time: '11:00',
      timeNote: 'ONWARDS',
      place: 'SRI NARAYANA VANAM',
      city: 'HYDERABAD, TELANGANA',
      scrollText: 'SCROLL',
    },
    photos: {
      kicker: 'OUR SACRED STORY',
      title: 'Moments in Time',
      subtitle: 'A few cherished moments holding a lifetime of sacred devotion and joy.',
      cards: [
        { src: '', caption: '"In your arms, I have found my sacred home."' },
        { src: '', caption: '"Two souls united by destiny and blessed by traditions."' },
        { src: '', caption: '"A timeless journey of love, laughter, and sacred vows."' },
      ],
    },
    welcome: {
      kicker: 'AUSPICIOUS INVITATION',
      title: 'Dear Friends & Family',
      message:
        'With the divine blessings of the Almighty and our ancestors, we cordially invite you and your family to celebrate the auspicious union of our children. Your presence and heartfelt blessings will make this sacred occasion truly memorable.',
      closing: 'JOIN US IN CELEBRATION & BLESSINGS',
    },
    venue: {
      kicker: 'CELEBRATION VENUE',
      name: 'SRI NARAYANA VANAM',
      address: 'Sri Narayana Vanam Mahal, Financial District',
      city: 'Gachibowli, Hyderabad, Telangana',
      mapLink: '',
      scanText: 'SCAN FOR LOCATION',
      buttonText: 'GET DIRECTIONS',
    },
    schedule: {
      kicker: 'TIMELINE OF EVENTS',
      title: 'Wedding Schedule',
      events: [
        { name: 'Haldi Ceremony', date: '2027-11-25', time: '10:00', venue: '', note: 'Auspicious turmeric ceremony filled with love and familial warmth.' },
        { name: 'Wedding Ceremony', date: '2027-11-26', time: '11:00', venue: '', note: 'The sacred hour of Mangalya Dharana and the Seven Sacred Steps.' },
        { name: 'Grand Reception', date: '2027-11-26', time: '19:00', venue: '', note: 'An evening of celebration with loved ones, dinner, and blessings.' },
      ],
    },
    countdown: { kicker: 'AWAITING THE SACRED UNION', title: 'Counting Down The Days', date: '', time: '', doneMessage: 'Our sacred journey has begun. Thank you for your blessings.' },
    rsvp: { kicker: 'SAVE THE DATE', title: "WE'D LOVE TO CELEBRATE WITH YOU", subtitle: 'Please let us know if you will be able to join our celebration.', deadline: '' },
    note: { title: 'A Little Note', text: 'Write anything here: dress code, gift wishes, travel tips or a few lines from your heart.' },
  },
}

// V2 version of "Royal Heirloom". Same artwork, texts and sizes as src/pages/TemplateRoyalHeirloom.jsx.
import { area, field, iconField, kicker, OTHER_FONTS, RSVP_FIELDS, VENUE_FIELDS } from '../shared/packDefaults.js'

const ART = '/assets/templates/royal-heirloom'

const base = {
  bg: '#ECE3D1',
  surface: '#FAF5EB',
  paper: '#F6EBD8',
  accent: '#A87442',
  light: '#FFF6E5',
  onPrimary: '#F5D78E',
  footerTheme: 'royal',
}
const lineBelow = field('subtitle', 'Line below the title', 120)

export const ROYAL_HEIRLOOM = {
  id: 'royal-heirloom',
  engine: 'v2',
  name: 'Royal Heirloom',
  price: 2499,
  skin: 'royal-heirloom',

  art: {
    first: [`${ART}/cover-first-frame.webp`, `${ART}/hero-bg-mobile.webp`],
    film: `${ART}/cover-opening-video.MP4`,
    poster: `${ART}/cover-first-frame.webp`,
    hero: `${ART}/hero-bg-mobile.webp`,
    photos: `${ART}/our-photo.webp`,
    venue: `${ART}/location-bg.webp`,
    countdown: `${ART}/countdown-mobile.webp`,
    plane: `${ART}/aeroplane-savethedate.webp`,
    samples: [1, 2, 3].map((n) => `${ART}/photo-${n}.webp`),
    side: '#DCCFB6',
  },

  variants: { opener: [{ id: 'letter', label: 'Heirloom Cover' }], hero: [{ id: 'garden', label: 'Heirloom Garden' }] },

  hideFields: {
    opener: ['monogram', 'invitedLine', 'guestLine'],
    hero: ['city'],
    venue: ['showMap', 'note', 'photo'],
    schedule: ['dress'],
    calendar: ['note'],
  },
  extraFields: {
    hero: [area('address', 'Address under the date', 160), field('saveText', 'Handwritten line at the end', 40)],
    photos: [kicker, field('ending', 'Handwritten line below the photos', 40)],
    welcome: [kicker, lineBelow, field('paperTitle', 'Title on the paper', 40), field('row1', 'First line, left', 24), field('row1b', 'First line, right', 16), field('row2', 'Second line, left', 24), field('row2b', 'Second line, right', 16)],
    venue: [lineBelow, field('label', 'Small line above the venue name', 40), ...VENUE_FIELDS],
    schedule: [kicker],
    calendar: [kicker, lineBelow, area('address', 'Address on the calendar', 160)],
    rsvp: RSVP_FIELDS,
    countdown: [kicker, lineBelow],
  },
  extraItemFields: { photos: [field('note', 'Small line', 40)], schedule: [iconField] },

  // primary: titles; soft: small lines; mid: second texts; deep: dark side of buttons
  palettes: {
    walnut: { ...base, label: 'Royal Walnut', primary: '#4A2810', deep: '#6B3D1A', band: '#8C5329', text: '#6B4734', soft: '#8C5D38', muted: '#8C5D38', mid: '#6B401D' },
    maroon: { ...base, label: 'Heirloom Maroon', primary: '#5E1A22', deep: '#5E1A22', band: '#8A2F38', text: '#6E3A3A', soft: '#97484A', muted: '#97484A', mid: '#7A2A32' },
    peacock: { ...base, label: 'Peacock Green', primary: '#1F4039', deep: '#1F4039', band: '#3C6A5D', text: '#3F5A50', soft: '#4F7768', muted: '#4F7768', mid: '#2F5A4D' },
  },
  backgrounds: { heirloom: { label: 'Heirloom Artwork', pattern: 'plain', thumb: `${ART}/hero-bg-mobile.webp` } },
  fontPairs: ['heirloom', ...OTHER_FONTS],

  defaultTheme: { palette: 'walnut', background: 'heirloom', fontPair: 'heirloom' },
  defaultMusic: { trackId: 'thousand-years', enabled: true },
  defaultOrder: ['opener', 'hero', 'welcome', 'photos', 'schedule', 'venue', 'calendar', 'rsvp', 'countdown'],

  defaults: {
    opener: { buttonText: 'Tap to Open' },
    hero: {
      kicker: 'WEDDING\nINVITATION',
      name1: 'Rohan',
      joiner: '&',
      name2: 'Ananya',
      tagline: 'TOGETHER WITH THEIR FAMILIES INVITE YOU TO THEIR WEDDING CELEBRATION',
      date: '2027-11-28',
      time: '09:00',
      address: 'Apollo Bunder, Colaba, Mumbai, Maharashtra 400001',
      saveText: 'Save the Date',
    },
    welcome: {
      kicker: 'HOW IT ALL BEGAN',
      title: 'OUR STORY',
      subtitle: 'Two souls, one destiny, and a journey written in the stars.',
      paperTitle: '** THE BEGINNING **',
      message: '“What started as an ordinary afternoon turned into a timeless bond. Through quiet shared laughter, heartfelt conversations over endless cups of chai, and unspoken understanding, we realized that home was never a place — it was each other.”',
      row1: 'ITEM: FOREVER',
      row1b: '100%',
      row2: 'STATUS: SOULMATES',
      row2b: 'CONFIRMED',
      signoff: '',
    },
    photos: {
      kicker: 'CHAPTERS OF LOVE',
      title: 'OUR MOMENTS',
      subtitle: 'Cherished moments from our pre-wedding journey.',
      cards: [
        { src: '', caption: 'Where It Began', note: 'MOMENT 01' },
        { src: '', caption: 'A Timeless Promise', note: 'MOMENT 02' },
        { src: '', caption: 'Forever & Always', note: 'MOMENT 03' },
      ],
      ending: 'Forever in Love',
    },
    schedule: {
      kicker: 'TIMELINE OF EVENTS',
      title: 'WEDDING SCHEDULE',
      subtitle: 'Follow the rhythm of our sacred moments and festivities.',
      events: [
        { name: 'Haldi & Phoolon Ki Holi', date: '', time: '10:30', venue: '', note: '', icon: 'bouquet' },
        { name: 'Royal Portrait Session', date: '', time: '13:00', venue: '', note: '', icon: 'camera' },
        { name: 'Varmala & Ring Ceremony', date: '', time: '16:30', venue: '', note: '', icon: 'rings' },
        { name: 'Welcome Cocktails & Sangeet', date: '', time: '19:00', venue: '', note: '', icon: 'drinks' },
        { name: 'Grand Royal Feast & Dinner', date: '', time: '21:00', venue: '', note: '', icon: 'dinner' },
      ],
    },
    venue: {
      kicker: 'WHERE WE UNITE',
      title: 'OUR VENUE',
      subtitle: 'A royal architectural heritage where our vows will be celebrated.',
      label: 'CELEBRATION VENUE',
      name: 'The Taj Mahal Palace',
      address: 'Apollo Bunder, Colaba, Mumbai, Maharashtra 400001',
      mapLink: '',
      scanText: 'Scan to Navigate',
      buttonText: 'Get Directions',
    },
    calendar: { kicker: 'MARK YOUR CALENDAR', title: 'THE DATE', subtitle: 'Save the auspicious date and celebrate our sacred matrimony.', date: '', address: 'Apollo Bunder, Colaba, Mumbai, Maharashtra 400001' },
    rsvp: { kicker: 'SAVE THE DATE', title: "We'd love to celebrate with you", subtitle: 'Please let us know if you will be able to join our celebration.', deadline: '' },
    countdown: { kicker: 'WAITING FOR THE BIG DAY', title: 'THE COUNTDOWN', subtitle: 'Counting down every moment until our eternal celebration.', date: '', time: '', doneMessage: 'The celebrations have begun!' },
    note: { title: 'A LITTLE NOTE', text: 'Write anything here: dress code, gift wishes, travel tips or a few lines from your heart.' },
  },
}

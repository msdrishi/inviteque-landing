// V2 version of "Modern Hearth" (house warming). Same artwork, texts and sizes as
// src/pages/TemplateModernHearth.jsx.
import { area, field, kicker, OTHER_FONTS, RSVP_FIELDS } from '../shared/packDefaults.js'

const ART = '/assets/templates/modern-hearth'

const base = {
  bg: '#FBF3DE',
  surface: '#FFFDF5',
  paper: '#FBF3DE',
  tint: '#F5E8C8',
  light: '#FFFDF5',
  onPrimary: '#FFFFFF',
}
const EMOJI = ['🏡', '🪔', '🍛', '🙏', '🎶', '☕', '🎉', '✦']

export const MODERN_HEARTH = {
  id: 'modernhearth',
  engine: 'v2',
  name: 'Modern Hearth',
  price: 1999,
  skin: 'modernhearth',
  nameJoin: ' · ', // function and house, not a couple
  occasion: '',

  art: {
    first: [`${ART}/hero-mobile.webp`, '/assets/decorations/hw1-ribbon.webp', '/assets/decorations/hw1-scissor.webp'],
    ribbon: '/assets/decorations/hw1-ribbon.webp',
    scissors: '/assets/decorations/hw1-scissor.webp',
    hero: `${ART}/hero-mobile.webp`,
    board: `${ART}/welcome-board.webp`, // welcome-house-warming.webp without its painted words
    venue: `${ART}/location-mobile.webp`,
    schedule: `${ART}/schedule-mobile.webp`,
    countdown: `${ART}/countdown-mobile.webp`,
    family: '/backgrounds/House Warming/family picture.webp',
    side: '#F1E4C4',
  },

  variants: {
    opener: [{ id: 'ribbon', label: 'Ribbon Cutting' }],
    hero: [{ id: 'home', label: 'New Home' }],
    welcome: [{ id: 'family', label: 'Message & Photo' }, { id: 'board', label: 'Welcome Board' }],
  },

  hideFields: {
    opener: ['monogram', 'guestLine'],
    hero: ['name1', 'joiner', 'name2', 'city'],
    welcome: ['signoff'],
    venue: ['showMap', 'note', 'photo'],
    schedule: ['subtitle', 'dress'],
  },
  extraFields: {
    opener: [field('title', 'Title', 40), area('hint', 'How to open it', 160), field('badge', 'Label on the scissors', 30)],
    hero: [field('name1', 'Function', 28), field('name2', 'House name', 28), area('address', 'Address under the date', 160)],
    welcome: [kicker, { key: 'photo', label: 'Photo (message page)', type: 'image' }, area('closing', 'Last lines (welcome board)', 160)],
    venue: [field('buttonText', 'Button text', 30)],
    schedule: [kicker],
    rsvp: RSVP_FIELDS,
    countdown: [kicker, field('subtitle', 'Line below the title', 120)],
  },
  extraItemFields: {
    schedule: [field('timeNote', 'Words after the time', 30), { key: 'icon', label: 'Picture', type: 'select', options: [{ value: '', label: 'Automatic' }, ...EMOJI.map((e) => ({ value: e, label: e }))] }],
  },

  // primary: titles; soft: small lines; accent: house name and pins; band: thin lines
  palettes: {
    hearth: { ...base, label: 'Hearth Brown', primary: '#6B351D', deep: '#6B351D', text: '#776653', soft: '#456B2B', muted: '#776653', accent: '#B77A16', band: '#D3A34A' },
    leaf: { ...base, label: 'Banana Leaf', primary: '#2F4F24', deep: '#2F4F24', text: '#5E6B4C', soft: '#A05A1C', muted: '#5E6B4C', accent: '#B77A16', band: '#B9A84E' },
    kumkum: { ...base, label: 'Kumkum Red', primary: '#7A1F1F', deep: '#7A1F1F', text: '#7A5A50', soft: '#8A5A12', muted: '#7A5A50', accent: '#C07A1A', band: '#D3A34A' },
  },
  backgrounds: { hearth: { label: 'Hearth Artwork', pattern: 'plain', thumb: `${ART}/hero-mobile.webp` } },
  fontPairs: ['hearth', ...OTHER_FONTS],

  defaultTheme: { palette: 'hearth', background: 'hearth', fontPair: 'hearth' },
  defaultMusic: { trackId: 'golden-hour', enabled: false },
  defaultOrder: [
    'opener',
    'hero',
    'welcome',
    {
      type: 'welcome',
      variant: 'board',
      content: {
        kicker: 'YOU ARE WARMLY\nINVITED TO OUR',
        title: 'House\nWarming',
        message: 'With great joy\nwe invite you and your family\nto bless our new home\nand be a part of our\nnew beginning.',
        closing: 'We look forward to\ncelebrating this special\noccasion with you.',
      },
    },
    'schedule',
    'venue',
    'rsvp',
    'countdown',
  ],

  defaults: {
    opener: {
      invitedLine: 'Welcome to our celebration',
      title: 'Sweet Home',
      hint: 'Drag the scissor from the bottom to the red bow in the center to cut the ribbon and enter',
      badge: 'DRAG OR TAP TO CUT',
      buttonText: '✂️ Tap to Cut Ribbon',
    },
    hero: {
      kicker: 'You are warmly invited to our',
      name1: 'House Warming',
      joiner: '·',
      name2: 'Karthik Nest',
      tagline: 'Please join us in celebrating our new home with love and blessings.',
      date: '2027-06-11',
      time: '09:00',
      address: 'Sunflower Layout, Bengaluru, KA',
    },
    welcome: {
      kicker: 'Welcome Message',
      title: 'Our Sweet Home',
      message: 'We are starting a new chapter of our lives in our dream home. We warmly welcome you to celebrate this auspicious occasion with us and shower us with your blessings as we step into our sweet new home.',
      photo: '',
      closing: '',
    },
    schedule: {
      kicker: 'Celebrating the Day',
      title: 'Housewarming Timings',
      events: [
        { name: 'Housewarming Ceremony', date: '', time: '09:00', timeNote: '– 10:30 AM', venue: '', note: '', icon: '' },
        { name: 'Food / Lunch / Dinner', date: '', time: '12:00', timeNote: 'onwards', venue: '', note: '', icon: '' },
      ],
    },
    venue: { title: 'Our Location', name: 'Karthik Nest', address: 'Sunflower Layout, Bengaluru, KA', mapLink: '', buttonText: '📍 Open in Maps' },
    rsvp: { kicker: 'SAVE THE DATE', title: "We'd love to celebrate with you", subtitle: 'Please let us know if you will be able to join our celebration.', deadline: '' },
    countdown: { kicker: 'Countdown', title: 'Event starts in', subtitle: 'Welcoming you to share our joy as we step into our new home.', date: '', time: '', doneMessage: 'Welcome to our new home!' },
    family: { title: 'Our Family', subtitle: 'With the blessings of our elders', side1Title: 'Hosted by', side1Text: 'Karthik & Family', side1Photo: '', side2Title: 'With blessings from', side2Text: 'Our parents and grandparents', side2Photo: '' },
    note: { title: 'A LITTLE NOTE', text: 'Write anything here: parking, what to bring, travel tips or a few lines from your heart.' },
  },
}

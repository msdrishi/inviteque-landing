// "Eternal Bloom" — the first V2 template pack.
//
// A template pack is NOT a page. It is a curated set of choices:
// palettes, backgrounds, font pairings, opener/hero variants and default copy.
// Customers only pick from what is listed here, so every invite stays on-design.
//
// BACKGROUNDS: no artwork yet. Each background is CSS-only for now. When the
// real artwork is ready, add `image: '/assets/v2/eternal-bloom/<file>.webp'`
// to a background (or add new ones) — no other code changes are needed.

export const ETERNAL_BLOOM = {
  id: 'eternal-bloom',
  engine: 'v2',
  name: 'Eternal Bloom',
  price: 2499,

  palettes: {
    ivory: {
      label: 'Ivory & Maroon',
      bg: '#FBF5EA',
      surface: '#FFFCF5',
      primary: '#7A1F2B',
      accent: '#B88A3E',
      text: '#3A2620',
      muted: '#8A6F62',
      light: '#FFFCF5',
      deep: '#4A0F18',
      band: '#7A1F2B',
      onPrimary: '#FFFCF5',
      footerTheme: 'rajasthani', // colour theme of the shared Inviteque footer
    },
    midnight: {
      label: 'Midnight Gold',
      bg: '#0F1A2E',
      surface: '#16233B',
      primary: '#E7C77A',
      accent: '#C9A24E',
      text: '#F4EBDD',
      muted: '#B7AE9E',
      light: '#FFF8EA',
      deep: '#080F1C',
      band: '#1C2C4A',
      onPrimary: '#0F1A2E',
      footerTheme: 'navy',
    },
    blush: {
      label: 'Blush Rose',
      bg: '#FCF0EE',
      surface: '#FFF9F8',
      primary: '#9C3B55',
      accent: '#C99A6B',
      text: '#432A30',
      muted: '#93727A',
      light: '#FFF9F8',
      deep: '#5E1D31',
      band: '#8A3149',
      onPrimary: '#FFF9F8',
      footerTheme: 'default',
    },
    sage: {
      label: 'Sage Garden',
      bg: '#F2F4EC',
      surface: '#FBFCF7',
      primary: '#41603F',
      accent: '#B49450',
      text: '#2C3628',
      muted: '#768270',
      light: '#FBFCF7',
      deep: '#243823',
      band: '#3A5638',
      onPrimary: '#FBFCF7',
      footerTheme: 'green',
    },
  },

  backgrounds: {
    silk: { label: 'Silk Glow', pattern: 'none' },
    mandala: { label: 'Mandala', pattern: 'mandala' },
    paisley: { label: 'Paisley Lattice', pattern: 'lattice' },
    plain: { label: 'Plain', pattern: 'plain' },
  },

  fontPairs: ['royal', 'classic', 'modern', 'editorial'],

  defaultTheme: { palette: 'ivory', background: 'silk', fontPair: 'royal' },
  defaultMusic: { trackId: 'temple-dawn', enabled: true },

  // The order a fresh invite starts with. Footer is not listed: it is always rendered.
  defaultOrder: ['opener', 'hero', 'story', 'photos', 'welcome', 'venue', 'schedule', 'calendar', 'countdown', 'rsvp'],

  defaults: {
    opener: {
      monogram: 'A & R',
      invitedLine: 'You are cordially invited',
      guestLine: 'to celebrate a love written in the stars',
      buttonText: 'Tap to open',
    },
    hero: {
      kicker: 'Together with their families',
      name1: 'Ananya',
      joiner: '&',
      name2: 'Rohan',
      date: '2027-02-14',
      time: '18:30',
      city: 'Udaipur, Rajasthan',
      tagline: 'request the honour of your presence as we begin our forever',
    },
    story: {
      title: 'Our Story',
      subtitle: 'Every love story is beautiful, but ours is our favourite',
      items: [
        { year: '2019', heading: 'First Hello', text: 'A shared umbrella on a rainy college evening turned into a conversation that never really ended.', photo: '' },
        { year: '2023', heading: 'The Question', text: 'Under a sky full of lanterns, with both families hiding behind the trees, he asked and she said yes.', photo: '' },
        { year: '2027', heading: 'Forever Begins', text: 'Now we begin the most beautiful chapter, and we want you right there with us.', photo: '' },
      ],
    },
    photos: {
      title: 'Moments',
      subtitle: 'Little snapshots of us',
      cards: [
        { src: '', caption: 'Where it began' },
        { src: '', caption: 'Our first trip' },
        { src: '', caption: 'The yes!' },
        { src: '', caption: 'Forever us' },
      ],
    },
    welcome: {
      title: 'Welcome',
      message:
        'With hearts full of joy, we welcome you to celebrate the union of our children. Your blessings, laughter and presence will make this celebration complete. We cannot wait to share these precious moments with each of you.',
      signoff: 'With love, the Sharma & Iyer families',
    },
    venue: {
      title: 'The Venue',
      name: 'The Lake Palace Gardens',
      address: 'Lake Pichola, Old City, Udaipur, Rajasthan 313001',
      mapLink: 'https://maps.google.com/?q=Lake+Pichola+Udaipur',
      showMap: 'yes',
      note: 'Valet parking available at the main gate',
      photo: '',
    },
    schedule: {
      title: 'Wedding Events',
      subtitle: 'Join us for every celebration',
      events: [
        { name: 'Haldi', date: '2027-02-12', time: '10:00', venue: 'Poolside Lawn', dress: 'Shades of yellow', note: '' },
        { name: 'Mehendi & Sangeet', date: '2027-02-13', time: '17:00', venue: 'Courtyard Pavilion', dress: 'Festive colours', note: '' },
        { name: 'Wedding', date: '2027-02-14', time: '18:30', venue: 'The Lake Palace Gardens', dress: 'Traditional', note: '' },
        { name: 'Reception', date: '2027-02-15', time: '19:30', venue: 'Grand Ballroom', dress: 'Black tie', note: '' },
      ],
    },
    calendar: { title: 'Save the Date', date: '', note: 'Mark your calendar — we would love to see you there' },
    countdown: { title: 'Counting down to forever', date: '', time: '', doneMessage: 'Just married! Thank you for celebrating with us.' },
    rsvp: { title: 'Will you join us?', subtitle: 'Kindly let us know if you can make it, so we can save you a seat.', deadline: '2027-01-31' },
    note: { title: 'A little note', text: 'Write anything here — dress code, gift wishes, travel tips or a few lines from your heart.' },
  },
}

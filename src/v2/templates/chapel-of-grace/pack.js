// "Chapel of Grace": Christian wedding pack (blue watercolour stripes, lilies, chapel).
//
// Artwork lives in public/backgrounds/chapel-of-grace. Each section picture is
// sliced: the top and bottom painted parts keep their natural size and only the
// empty paper between them stretches, so a section can grow with its content and
// the flowers are never distorted. `top` / `bottom` = % of the picture to keep.

const ART = '/backgrounds/chapel-of-grace'

const base = {
  bg: '#FCF5EF',
  surface: '#FFFEFC',
  accent: '#5F87BC',
  light: '#FFFFFF',
  onPrimary: '#FFFFFF',
  rose: '#C9506A',
  footerTheme: 'chapel',
}

export const CHAPEL_OF_GRACE = {
  id: 'chapel-of-grace',
  engine: 'v2',
  name: 'Chapel of Grace',
  price: 2999,
  rsvpIncluded: true, // one flat price, RSVP is never charged separately
  skin: 'chapel-of-grace', // own section designs, see ./sections.jsx

  art: {
    gate: `${ART}/tap-to-open.webp`,
    film: `${ART}/tap-to-open.mp4`,
    filmSwitch: 2.4, // second where the film is plain paper: gates (full screen) -> garden (hero size)
    backdrop: `${ART}/schedule.webp`,
    sections: {
      hero: { src: `${ART}/hero.webp`, top: 61, bottom: 34 },
      story: { src: `${ART}/story.webp`, top: 28, bottom: 58 },
      photos: { src: `${ART}/photos.webp`, top: 25, bottom: 25 },
      welcome: { src: `${ART}/welcome.webp`, top: 25, bottom: 20 },
      venue: { src: `${ART}/venue.webp`, top: 20, bottom: 41 },
      schedule: { src: `${ART}/schedule.webp`, top: 30, bottom: 30 },
      calendar: { src: `${ART}/welcome.webp`, top: 25, bottom: 20 },
      countdown: { src: `${ART}/countdown.webp`, top: 20, bottom: 48 },
      rsvp: { src: `${ART}/photos.webp`, top: 25, bottom: 25 },
    },
  },

  // Style choices in the editor for this pack (instead of the shared defaults).
  variants: {
    // The opening is a film, so there is no style to choose. If a phone refuses to
    // play it, the paper gatefold still steps in by itself (see Opener.jsx).
    opener: [{ id: 'gates', label: 'Garden Gates' }],
    hero: [{ id: 'chapel', label: 'Chapel Garden' }],
    schedule: [
      { id: 'zigzag', label: 'Left & Right' },
      { id: 'centre', label: 'Centred' },
      { id: 'list', label: 'Pictures Left' },
    ],
  },

  // Shared fields this design does not use, so the editor does not ask for them.
  hideFields: { opener: ['monogram', 'invitedLine', 'guestLine'], story: ['photo'] },

  palettes: {
    chapel: { ...base, label: 'Chapel Blue', primary: '#33475F', text: '#3A4A60', muted: '#5C6C82', deep: '#27394F', band: '#5F87BC' },
    lily: { ...base, label: 'Lily Pink', primary: '#A83F5B', text: '#46455A', muted: '#6B6678', deep: '#5B2438', band: '#A83F5B' },
    garden: { ...base, label: 'Garden Green', primary: '#3F5B3C', text: '#3C4A44', muted: '#5F6E64', deep: '#2B3F2A', band: '#3F5B3C' },
  },

  backgrounds: {
    garden: { label: 'Chapel Garden', pattern: 'plain', thumb: `${ART}/hero.webp` },
  },

  fontPairs: ['chapel', 'modern', 'classic', 'editorial'],

  defaultTheme: { palette: 'chapel', background: 'garden', fontPair: 'chapel' },
  defaultMusic: { trackId: 'chapel-morning', enabled: true },

  defaultOrder: ['opener', 'hero', 'story', 'photos', 'welcome', 'venue', 'schedule', 'calendar', 'countdown', 'rsvp'],

  defaults: {
    opener: {
      monogram: 'G & N',
      invitedLine: 'You are invited',
      guestLine: 'to celebrate our wedding',
      buttonText: 'Tap to open',
    },
    hero: {
      kicker: 'With joy, we invite you to celebrate our wedding',
      name1: 'Grace',
      joiner: '&',
      name2: 'Nathan',
      date: '2027-01-16',
      time: '11:00',
      city: 'Kochi, Kerala',
      tagline: 'Together in faith, hope and love',
    },
    story: {
      title: 'Our Story',
      subtitle: 'How God wrote it',
      items: [
        { year: '2020', heading: 'A Shared Hymnal', text: 'Two voices in the same choir, one missing hymn book, and a smile neither of us forgot.', photo: '' },
        { year: '2024', heading: 'The Question', text: 'On a quiet hill above the sea, with a prayer and a trembling hand, he asked. She said yes.', photo: '' },
        { year: '2027', heading: 'Before God & You', text: 'Now we make our promise at the altar, surrounded by the people we love most.', photo: '' },
      ],
    },
    photos: {
      title: 'Little Moments',
      subtitle: 'Swipe through our favourites',
      cards: [
        { src: '', caption: 'Where it began' },
        { src: '', caption: 'Sunday walks' },
        { src: '', caption: 'She said yes' },
        { src: '', caption: 'Forever us' },
      ],
    },
    welcome: {
      title: 'Welcome',
      message: 'We want you to be part of the beginning of our journey, and to make our day even more special.\n\nYour love and your prayers are the greatest gift of all.',
      signoff: 'Grace & Nathan',
    },
    venue: {
      title: 'The Church',
      name: 'St. Francis Church',
      address: 'Parade Ground Road, Fort Kochi, Kerala 682001',
      mapLink: 'https://maps.google.com/?q=St+Francis+Church+Fort+Kochi',
      showMap: 'yes',
      note: 'Please be seated by 10:45 AM',
      photo: '',
    },
    schedule: {
      title: 'Wedding Programme',
      subtitle: '',
      events: [
        { name: 'Arrival of Guests', date: '2027-01-16', time: '10:30', venue: 'Church Courtyard', dress: '', note: '' },
        { name: 'Holy Matrimony', date: '2027-01-16', time: '11:00', venue: 'St. Francis Church', dress: '', note: '' },
        { name: 'Toast & Lunch', date: '2027-01-16', time: '13:00', venue: 'The Garden Hall', dress: 'Pastels & florals', note: '' },
        { name: 'Send-off', date: '2027-01-16', time: '16:00', venue: 'Garden Gate', dress: '', note: '' },
      ],
    },
    calendar: { title: 'Save the Date', date: '', note: 'We cannot wait to see you there' },
    countdown: { title: 'Until We Say I Do', date: '', time: '', doneMessage: 'Just married! Thank you for celebrating with us.' },
    rsvp: { title: 'RSVP', subtitle: 'It will be a joy to have you with us', deadline: '' }, // no default date: it would pass, and guests would see it
    note: { title: 'A Little Note', text: 'Write anything here: a Bible verse, gift wishes, travel tips or a few lines from your heart.' },
  },
}

// The section registry: every section type is described ONCE here.
// The editor builds its forms from `fields`, the document rules come from
// `locked` / `pin` / `max`, and templates only supply styling + default copy.
//
// Adding a new section type later = one entry here + one component in
// render/sections + (optionally) default copy in a template pack.
//
// Field types: text, textarea, date, time, url, image, select, list
// `max` on text fields is a character limit.

export const SECTION_TYPES = {
  opener: {
    label: 'Tap to Open',
    icon: '✉️',
    description: 'The first screen guests see. Always shown.',
    locked: true,
    pin: 'first',
    max: 1,
    variants: [
      { id: 'envelope', label: 'Royal Envelope' },
      { id: 'doors', label: 'Palace Doors' },
      { id: 'curtain', label: 'Silk Curtains' },
    ],
    fields: [
      { key: 'monogram', label: 'Monogram / initials', type: 'text', max: 12, placeholder: 'A & R' },
      { key: 'invitedLine', label: 'Line above', type: 'text', max: 60 },
      { key: 'guestLine', label: 'Small line below', type: 'text', max: 80 },
      { key: 'buttonText', label: 'Button text', type: 'text', max: 24 },
    ],
  },

  hero: {
    label: 'Hero',
    icon: '💍',
    description: 'Couple names and the main date. Always shown.',
    locked: true,
    pin: 'second',
    max: 1,
    variants: [
      { id: 'arch', label: 'Temple Arch' },
      { id: 'classic', label: 'Monogram Classic' },
    ],
    fields: [
      { key: 'kicker', label: 'Top line', type: 'text', max: 60 },
      { key: 'name1', label: 'First name', type: 'text', max: 28 },
      { key: 'joiner', label: 'Joiner', type: 'text', max: 8 },
      { key: 'name2', label: 'Second name', type: 'text', max: 28 },
      { key: 'date', label: 'Main date', type: 'date', help: 'Used by the countdown and calendar too.' },
      { key: 'time', label: 'Time', type: 'time' },
      { key: 'city', label: 'City', type: 'text', max: 40 },
      { key: 'tagline', label: 'Tagline', type: 'textarea', max: 140 },
    ],
  },

  story: {
    label: 'Our Story',
    icon: '📖',
    description: 'A short timeline of how you met.',
    max: 1,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'subtitle', label: 'Subtitle', type: 'text', max: 80 },
      {
        key: 'items',
        label: 'Moments',
        type: 'list',
        maxItems: 6,
        itemLabel: 'Moment',
        newItem: { year: '', heading: 'A new chapter', text: '', photo: '' },
        itemFields: [
          { key: 'year', label: 'Year / label', type: 'text', max: 16 },
          { key: 'heading', label: 'Heading', type: 'text', max: 40 },
          { key: 'text', label: 'Text', type: 'textarea', max: 280 },
          { key: 'photo', label: 'Photo', type: 'image' },
        ],
      },
    ],
  },

  photos: {
    label: 'Photo Cards',
    icon: '📸',
    description: 'Swipeable polaroid-style photo cards.',
    max: 1,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'subtitle', label: 'Subtitle', type: 'text', max: 80 },
      {
        key: 'cards',
        label: 'Photos',
        type: 'list',
        maxItems: 10,
        itemLabel: 'Photo',
        newItem: { src: '', caption: '' },
        itemFields: [
          { key: 'src', label: 'Photo', type: 'image' },
          { key: 'caption', label: 'Caption', type: 'text', max: 40 },
        ],
      },
    ],
  },

  welcome: {
    label: 'Welcome Message',
    icon: '🙏',
    description: 'A warm note to friends and family.',
    max: 2,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'message', label: 'Message', type: 'textarea', max: 600 },
      { key: 'signoff', label: 'Signed by', type: 'text', max: 80 },
    ],
  },

  venue: {
    label: 'Venue',
    icon: '📍',
    description: 'Address, map and directions. Add one per venue.',
    max: 4,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'name', label: 'Venue name', type: 'text', max: 60 },
      { key: 'address', label: 'Address', type: 'textarea', max: 200 },
      { key: 'mapLink', label: 'Google Maps link', type: 'url', placeholder: 'https://maps.app.goo.gl/…' },
      {
        key: 'showMap',
        label: 'Show map preview',
        type: 'select',
        options: [
          { value: 'yes', label: 'Yes' },
          { value: 'no', label: 'No' },
        ],
      },
      { key: 'note', label: 'Note', type: 'text', max: 120 },
      { key: 'photo', label: 'Venue photo', type: 'image' },
    ],
  },

  schedule: {
    label: 'Schedule',
    icon: '🗓️',
    description: 'Any events: Haldi, Mehendi, Sangeet, Wedding, Reception…',
    max: 1,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'subtitle', label: 'Subtitle', type: 'text', max: 80 },
      {
        key: 'events',
        label: 'Events',
        type: 'list',
        maxItems: 12,
        itemLabel: 'Event',
        newItem: { name: 'New event', date: '', time: '', venue: '', dress: '', note: '' },
        itemFields: [
          { key: 'name', label: 'Event name', type: 'text', max: 40, suggestions: ['Engagement', 'Holy Matrimony', 'Church Service', 'Toast & Dinner', 'Send-off', 'Haldi', 'Mehendi', 'Sangeet', 'Cocktail', 'Muhurtham', 'Wedding', 'Pheras', 'Nikah', 'Reception', 'Housewarming', 'Puja'] },
          { key: 'date', label: 'Date', type: 'date' },
          { key: 'time', label: 'Time', type: 'time' },
          { key: 'venue', label: 'Venue', type: 'text', max: 80 },
          { key: 'dress', label: 'Dress code', type: 'text', max: 60 },
          { key: 'note', label: 'Note', type: 'text', max: 120 },
        ],
      },
    ],
  },

  calendar: {
    label: 'Calendar',
    icon: '📅',
    description: 'A month calendar with your date circled.',
    max: 1,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'date', label: 'Date (leave empty to use main date)', type: 'date' },
      { key: 'note', label: 'Note', type: 'text', max: 120 },
    ],
  },

  countdown: {
    label: 'Countdown',
    icon: '⏳',
    description: 'Live countdown to the big day.',
    max: 1,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'date', label: 'Date (leave empty to use main date)', type: 'date' },
      { key: 'time', label: 'Time', type: 'time' },
      { key: 'doneMessage', label: 'Message after the date', type: 'text', max: 80 },
    ],
  },

  rsvp: {
    label: 'RSVP',
    icon: '💌',
    description: 'Guests confirm attendance.',
    max: 1,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'subtitle', label: 'Subtitle', type: 'text', max: 140 },
      { key: 'deadline', label: 'Reply by', type: 'date' },
    ],
  },

  note: {
    label: 'Text Block',
    icon: '✍️',
    description: 'Any extra text: dress code, gifts, travel, a poem…',
    max: 6,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 50 },
      { key: 'text', label: 'Text', type: 'textarea', max: 800 },
    ],
  },
}

/** Style choices for a section: a pack can bring its own, otherwise the defaults above. */
export const getVariants = (type, pack) => pack?.variants?.[type] || SECTION_TYPES[type]?.variants || []

export const ADDABLE_TYPES = Object.entries(SECTION_TYPES)
  .filter(([, def]) => !def.locked)
  .map(([type]) => type)

export const getSectionDef = (type) => SECTION_TYPES[type] || null

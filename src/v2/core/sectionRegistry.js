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
    defaults: {
      title: 'Our Story',
      subtitle: 'How it all began',
      items: [
        { year: '2022', heading: 'We met', text: 'Tell your guests how you first met.', photo: '' },
        { year: '2024', heading: 'We grew closer', text: 'A trip, a promise, a favourite memory.', photo: '' },
        { year: '2027', heading: 'We said yes', text: 'And now we cannot wait to celebrate with you.', photo: '' },
      ],
    },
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
    defaults: { title: 'Our Moments', subtitle: '', cards: [{ src: '', caption: '' }, { src: '', caption: '' }, { src: '', caption: '' }] },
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
    defaults: { title: 'Save the Date', date: '', note: '' },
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

  reveal: {
    label: 'Scratch & Reveal',
    icon: '✨',
    description: 'Guests scratch a golden card to reveal your date.',
    max: 1,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'subtitle', label: 'Subtitle', type: 'text', max: 80 },
      { key: 'date', label: 'Date to reveal (leave empty to use main date)', type: 'date' },
      { key: 'message', label: 'Text under the date', type: 'text', max: 60 },
      { key: 'hint', label: 'Text on the scratch card', type: 'text', max: 30 },
    ],
    defaults: {
      title: 'A Little Surprise',
      subtitle: 'Scratch the card to find out when',
      date: '',
      message: 'Save the date!',
      hint: 'Scratch here',
    },
  },

  family: {
    label: 'Our Families',
    icon: '👨‍👩‍👧',
    description: 'Parents and families of the couple.',
    max: 1,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'subtitle', label: 'Subtitle', type: 'text', max: 100 },
      { key: 'side1Title', label: 'First family: heading', type: 'text', max: 40 },
      { key: 'side1Text', label: 'First family: names', type: 'textarea', max: 240 },
      { key: 'side1Photo', label: 'First family: photo', type: 'image' },
      { key: 'side2Title', label: 'Second family: heading', type: 'text', max: 40 },
      { key: 'side2Text', label: 'Second family: names', type: 'textarea', max: 240 },
      { key: 'side2Photo', label: 'Second family: photo', type: 'image' },
    ],
    defaults: {
      title: 'Our Families',
      subtitle: 'With the blessings of our parents and grandparents',
      side1Title: "The Bride's Family",
      side1Text: 'Daughter of\nMr. & Mrs. Sharma',
      side1Photo: '',
      side2Title: "The Groom's Family",
      side2Text: 'Son of\nMr. & Mrs. Iyer',
      side2Photo: '',
    },
  },

  video: {
    label: 'Video',
    icon: '🎬',
    description: 'Your pre-wedding film or a message, from YouTube.',
    max: 2,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'subtitle', label: 'Subtitle', type: 'text', max: 80 },
      { key: 'url', label: 'YouTube link', type: 'url', placeholder: 'https://youtu.be/…' },
    ],
    defaults: { title: 'Our Film', subtitle: 'A little glimpse of us', url: '' },
  },

  livestream: {
    label: 'Live Stream',
    icon: '📺',
    description: 'A link for guests who cannot attend in person.',
    max: 1,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'text', label: 'Message', type: 'textarea', max: 240 },
      { key: 'when', label: 'When it starts', type: 'text', max: 60, placeholder: '16 Jan, 11:00 AM IST' },
      { key: 'url', label: 'Stream link (YouTube, Zoom…)', type: 'url' },
      { key: 'buttonText', label: 'Button text', type: 'text', max: 24 },
    ],
    defaults: {
      title: 'Watch Live',
      text: 'Can’t be with us in person? Join the celebration from wherever you are.',
      when: '',
      url: '',
      buttonText: 'Join the live stream',
    },
  },

  registry: {
    label: 'Gifts & Blessings',
    icon: '🎁',
    description: 'Gift registry links or UPI for shagun.',
    max: 1,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'message', label: 'Message', type: 'textarea', max: 300 },
      { key: 'upiId', label: 'UPI ID (optional)', type: 'text', max: 60, placeholder: 'name@bank' },
      { key: 'upiName', label: 'Name on UPI', type: 'text', max: 60 },
      {
        key: 'items',
        label: 'Registry links',
        type: 'list',
        maxItems: 6,
        itemLabel: 'Link',
        newItem: { label: 'Our registry', url: '' },
        itemFields: [
          { key: 'label', label: 'Button text', type: 'text', max: 40 },
          { key: 'url', label: 'Link', type: 'url' },
        ],
      },
    ],
    defaults: {
      title: 'Gifts & Blessings',
      message: 'Your presence is the greatest gift. If you wish to bless us further, you can do so here.',
      upiId: '',
      upiName: '',
      items: [],
    },
  },

  travel: {
    label: 'Travel & Stay',
    icon: '🏨',
    description: 'Hotels, airport and transport details for guests.',
    max: 1,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'subtitle', label: 'Subtitle', type: 'text', max: 100 },
      {
        key: 'items',
        label: 'Places',
        type: 'list',
        maxItems: 8,
        itemLabel: 'Place',
        newItem: { name: 'New place', kind: '', details: '', link: '' },
        itemFields: [
          { key: 'name', label: 'Name', type: 'text', max: 60 },
          { key: 'kind', label: 'Type', type: 'text', max: 30, suggestions: ['Hotel', 'Airport', 'Railway station', 'Shuttle', 'Parking', 'Homestay'] },
          { key: 'details', label: 'Details', type: 'textarea', max: 200 },
          { key: 'link', label: 'Map or booking link', type: 'url' },
        ],
      },
    ],
    defaults: {
      title: 'Travel & Stay',
      subtitle: 'Everything you need to get here and rest well',
      items: [
        { name: 'Nearest airport', kind: 'Airport', details: 'About 40 minutes from the venue. We will arrange pick-ups — let us know your flight.', link: '' },
        { name: 'Guest hotel', kind: 'Hotel', details: 'Rooms are reserved for our guests. Mention our names when you book.', link: '' },
      ],
    },
  },

  faq: {
    label: 'FAQs',
    icon: '❓',
    description: 'Answers to what guests usually ask.',
    max: 1,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      {
        key: 'items',
        label: 'Questions',
        type: 'list',
        maxItems: 10,
        itemLabel: 'Question',
        newItem: { q: 'Your question?', a: '' },
        itemFields: [
          { key: 'q', label: 'Question', type: 'text', max: 100 },
          { key: 'a', label: 'Answer', type: 'textarea', max: 400 },
        ],
      },
    ],
    defaults: {
      title: 'Good to Know',
      items: [
        { q: 'What should I wear?', a: 'Traditional or festive wear. Check each event for its colour theme.' },
        { q: 'Can I bring my children?', a: 'Of course! Little ones are very welcome.' },
        { q: 'Is there parking at the venue?', a: 'Yes, free parking and valet are available at the main gate.' },
      ],
    },
  },

  hashtag: {
    label: 'Share the Moments',
    icon: '📷',
    description: 'Your wedding hashtag and a link for guests to upload photos.',
    max: 1,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'hashtag', label: 'Hashtag', type: 'text', max: 40, placeholder: '#AnanyaWedsRohan' },
      { key: 'text', label: 'Message', type: 'textarea', max: 200 },
      { key: 'uploadUrl', label: 'Photo upload link (Google Photos, Drive…)', type: 'url' },
      { key: 'instagramUrl', label: 'Instagram link', type: 'url' },
    ],
    defaults: {
      title: 'Share the Love',
      hashtag: '#ForeverTogether',
      text: 'Use our hashtag when you post, and share the photos you take with us.',
      uploadUrl: '',
      instagramUrl: '',
    },
  },

  contact: {
    label: 'Contact',
    icon: '📞',
    description: 'Who guests can call or WhatsApp with questions.',
    max: 1,
    fields: [
      { key: 'title', label: 'Title', type: 'text', max: 40 },
      { key: 'subtitle', label: 'Subtitle', type: 'text', max: 100 },
      {
        key: 'items',
        label: 'People',
        type: 'list',
        maxItems: 6,
        itemLabel: 'Person',
        newItem: { name: 'Name', role: '', phone: '' },
        itemFields: [
          { key: 'name', label: 'Name', type: 'text', max: 40 },
          { key: 'role', label: 'Role', type: 'text', max: 40, suggestions: ["Bride's brother", "Groom's sister", 'Wedding planner', 'Travel help'] },
          { key: 'phone', label: 'Phone (with country code)', type: 'text', max: 20, placeholder: '+91 98765 43210' },
        ],
      },
    ],
    defaults: {
      title: 'Need Help?',
      subtitle: 'Call or message us for anything',
      items: [{ name: 'Rahul', role: 'Travel & stay', phone: '' }],
    },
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

/** Fields the editor shows: the shared ones a pack uses, plus texts only its design has. */
export const getFields = (type, pack) => {
  const hidden = pack?.hideFields?.[type] || []
  const extraItems = pack?.extraItemFields?.[type] || []
  // A field with a known key replaces the shared one (a longer limit, another label).
  const withExtras = (fields) => [...fields.map((f) => extraItems.find((x) => x.key === f.key) || f), ...extraItems.filter((x) => !fields.some((f) => f.key === x.key))]
  return [
    ...(SECTION_TYPES[type]?.fields || []).filter((f) => !hidden.includes(f.key)).map((f) => (f.type === 'list' && extraItems.length ? { ...f, itemFields: withExtras(f.itemFields) } : f)),
    ...(pack?.extraFields?.[type] || []),
  ]
}

export const ADDABLE_TYPES = Object.entries(SECTION_TYPES)
  .filter(([, def]) => !def.locked)
  .map(([type]) => type)

export const getSectionDef = (type) => SECTION_TYPES[type] || null

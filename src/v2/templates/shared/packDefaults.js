// What every V2 version of a classic template has in common.

const text = (key, label, max = 60) => ({ key, label, type: 'text', max })
export const kicker = text('kicker', 'Small line above the title')
export const field = text
export const area = (key, label, max = 300) => ({ key, label, type: 'textarea', max })

/** Pairings a customer can switch to, after the template's own. */
export const OTHER_FONTS = ['royal', 'modern', 'editorial']

const ICONS = '/assets/templates/royal-heirloom/icons'
/** Pictures a schedule can show next to an event. Without a choice they follow each other in this order. */
export const EVENT_ICONS = [
  { value: 'bouquet', label: 'Bouquet', src: `${ICONS}/bouque.webp` },
  { value: 'camera', label: 'Camera', src: `${ICONS}/photo-session.webp` },
  { value: 'rings', label: 'Rings', src: `${ICONS}/engagement.webp` },
  { value: 'drinks', label: 'Drinks', src: `${ICONS}/drinks.webp` },
  { value: 'dinner', label: 'Dinner', src: `${ICONS}/dinner.webp` },
]
export const iconField = { key: 'icon', label: 'Picture', type: 'select', options: [{ value: '', label: 'Automatic' }, ...EVENT_ICONS] }
export const eventIcon = (event, i) => (EVENT_ICONS.find((x) => x.value === event.icon) || EVENT_ICONS[i % EVENT_ICONS.length]).src

export const RSVP_FIELDS = [kicker]
export const VENUE_FIELDS = [kicker, text('scanText', 'Text under the QR code', 40), text('buttonText', 'Button text', 30)]

// Aura of Elegance, Twilight Serenade and Everlasting Vows share their pages (garden.jsx).
export const GARDEN = {
  hideFields: { hero: ['city'], venue: ['showMap', 'note', 'photo'], schedule: ['subtitle', 'dress'], welcome: ['signoff'] },
  extraFields: {
    hero: [text('timeNote', 'Words after the time', 40), text('place', 'Venue name under the date', 80), text('placeCity', 'Rest of the address', 100)],
    welcome: [text('title2', 'Second line of the title', 40)],
    venue: VENUE_FIELDS.slice(1),
    schedule: [kicker],
    rsvp: RSVP_FIELDS,
  },
  extraItemFields: {
    photos: [{ key: 'caption', label: 'Caption', type: 'text', max: 80 }],
    schedule: [{ key: 'icon', label: 'Picture', type: 'select', options: [{ value: '', label: 'Automatic' }, { value: 'bowl', label: 'Haldi bowl' }, { value: 'rings', label: 'Rings' }, { value: 'dish', label: 'Dinner' }] }],
  },
  defaultOrder: ['opener', 'hero', 'photos', 'welcome', 'venue', 'schedule', 'rsvp', 'countdown'],
  defaults: {
    opener: { monogram: '', invitedLine: "You're invited", guestLine: '', buttonText: 'Tap to open' },
    schedule: {
      kicker: 'Celebrating the Moments',
      title: 'WEDDING SCHEDULE',
      events: [
        { name: 'Haldi Ceremony', date: '', time: '11:00', venue: '', note: '', icon: '' },
        { name: 'Wedding Vows', date: '', time: '16:00', venue: '', note: '', icon: '' },
        { name: 'Grand Reception', date: '', time: '19:00', venue: '', note: '', icon: '' },
      ],
    },
    venue: { title: 'OUR VENUE', name: 'The Leela Palace', address: 'The Leela Palace, Diplomatic Enclave, Chanakyapuri\nNew Delhi, Delhi 110021', mapLink: '', scanText: '', buttonText: '📍 Open in Maps' },
    rsvp: { kicker: 'SAVE THE DATE', title: "We'd love to celebrate with you", subtitle: 'Please let us know if you will be able to join our celebration.', deadline: '' },
    countdown: { title: 'COUNT DOWN', date: '', time: '', doneMessage: 'The celebrations have begun!' },
    note: { title: 'A LITTLE NOTE', text: 'Write anything here: dress code, gift wishes, travel tips or a few lines from your heart.' },
  },
}

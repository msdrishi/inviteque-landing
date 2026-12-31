// Kajal & Aditya — custom Pink Blossom invite. All customer text lives here.
import barat from './icons/barat.svg'
import haldi from './icons/haldi.svg'
import toast from './icons/toast.svg'
import varmala from './icons/varmala.svg'

export const kajalAditya = {
  pageTitle: 'Kajal & Aditya | Wedding Invitation',

  // Must match the code entered under Admin > Custom RSVP.
  code: 'KAJALADI',

  // Preview watermark: true shows it again.
  showWatermark: false,

  // The couple's own song.
  musicSrc: '/assets/templates/pinkblossom/kajal-and-aditya/navrai-manjhi.mp3',

  // Mantra from the couple's card, the rest from their final note.
  hero: {
    chants: ['श्री गणेशाय नमः', 'श्री मदनंत प्रसन्न'],
    invite: 'Together with our families, we warmly invite you\nto grace the auspicious wedding celebration of',
    brideParents: 'D/o Mrs. Ujwala and Mr. Ulhas Verencar',
    bride: 'Kajal',
    connector: 'with',
    groom: 'Aditya',
    groomParents: 'S/o Late Smt. Geeta and\nLate Shri. Umesh Kumar Singh',
  },

  date: {
    day: '11',
    ordinal: 'th',
    month: 'February',
    year: '2027',
    weekday: 'Thursday',
    // Countdown runs to the Varmala, 6:00 pm India time.
    countdownTo: '2027-02-11T18:00:00+05:30',
  },

  venue: {
    name: 'Lake Oasis',
    address: 'Near Pawna Lake, Lonavala',
    mapUrl: 'https://maps.app.goo.gl/8PkHfnpFnugQrnqr9?g_st=ic',
  },

  welcome: {
    title: 'Winter Always Turns to Spring',
    paragraphs: [
      'Some stories are written in the stars, some unfold over time, and some take us through seasons we never quite see coming.',
      'Ours has been a journey of love, laughter, lessons and growth, finding our own sweet way together. The cold gives way to warmth, the quiet makes way for new beginnings, and beautiful things find their way to us all over again.',
      'Join us as we celebrate love, togetherness and all the beautiful seasons that lie ahead.',
    ],
  },

  // The titles must match the event names under Admin > Custom RSVP.
  schedule: [
    { time: '10:30 AM', title: 'Shades of Sunshine', description: 'Haldi', iconSrc: haldi },
    { time: '4:30 PM', title: 'The Groom’s Welcome', description: 'Baraat', iconSrc: barat },
    { time: '6:00 PM', title: 'The Union of Two Hearts', description: 'Varmala & Vows', iconSrc: varmala },
    { time: '7:30 PM', title: 'A Toast to Forever', description: 'Love, Cocktails & Dance', iconSrc: toast },
  ],

  addingLove: {
    title: 'Adding Love',
    subtitle: 'to the celebration',
    names: ['Saroj Bahal', 'Swedha Singh Bahal', 'Racheet Bahal', 'Siddharth Singh', 'Rohit Verenkar'],
  },
}

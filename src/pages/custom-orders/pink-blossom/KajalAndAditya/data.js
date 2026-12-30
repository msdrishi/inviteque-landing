// Kajal & Aditya — custom Pink Blossom invite. All customer text lives here.
import barat from './icons/barat.svg'
import varmala from './icons/varmala.svg'

export const kajalAditya = {
  pageTitle: 'Kajal & Aditya | Wedding Invitation',

  // Must match the code entered under Admin > Custom RSVP.
  code: 'KAJALADI',

  // Preview watermark: set to false once the final payment is received.
  showWatermark: true,

  // Public-domain recording (see public/assets/v2/music/LICENSES.md). Replace with the couple's song.
  musicSrc: '/assets/v2/music/canon-in-d.mp3',

  // Wording and order follow the couple's own card.
  hero: {
    chants: ['श्री गणेशाय नमः', 'श्री मदनंत प्रसन्न'],
    hosts: 'Mrs. Ujwala and Mr. Ulhas Verencar',
    invite: 'Cordially invite you to grace the marriage ceremony of their daughter',
    bride: 'Kajal',
    connector: 'with',
    groom: 'Aditya',
    groomParents: '(S/o Late Shri. Umesh Kumar\n& Late Smt. Geeta Singh)',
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
      'Ours has been a journey of love, laughter, lessons and growth, finding our own sweet way together.',
      'The cold gives way to warmth, the quiet makes way for new beginnings, and beautiful things find their way to us all over again.',
      'Join us as we celebrate love, togetherness and all the beautiful seasons that lie ahead.',
    ],
  },

  schedule: [
    { time: '10:30 AM', title: 'Haldi' },
    { time: '4:30 PM', title: 'Barat', iconSrc: barat },
    { time: '6:00 PM', title: 'Varmala', iconSrc: varmala },
    { time: '7:30 PM', title: 'Celebration' },
  ],

  addingLove: {
    title: 'Adding Love',
    subtitle: 'to the celebration',
    names: ['Saroj Bahal', 'Swedha Singh Bahal', 'Racheet Bahal', 'Siddharth Singh', 'Rohit Verenkar'],
  },
}

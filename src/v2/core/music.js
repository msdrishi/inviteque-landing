// V2 music library — copyright-safe by design.
//
// Two kinds of tracks:
//  - 'synth': generated live in the browser with the Web Audio API (no audio file,
//    no copyright, ~0 KB download). Gentle tanpura drone + pentatonic plucks.
//  - 'file':  a public-domain / CC0 / licensed instrumental in
//    public/assets/v2/music/ (sources in LICENSES.md there). Only list a file
//    track once its file is in that folder.
//
// Customers can only pick from this list. No uploads (see the copyright notes).

// Written this way (not `import`) so tests can load this file outside Vite as well.
const thousandYears = new URL('../../assets/audio/bg-music-a-thousand-years.mp3', import.meta.url).href
const anbilAvan = new URL('../../assets/audio/Anbil Avan.mp3', import.meta.url).href
const templeBgm = new URL('../../assets/audio/tamil-temple-bgm.mp3', import.meta.url).href

// `only`: a template's own song, offered just there because it is part of that design.
export const MUSIC_LIBRARY = [
  {
    id: 'temple-dawn',
    type: 'synth',
    title: 'Temple Dawn',
    mood: 'Calm · devotional',
    // Mohanam / major pentatonic
    synth: { root: 146.83, scale: [0, 2, 4, 7, 9, 12, 14, 16], bpm: 54, wave: 'triangle', bright: 2200, density: 0.55 },
  },
  {
    id: 'moonlit-veena',
    type: 'synth',
    title: 'Moonlit Veena',
    mood: 'Romantic · evening',
    // Hindolam-like pentatonic
    synth: { root: 130.81, scale: [0, 3, 5, 8, 10, 12, 15, 17], bpm: 48, wave: 'sine', bright: 1600, density: 0.5 },
  },
  {
    id: 'golden-hour',
    type: 'synth',
    title: 'Golden Hour',
    mood: 'Bright · joyful',
    synth: { root: 164.81, scale: [0, 2, 4, 7, 9, 12, 14, 19], bpm: 72, wave: 'triangle', bright: 3200, density: 0.7 },
  },
  {
    id: 'chapel-morning',
    type: 'synth',
    title: 'Chapel Morning',
    mood: 'Gentle · bells',
    synth: { root: 130.81, scale: [0, 4, 7, 9, 12, 16, 19, 24], bpm: 60, wave: 'sine', bright: 3600, density: 0.6 },
  },
  { id: 'piano-vows', type: 'file', title: 'Piano Vows', mood: 'Modern · soft', src: '/assets/v2/music/piano-vows.mp3' },
  { id: 'veena-blessings', type: 'file', title: 'Veena Blessings', mood: 'Carnatic · serene', src: '/assets/v2/music/veena-blessings.mp3' },
  { id: 'canon-in-d', type: 'file', title: 'Canon in D', mood: 'Classic · strings', src: '/assets/v2/music/canon-in-d.mp3' },
  { id: 'temple-bgm', type: 'file', title: 'Temple Nadaswaram', mood: 'Traditional · festive', src: templeBgm, only: ['southern-serenade'] },
  { id: 'anbil-avan', type: 'file', title: 'Anbil Avan', mood: 'Romantic · melody', src: anbilAvan, only: ['midnight-waltz'] },
  { id: 'thousand-years', type: 'file', title: 'A Thousand Years', mood: 'Romantic · piano', src: thousandYears, only: ['rajasthani-vows', 'royal-heritage', 'pink-blossom', 'royal-heirloom'] },
]

export const getTrack = (id) => MUSIC_LIBRARY.find((t) => t.id === id) || null

/** Checks whether a 'file' track has been added yet (dev servers return HTML for missing files). */
export async function isTrackAvailable(track) {
  if (!track) return false
  if (track.type === 'synth') return true
  try {
    const res = await fetch(track.src, { method: 'HEAD' })
    const type = res.headers.get('content-type') || ''
    return res.ok && type.startsWith('audio')
  } catch {
    return false
  }
}

// ---------------------------------------------------------------------------
// Player: one shared controller so only one track ever plays.
// ---------------------------------------------------------------------------

let current = null // { stop() }

function startSynth(cfg) {
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  const ctx = new Ctx()
  const master = ctx.createGain()
  master.gain.value = 0
  master.gain.linearRampToValueAtTime(0.32, ctx.currentTime + 2.5)

  // Soft echo for space
  const delay = ctx.createDelay(2)
  delay.delayTime.value = 60 / cfg.bpm / 1.5
  const feedback = ctx.createGain()
  feedback.gain.value = 0.38
  const wet = ctx.createGain()
  wet.gain.value = 0.35
  delay.connect(feedback).connect(delay)
  delay.connect(wet).connect(master)
  master.connect(ctx.destination)

  // Tanpura-like drone: root, fifth and octave, slowly breathing
  const drone = ctx.createGain()
  drone.gain.value = 0.11
  const droneFilter = ctx.createBiquadFilter()
  droneFilter.type = 'lowpass'
  droneFilter.frequency.value = 700
  drone.connect(droneFilter).connect(master)
  const lfo = ctx.createOscillator()
  const lfoGain = ctx.createGain()
  lfo.frequency.value = 0.07
  lfoGain.gain.value = 250
  lfo.connect(lfoGain).connect(droneFilter.frequency)
  lfo.start()
  const droneOsc = [1 / 2, 3 / 4, 1].map((m, i) => {
    const o = ctx.createOscillator()
    o.type = 'sawtooth'
    o.frequency.value = cfg.root * m
    o.detune.value = (i - 1) * 4
    const g = ctx.createGain()
    g.gain.value = i === 1 ? 0.5 : 0.8
    o.connect(g).connect(drone)
    o.start()
    return o
  })

  // Melody plucks
  const beat = 60 / cfg.bpm
  let step = 0
  let last = 2
  const pluck = (time) => {
    if (Math.random() > cfg.density) return
    // gentle random walk across the scale
    last = Math.max(0, Math.min(cfg.scale.length - 1, last + Math.round((Math.random() - 0.5) * 3)))
    const freq = cfg.root * 2 * Math.pow(2, cfg.scale[last] / 12)
    const o = ctx.createOscillator()
    o.type = cfg.wave
    o.frequency.value = freq
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.setValueAtTime(cfg.bright, time)
    f.frequency.exponentialRampToValueAtTime(400, time + 1.4)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, time)
    g.gain.exponentialRampToValueAtTime(0.22, time + 0.015)
    g.gain.exponentialRampToValueAtTime(0.0001, time + 2.2)
    o.connect(f).connect(g)
    g.connect(master)
    g.connect(delay)
    o.start(time)
    o.stop(time + 2.3)
  }

  let nextTime = ctx.currentTime + 0.6
  const timer = setInterval(() => {
    while (nextTime < ctx.currentTime + 0.4) {
      pluck(nextTime)
      if (step % 8 === 7 && Math.random() < 0.6) pluck(nextTime + beat / 2)
      step += 1
      nextTime += beat
    }
  }, 120)

  return {
    stop() {
      clearInterval(timer)
      const t = ctx.currentTime
      master.gain.cancelScheduledValues(t)
      master.gain.setValueAtTime(master.gain.value, t)
      master.gain.linearRampToValueAtTime(0, t + 0.6)
      setTimeout(() => {
        droneOsc.forEach((o) => o.stop())
        lfo.stop()
        ctx.close()
      }, 700)
    },
  }
}

function startFile(src) {
  const audio = new Audio(src)
  audio.loop = true
  audio.volume = 0.6
  audio.play().catch(() => {})
  return {
    stop() {
      audio.pause()
      audio.src = ''
    },
  }
}

/** Must be called from a user gesture (tap) on mobile browsers. */
export function playTrack(id) {
  stopMusic()
  const track = getTrack(id)
  if (!track) return false
  current = track.type === 'synth' ? startSynth(track.synth) : startFile(track.src)
  return Boolean(current)
}

export function stopMusic() {
  if (current) {
    current.stop()
    current = null
  }
}

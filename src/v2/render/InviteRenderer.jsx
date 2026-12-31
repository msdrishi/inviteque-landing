// Renders a V2 invite document. Used by the editor (mode 'edit'), the preview
// step ('preview') and the guest-facing live page ('live'). Same code for all three,
// so what the customer edits is exactly what guests see.

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { InviteContext } from './InviteContext.js'
import { ensureFontLoaded, resolveFonts } from '../core/fonts.js'
import { playTrack, stopMusic } from '../core/music.js'
import { alpha } from '../core/utils.js'
import { patternUrl } from './ornaments.jsx'
import Opener from './sections/Opener.jsx'
import Hero from './sections/Hero.jsx'
import { Story, Photos } from './sections/StoryPhotos.jsx'
import { Welcome, Venue, Schedule, Note } from './sections/Details.jsx'
import { Calendar, Countdown } from './sections/Dates.jsx'
import { Rsvp, Footer } from './sections/RsvpFooter.jsx'
import { ScratchReveal, Family, Video, LiveStream, Registry, Travel, Faq, Hashtag, Contact } from './sections/Extras.jsx'
import { useSkin } from '../templates/skins.js'
import '../v2.css'

const SECTION_COMPONENTS = {
  opener: Opener,
  hero: Hero,
  story: Story,
  photos: Photos,
  welcome: Welcome,
  venue: Venue,
  schedule: Schedule,
  calendar: Calendar,
  countdown: Countdown,
  rsvp: Rsvp,
  note: Note,
  reveal: ScratchReveal,
  family: Family,
  video: Video,
  livestream: LiveStream,
  registry: Registry,
  travel: Travel,
  faq: Faq,
  hashtag: Hashtag,
  contact: Contact,
}

// Every invite is laid out at exactly this width and then zoomed to the real
// screen. Lines wrap the same everywhere, so a text the customer dragged stays
// in the same place on every phone and on desktop.
const DESIGN_WIDTH = 390
const MAX_WIDTH = 480

function useDesignZoom(hostRef) {
  const [zoom, setZoom] = useState(1)
  useLayoutEffect(() => {
    const el = hostRef.current
    if (!el) return
    const fit = () => setZoom(Math.min(el.clientWidth, MAX_WIDTH) / DESIGN_WIDTH || 1)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [hostRef])
  return zoom
}

function MusicToggle({ on, onToggle, palette, contained }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={on ? 'Pause music' : 'Play music'}
      className="v2-music-btn"
      style={{ position: contained ? 'absolute' : 'fixed', background: alpha(palette.deep, 0.85), color: palette.light, borderColor: alpha(palette.accent, 0.7) }}
    >
      <span className={`v2-eq${on ? ' is-on' : ''}`}>
        <i style={{ background: palette.accent }} />
        <i style={{ background: palette.accent }} />
        <i style={{ background: palette.accent }} />
      </span>
    </button>
  )
}

export function pageBackground(palette, background) {
  const layers = []
  if (background.pattern === 'mandala' || background.pattern === 'lattice') layers.push(patternUrl(background.pattern, alpha(palette.accent, 0.16)))
  if (background.pattern !== 'plain') {
    layers.push(`radial-gradient(ellipse 90% 40% at 50% 0%, ${alpha(palette.accent, 0.12)}, transparent 70%)`)
    layers.push(`radial-gradient(ellipse 90% 40% at 50% 100%, ${alpha(palette.primary, 0.08)}, transparent 70%)`)
  }
  if (background.image) layers.push(`url(${background.image})`)
  return {
    backgroundColor: palette.bg,
    backgroundImage: layers.join(', ') || 'none',
    backgroundSize: background.image ? 'auto, auto, auto, cover' : undefined,
  }
}

export default function InviteRenderer(props) {
  const skin = useSkin(props.pack)
  return skin ? <Invite {...props} skin={skin} /> : null
}

function Invite({ doc, pack, skin, mode = 'live', editor = null, contained = false, inviteCode = null, groupSlug = null, replayKey = 0, skipOpener = false, desktopSim = false, demo = false }) {
  const palette = pack.palettes[doc.theme.palette] || Object.values(pack.palettes)[0]
  const background = pack.backgrounds[doc.theme.background] || Object.values(pack.backgrounds)[0]
  const fonts = resolveFonts(doc.theme.fontPair)
  const components = { ...SECTION_COMPONENTS, ...skin.sections }
  const OpenerView = components.opener
  const opener = doc.sections.find((s) => s.type === 'opener' && !s.hidden)
  const noOpener = mode === 'edit' || skipOpener || !opener
  const [tapped, setOpened] = useState(false)
  const opened = tapped || noOpener
  // True from the moment the opening animation ends, while it is still fading out,
  // so the hero text can start straight away instead of after the fade.
  const [revealed, setRevealed] = useState(false)
  const [musicOn, setMusicOn] = useState(false)
  const hostRef = useRef(null)
  const zoom = useDesignZoom(hostRef)

  // Replaying the opener (preview step) closes the invite again.
  useEffect(() => {
    if (mode === 'edit' || skipOpener) return
    setOpened(false)
    setRevealed(false)
    setMusicOn(false)
    stopMusic()
  }, [replayKey, mode, skipOpener])

  useEffect(() => () => stopMusic(), [])

  useEffect(() => ensureFontLoaded(doc.theme.fontPair), [doc.theme.fontPair])

  // Lock page scrolling while the opener covers a full-window invite.
  useEffect(() => {
    if (contained || opened) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [contained, opened])

  const ctx = useMemo(
    () => ({ doc, pack, palette, fonts, background, mode, demo, zoom, kit: skin.kit, opened: opened || revealed, editor: editor && { ...editor, scale: (editor.scale || 1) * zoom }, inviteCode, groupSlug }),
    [doc, pack, skin, palette, fonts, background, mode, demo, zoom, opened, revealed, editor, inviteCode, groupSlug]
  )

  const body = doc.sections.filter((s) => (s.type === 'opener' ? mode === 'edit' && !s.hidden : mode === 'edit' || !s.hidden))

  const startMusic = () => {
    if (doc.music?.enabled !== false && playTrack(doc.music?.trackId)) setMusicOn(true)
  }
  const toggleMusic = () => {
    if (musicOn) {
      stopMusic()
      setMusicOn(false)
    } else startMusic()
  }

  // Browsers only play music after a touch. Without an opening screen the first one starts it.
  const firstTouch = useRef(null)
  useEffect(() => {
    firstTouch.current = (e) => (opener || musicOn || e.target.closest('.v2-music-btn') ? null : startMusic())
  })
  useEffect(() => {
    const host = hostRef.current
    if (mode === 'edit' || opener) return
    const onTouch = (e) => firstTouch.current(e)
    host.addEventListener('pointerup', onTouch, { once: true })
    return () => host.removeEventListener('pointerup', onTouch)
  }, [mode, opener])

  const vars = {
    '--v2-script': fonts.script,
    '--v2-heading': fonts.heading,
    '--v2-body': fonts.body,
    '--v2-accent': palette.accent,
    '--v2-primary': palette.primary,
    color: palette.text,
    fontFamily: fonts.body,
  }

  const column = (
    <div className="v2-column" style={{ ...pageBackground(palette, background), width: DESIGN_WIDTH, maxWidth: 'none', zoom }}>
      {body.map((section) => {
        const Component = components[section.type]
        return Component ? <Component key={section.id} section={section} /> : null
      })}
      <Footer />
    </div>
  )

  // What shows beside the phone-width column on desktop.
  const sides = pack.art?.backdrop
    ? { backgroundColor: palette.bg, backgroundImage: `url(${pack.art.backdrop})`, backgroundSize: '480px auto', backgroundPosition: 'top center' }
    : pack.art?.side
    ? { backgroundColor: pack.art.side }
    : { backgroundColor: palette.deep, backgroundImage: patternUrl('mandala', alpha(palette.accent, 0.1)) }
  const showOpener = mode !== 'edit' && !opened && opener

  return (
    <InviteContext.Provider value={ctx}>
      {contained ? (
        <div className={`v2-root v2-contained${desktopSim ? ' v2-sim-desktop' : ''}`} style={vars} ref={hostRef}>
          <div
            className="v2-scroller"
            style={{
              overflowY: opened ? 'auto' : 'hidden',
              ...(desktopSim ? sides : null),
            }}
          >
            {column}
          </div>
          {showOpener ? <OpenerView section={opener} onTap={startMusic} onReveal={() => setRevealed(true)} onOpened={() => setOpened(true)} /> : null}
          {mode !== 'edit' && opened && doc.music?.enabled !== false ? <MusicToggle on={musicOn} onToggle={toggleMusic} palette={palette} contained /> : null}
        </div>
      ) : (
        <div ref={hostRef} className="v2-root v2-window" style={{ ...vars, ...sides }}>
          {column}
          {showOpener ? <OpenerView section={opener} onTap={startMusic} onReveal={() => setRevealed(true)} onOpened={() => setOpened(true)} /> : null}
          {opened && doc.music?.enabled !== false ? <MusicToggle on={musicOn} onToggle={toggleMusic} palette={palette} /> : null}
        </div>
      )}
    </InviteContext.Provider>
  )
}

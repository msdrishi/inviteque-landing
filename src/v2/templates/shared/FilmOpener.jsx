// "Tap to open" screen that plays a film (envelope, palace gate...) and then fades into the hero.
// The classic templates open the same way.
import { useEffect, useRef, useState } from 'react'
import { useInvite } from '../../render/InviteContext.js'
import { FreeLayers, SectionFrame } from '../../render/editable.jsx'
import { SCREEN } from './screen.js'

/**
 * film / poster:  the video and its first picture
 * endEarly:       seconds before the film's end when the invite is revealed
 * maxMs:          the invite opens after this long even if the film got stuck
 * children:       what lies on top before the tap, on a 390 x 720 canvas
 */
export default function FilmOpener({ section, onTap, onReveal, onOpened, film, poster, endEarly = 0.25, maxMs = 7000, fadeMs = 1400, background = '#000', videoStyle, children }) {
  const { mode, zoom } = useInvite()
  const edit = mode === 'edit'
  const [phase, setPhase] = useState('idle') // idle -> film -> leaving
  const video = useRef(null)
  const calls = useRef({})
  useEffect(() => {
    calls.current = { onReveal, onOpened }
  })

  useEffect(() => {
    if (phase === 'idle') return
    if (phase === 'leaving' && !edit) calls.current.onReveal?.()
    const t = setTimeout(
      () => {
        if (phase === 'film') return setPhase('leaving')
        if (!edit) return calls.current.onOpened?.()
        setPhase('idle')
        if (video.current) video.current.currentTime = 0
      },
      phase === 'film' ? maxMs : fadeMs
    )
    return () => clearTimeout(t)
  }, [phase, edit, maxMs, fadeMs])

  const leave = () => setPhase((p) => (p === 'film' ? 'leaving' : p))
  const open = () => {
    if (phase !== 'idle') return
    onTap?.()
    setPhase('film')
    video.current.play().catch(leave) // a battery saver may refuse: open the invite right away
  }

  const stage = (
    <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: 390, marginLeft: -195, overflow: 'hidden', background }}>
      <video
        ref={video}
        src={`${film}#t=0.001`}
        poster={poster}
        muted
        playsInline
        preload="auto"
        onTimeUpdate={(e) => {
          const v = e.currentTarget
          if (v.duration && v.currentTime > 0.5 && v.currentTime >= v.duration - endEarly) leave()
        }}
        onEnded={leave}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', maxWidth: 'none', objectFit: 'cover', pointerEvents: 'none', transform: 'scale(1.01)', ...videoStyle }}
      />
      <div
        style={{ position: 'absolute', left: '50%', top: '50%', width: 390, height: SCREEN, margin: `${-SCREEN / 2}px 0 0 -195px`, opacity: phase === 'idle' ? 1 : 0, transition: 'opacity 0.35s ease', pointerEvents: phase === 'idle' ? undefined : 'none' }}
      >
        {children}
        {edit ? null : <FreeLayers section={section} />}
      </div>
    </div>
  )

  if (edit) {
    return (
      <SectionFrame section={section} style={{ height: SCREEN, overflow: 'hidden', background }}>
        {stage}
        <button type="button" className="v2-replay" onPointerDown={(e) => e.stopPropagation()} onClick={open}>
          ▶ Play opening
        </button>
      </SectionFrame>
    )
  }
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={section.content.buttonText || 'Open the invitation'}
      onClick={open}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && open()}
      className="v2-film-opener"
      style={{ zoom, background, opacity: phase === 'leaving' ? 0 : 1, transition: `opacity ${fadeMs}ms cubic-bezier(0.22, 1, 0.36, 1)` }}
    >
      {stage}
    </div>
  )
}

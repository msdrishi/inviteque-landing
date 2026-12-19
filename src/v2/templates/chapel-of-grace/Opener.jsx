// The opening plays the painted film (gates, light, garden) and ends exactly on
// the hero picture. When a phone refuses to play the film, the still picture
// folds open like paper instead. The hero text starts the moment either ends.
import { useEffect, useRef, useState } from 'react'
import { useInvite } from '../../render/InviteContext.js'
import { EditableText, FreeLayers, SectionFrame } from '../../render/editable.jsx'
import { caps } from './style.js'

const FOLD_MS = 1900
const GARDEN_MAX_MS = 8000 // safety net if the film never reports its end
const FADE_MS = 600

export default function GateOpener({ section, onTap, onOpened, onReveal }) {
  const { palette, pack, mode, zoom } = useInvite()
  const { gate, film, filmSwitch, backdrop } = pack.art
  // idle -> film -> garden -> film-out, or idle -> fold -> fold-out
  const [phase, setPhase] = useState('idle')
  const video = useRef(null)
  const done = useRef(onOpened)
  const reveal = useRef(onReveal)
  const edit = mode === 'edit'
  const hasFilm = section.variant !== 'gatefold'

  useEffect(() => {
    done.current = onOpened
    reveal.current = onReveal
  })

  // The film (or fold) is over: start the hero text now, while the opening fades away.
  useEffect(() => {
    if (phase.endsWith('-out') && !edit) reveal.current?.()
  }, [phase, edit])

  useEffect(() => {
    const after = (ms, fn) => {
      const t = setTimeout(fn, ms)
      return () => clearTimeout(t)
    }
    if (phase === 'film') {
      const v = video.current
      let raf = requestAnimationFrame(function watch() {
        if (v.currentTime >= filmSwitch) setPhase('garden')
        else raf = requestAnimationFrame(watch)
      })
      // Slow network, or a battery saver that blocks video: fold the paper gate instead.
      const stop = after(1500, () => v.currentTime < 0.05 && setPhase('fold'))
      return () => {
        cancelAnimationFrame(raf)
        stop()
      }
    }
    if (phase === 'garden') return after(GARDEN_MAX_MS, () => setPhase('film-out'))
    if (phase === 'fold') return after(FOLD_MS, () => setPhase('fold-out'))
    if (phase.endsWith('-out')) return after(FADE_MS, () => (edit ? setPhase('idle') : done.current?.()))
  }, [phase, filmSwitch, edit])

  const open = () => {
    if (phase !== 'idle') return
    onTap?.()
    if (!hasFilm || !video.current) {
      setPhase('fold')
      return
    }
    video.current.currentTime = 0
    setPhase('film')
    video.current.play().catch(() => setPhase('fold'))
  }

  const filming = ['film', 'garden', 'film-out'].includes(phase)
  const folding = phase.startsWith('fold')
  const picture = { backgroundImage: `url(${gate})` }
  const stage = (
    <div className={`cg-stage${folding ? ' is-fold' : ''}${phase !== 'idle' ? ' is-open' : ''}`}>
      <div className="cg-glow" />
      {/* The still stays under the film until it shows its first frame. */}
      {phase === 'garden' || phase === 'film-out' ? null : (
        <>
          <div className="cg-half cg-half-l">
            <div style={picture} />
          </div>
          <div className="cg-half cg-half-r">
            <div style={picture} />
          </div>
        </>
      )}
      {hasFilm ? (
        <video
          ref={video}
          src={film}
          muted
          playsInline
          preload="auto"
          onEnded={() => setPhase((p) => (p === 'garden' || p === 'film' ? 'film-out' : p))}
          className={`cg-film${filming ? ' is-on' : ''}${phase === 'garden' || phase === 'film-out' ? ' is-garden' : ''}`}
        />
      ) : null}
      <div className="cg-canvas">
        <div className="cg-seal" />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center' }}>
          <div
            role="button"
            tabIndex={edit ? -1 : 0}
            onKeyDown={(e) => !edit && (e.key === 'Enter' || e.key === ' ') && open()}
            style={{ display: 'inline-block', padding: '13px 30px', borderRadius: 99, background: palette.primary, color: palette.onPrimary, boxShadow: '0 10px 26px rgba(39,57,79,0.35)' }}
          >
            <EditableText sectionId={section.id} path="buttonText" as="span" role="body" size={13} style={caps} />
          </div>
        </div>
        {edit ? null : <FreeLayers section={section} />}
      </div>
    </div>
  )

  if (edit) {
    return (
      <SectionFrame section={section} style={{ height: 720, overflow: 'hidden' }}>
        {stage}
        <button type="button" className="v2-replay" onPointerDown={(e) => e.stopPropagation()} onClick={open}>
          ▶ Play opening
        </button>
      </SectionFrame>
    )
  }
  return (
    <div className={`cg-opener${phase.endsWith('-out') ? ' is-leaving' : ''}`} style={{ zoom, background: `url(${backdrop}) top center / 390px auto` }} onClick={open}>
      {stage}
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { useInvite } from '../InviteContext.js'
import { EditableText, FreeLayers, SectionFrame } from '../editable.jsx'
import { Mandala, patternUrl } from '../ornaments.jsx'
import { alpha } from '../../core/utils.js'

const OPEN_DURATION_MS = 2000
const EDIT_HEIGHT = 720 // the opener is designed on a 390 x 720 canvas

function Texts({ section, children }) {
  const { palette } = useInvite()
  return (
    <div className="v2-opener-texts" style={{ position: 'relative', zIndex: 4, textAlign: 'center', color: palette.light }}>
      <EditableText sectionId={section.id} path="invitedLine" role="heading" size={13} style={{ letterSpacing: '0.32em', textTransform: 'uppercase', opacity: 0.9 }} />
      {children}
      <EditableText sectionId={section.id} path="guestLine" role="body" size={13} style={{ fontStyle: 'italic', opacity: 0.85, maxWidth: 280, margin: '0 auto' }} />
    </div>
  )
}

function TapButton({ section, onTap }) {
  const { palette, mode } = useInvite()
  return (
    <div
      role="button"
      tabIndex={0}
      className="v2-tap-btn"
      onClick={mode === 'edit' ? undefined : onTap}
      onKeyDown={(e) => mode !== 'edit' && (e.key === 'Enter' || e.key === ' ') && onTap()}
      style={{ marginTop: 26, display: 'inline-flex', alignItems: 'center', gap: 10, padding: '12px 26px', borderRadius: 99, border: `1px solid ${alpha(palette.light, 0.6)}`, background: alpha(palette.light, 0.08), color: palette.light, cursor: 'pointer', backdropFilter: 'blur(4px)' }}
    >
      <span className="v2-tap-dot" style={{ background: palette.accent }} />
      <EditableText sectionId={section.id} path="buttonText" as="span" role="heading" size={13} style={{ letterSpacing: '0.24em', textTransform: 'uppercase' }} placeholder="Tap to open" />
    </div>
  )
}

function Seal({ section, size = 74 }) {
  const { palette } = useInvite()
  return (
    <div className="v2-seal" style={{ width: size, height: size, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, ${palette.accent}, ${alpha(palette.accent, 0.85)} 45%, ${palette.deep} 140%)`, display: 'grid', placeItems: 'center', boxShadow: `0 6px 18px ${alpha('#000000', 0.35)}, inset 0 0 0 3px ${alpha(palette.light, 0.25)}` }}>
      <EditableText sectionId={section.id} path="monogram" role="script" size={size * 0.34} style={{ color: palette.light, lineHeight: 1, textShadow: `0 1px 2px ${alpha('#000', 0.35)}` }} placeholder="A & R" />
    </div>
  )
}

function Envelope({ section, opening, onTap }) {
  const { palette } = useInvite()
  return (
    <div className={`v2-scene v2-envelope${opening ? ' is-opening' : ''}`}>
      <Texts section={section}>
        <div className="v2-env" style={{ '--env-body': palette.band, '--env-flap': palette.primary, '--env-card': palette.surface }}>
          <div className="v2-env-card" style={{ boxShadow: `0 0 0 1px ${alpha(palette.accent, 0.6)} inset` }}>
            <Mandala size={120} color={alpha(palette.accent, 0.8)} />
          </div>
          <div className="v2-env-body" style={{ background: `linear-gradient(160deg, ${palette.band}, ${palette.deep})` }} />
          <div className="v2-env-flap" style={{ background: `linear-gradient(180deg, ${palette.primary}, ${palette.band})` }} />
          <div className="v2-env-seal">
            <Seal section={section} />
          </div>
        </div>
      </Texts>
      <TapButton section={section} onTap={onTap} />
    </div>
  )
}

function Doors({ section, opening, onTap }) {
  const { palette } = useInvite()
  const panel = {
    background: `linear-gradient(160deg, ${palette.band}, ${palette.deep})`,
    boxShadow: `inset 0 0 0 10px ${alpha(palette.deep, 0.4)}, inset 0 0 0 11px ${alpha(palette.accent, 0.6)}`,
  }
  return (
    <div className={`v2-scene v2-doors${opening ? ' is-opening' : ''}`}>
      <div className="v2-door v2-door-left" style={panel}>
        <Mandala size={260} color={alpha(palette.accent, 0.5)} style={{ position: 'absolute', right: -130, top: '50%', marginTop: -130 }} />
        <div className="v2-door-arch" style={{ borderColor: alpha(palette.accent, 0.7) }} />
      </div>
      <div className="v2-door v2-door-right" style={panel}>
        <Mandala size={260} color={alpha(palette.accent, 0.5)} style={{ position: 'absolute', left: -130, top: '50%', marginTop: -130 }} />
        <div className="v2-door-arch" style={{ borderColor: alpha(palette.accent, 0.7) }} />
      </div>
      <div className="v2-door-content">
        <Texts section={section}>
          <div style={{ display: 'grid', placeItems: 'center', margin: '28px 0 22px' }}>
            <Seal section={section} size={96} />
          </div>
        </Texts>
        <TapButton section={section} onTap={onTap} />
      </div>
    </div>
  )
}

function Curtain({ section, opening, onTap }) {
  const { palette } = useInvite()
  const pleats = `repeating-linear-gradient(90deg, ${palette.band} 0 18px, ${palette.primary} 26px, ${palette.band} 36px), linear-gradient(180deg, transparent 60%, ${alpha(palette.deep, 0.6)})`
  return (
    <div className={`v2-scene v2-curtain${opening ? ' is-opening' : ''}`}>
      <div className="v2-curtain-half v2-curtain-left" style={{ backgroundImage: pleats, backgroundBlendMode: 'multiply' }} />
      <div className="v2-curtain-half v2-curtain-right" style={{ backgroundImage: pleats, backgroundBlendMode: 'multiply' }} />
      <div className="v2-curtain-valance" style={{ background: `linear-gradient(180deg, ${palette.deep}, ${palette.band})`, borderBottom: `2px solid ${palette.accent}` }} />
      {opening && (
        <div className="v2-petals" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => (
            <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 6) * 0.12}s`, background: i % 3 ? palette.accent : '#e8a0a8' }} />
          ))}
        </div>
      )}
      <div className="v2-door-content">
        <Texts section={section}>
          <div style={{ display: 'grid', placeItems: 'center', margin: '28px 0 22px' }}>
            <Seal section={section} size={96} />
          </div>
        </Texts>
        <TapButton section={section} onTap={onTap} />
      </div>
    </div>
  )
}

/**
 * The tap-to-open screen.
 *  - live / preview: covers the invite until tapped (onOpened is called after the animation)
 *  - edit: shown as a normal block so its texts can be edited; ▶ replays the animation
 */
export default function Opener({ section, onTap, onOpened }) {
  const { palette, background, mode, zoom } = useInvite()
  const [opening, setOpening] = useState(false)
  const openedRef = useRef(onOpened)
  openedRef.current = onOpened

  useEffect(() => {
    if (!opening) return
    const t = setTimeout(() => {
      if (mode === 'edit') setOpening(false)
      else openedRef.current?.()
    }, mode === 'edit' ? OPEN_DURATION_MS + 600 : OPEN_DURATION_MS)
    return () => clearTimeout(t)
  }, [opening, mode])

  const tap = () => {
    if (opening) return
    onTap?.()
    setOpening(true)
  }

  const Scene = section.variant === 'doors' ? Doors : section.variant === 'curtain' ? Curtain : Envelope
  const bg = {
    backgroundColor: palette.deep,
    backgroundImage: `${patternUrl(background.pattern === 'plain' ? 'none' : background.pattern === 'none' ? 'mandala' : background.pattern, alpha(palette.accent, 0.22))}, radial-gradient(ellipse at 50% 40%, ${palette.band}, ${palette.deep} 75%)`,
  }
  if (background.image) bg.backgroundImage = `linear-gradient(${alpha(palette.deep, 0.55)}, ${alpha(palette.deep, 0.75)}), url(${background.image})`

  const scene = <Scene section={section} opening={opening} onTap={tap} />

  if (mode === 'edit') {
    return (
      <SectionFrame section={section} style={{ height: EDIT_HEIGHT, overflow: 'hidden', ...bg }}>
        <button type="button" className="v2-replay" onPointerDown={(e) => e.stopPropagation()} onClick={tap}>
          ▶ Play opening
        </button>
        <div className={`v2-opener-shell${opening ? ' is-opening' : ''}`}>{scene}</div>
      </SectionFrame>
    )
  }
  return (
    <div className={`v2-opener-shell v2-opener-overlay${opening ? ' is-opening' : ''}`} style={{ ...bg, zoom }}>
      {scene}
      {/* Same centred canvas as the editor, so added text boxes land in the same spot. */}
      <div style={{ position: 'absolute', left: '50%', top: '50%', width: 390, height: EDIT_HEIGHT, marginLeft: -195, marginTop: -EDIT_HEIGHT / 2, pointerEvents: 'none' }}>
        <FreeLayers section={section} />
      </div>
    </div>
  )
}

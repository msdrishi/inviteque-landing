// Small pieces shared by the Chapel of Grace sections.
import { useEffect, useRef, useState } from 'react'
import { useInvite } from '../../render/InviteContext.js'
import { EditableText, SectionFrame } from '../../render/editable.jsx'
import { caps } from './style.js'
import './chapel.css'

const ART_HEIGHT = 693 // a 941x1672 picture at the 390px design width

/**
 * Shows its children with an entrance every time they scroll into view.
 * `when={false}` holds it back, e.g. while the opening still covers the hero.
 */
export function Enter({ effect = 'up', delay = 0, when = true, style, children, className = '' }) {
  const { mode } = useInvite()
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (mode === 'edit') return
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1]
        if (!e.isIntersecting) setSeen(false) // fully off screen: ready to play again
        else if (e.intersectionRatio >= 0.12) setSeen(true)
      },
      { threshold: [0, 0.12] }
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [mode])
  if (mode === 'edit') {
    return (
      <div style={style} className={className}>
        {children}
      </div>
    )
  }
  const on = when && seen
  return (
    <div ref={ref} style={{ ...style, '--d': `${delay}s` }} className={`cg-in cg-${effect}${on ? ' is-in' : ''} ${className}`}>
      {children}
    </div>
  )
}

export function Art({ name }) {
  const { pack, palette } = useInvite()
  const a = pack.art.sections[name]
  if (!a) return <div className="cg-art" style={{ background: palette.bg }} />
  const px = (v) => `${Math.round((ART_HEIGHT * v) / 100)}px`
  return (
    <div
      aria-hidden="true"
      className="cg-art"
      style={{ borderWidth: `${px(a.top)} 0 ${px(a.bottom)}`, borderImage: `url(${a.src}) ${a.top}% 0 ${a.bottom}% 0 fill / ${px(a.top)} 0 ${px(a.bottom)} 0 stretch` }}
    />
  )
}

/** Section with its painted background. Grows with the content, never shorter than the picture. */
export function ArtSection({ section, art, pad, minHeight = ART_HEIGHT, children }) {
  return (
    <SectionFrame section={section} style={{ minHeight, textAlign: 'center', overflow: 'hidden' }}>
      <Art name={art || section.type} />
      <div className="cg-body" style={{ padding: pad }}>
        {children}
      </div>
    </SectionFrame>
  )
}

/** The dot, line, dot, line, dot rule from the printed card. */
export function Rule({ color, width = 190, style }) {
  return (
    <svg className="cg-draw" viewBox="0 0 190 10" width={width} height={(width / 190) * 10} style={{ display: 'block', margin: '0 auto', ...style }} aria-hidden="true">
      <g stroke={color} strokeWidth="1.2" fill={color}>
        <path d="M82 5 H6" pathLength="1" />
        <path d="M108 5 H184" pathLength="1" />
        {[5, 82, 95, 108, 185].map((x) => (
          <circle key={x} cx={x} cy="5" r="2" />
        ))}
      </g>
    </svg>
  )
}

export function Dash({ color, flip }) {
  return (
    <svg width="52" height="6" viewBox="0 0 52 6" style={{ transform: flip ? 'scaleX(-1)' : undefined }} aria-hidden="true">
      <path d="M4 3H50" stroke={color} strokeWidth="1.2" />
      <circle cx="4" cy="3" r="2" fill={color} />
      <circle cx="49" cy="3" r="2" fill={color} />
    </svg>
  )
}

export function Title({ section, size = 40, subtitle = true, gap = 24 }) {
  const { palette } = useInvite()
  return (
    <Enter effect="ink" style={{ marginBottom: gap }}>
      <EditableText sectionId={section.id} path="title" role="script" size={size} anim="letters" style={{ color: palette.primary, lineHeight: 1.12 }} />
      <Rule color={palette.primary} style={{ marginTop: 14 }} />
      {subtitle ? <EditableText sectionId={section.id} path="subtitle" role="body" size={12.5} anim="words" style={{ ...caps, color: palette.text, marginTop: 14, lineHeight: 1.6 }} /> : null}
    </Enter>
  )
}

const PETALS = [4, 17, 31, 46, 58, 71, 84, 94]

export function Petals() {
  const { mode } = useInvite()
  if (mode === 'edit') return null
  return (
    <div className="cg-petals" aria-hidden="true">
      {PETALS.map((left, i) => (
        <i key={left} style={{ left: `${left}%`, animationDelay: `${(i * 1.7) % 11}s`, animationDuration: `${10 + (i % 3) * 2}s` }} />
      ))}
    </div>
  )
}

// Drawings and layouts that several classic templates have in common.
import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import Confetti from 'react-confetti'
import { useInvite } from '../../render/InviteContext.js'
import { mainDate } from '../../core/document.js'
import { alpha, MONTHS, parseDate } from '../../core/utils.js'
import { Loop } from './stage.jsx'
import { SCREEN } from './screen.js'

export const Pin = ({ size = 14, color }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={color} aria-hidden="true" style={{ display: 'block', flex: 'none' }}>
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
  </svg>
)

/** A round button with a bouncing arrow at the bottom of a section; takes guests to the next one. */
export function Down({ color, size = 32, bottom = 12, background = 'rgba(255,255,255,0.78)', ring = alpha(color, 0.27), shadow = `0 4px 14px ${alpha(color, 0.18)}` }) {
  const { mode } = useInvite()
  const next = (e) => mode !== 'edit' && e.currentTarget.closest('section')?.nextElementSibling?.scrollIntoView({ behavior: 'smooth' })
  return (
    <Loop aria-hidden="true" onClick={next} animate={{ y: [0, 5, 0] }} transition={{ duration: 1.6 }} style={{ position: 'absolute', zIndex: 20, bottom, left: '50%', width: size, height: size, marginLeft: -size / 2, borderRadius: '50%', display: 'grid', placeItems: 'center', cursor: 'pointer', background, border: `1.2px solid ${ring}`, boxShadow: shadow }}>
      <svg viewBox="0 0 16 10" width={size * 0.375} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1.5 1.5 L8 8 L14.5 1.5" opacity="0.9" />
      </svg>
    </Loop>
  )
}

/** The little stars rising from the seal of a closed envelope. */
export const OpenerStars = ({ color, size = 11, top = 352, lift = 6, spread = 9 }) =>
  [0, 1, 2, 3, 4, 5].map((i) => (
    <Loop
      key={i}
      aria-hidden="true"
      animate={{ opacity: [0, 0.85, 0], scale: [0.5, 1.25, 0.5], y: [0, -15 - i * lift, -32], x: (i % 2 ? -1 : 1) * (14 + i * spread) }}
      transition={{ duration: 2.6 + i * 0.4, delay: i * 0.45 }}
      style={{ position: 'absolute', left: 190, top, opacity: 0, fontSize: size, color, textShadow: `0 0 8px ${color}`, pointerEvents: 'none' }}
    >
      ✦
    </Loop>
  ))

/** One rose petal, for <FallingPetals>. */
export const Petal = ({ fill, line, light }) => (
  <svg viewBox="0 0 24 32" width="100%" fill="none" style={{ display: 'block' }}>
    <path d="M12 2 C6 7, 3 17, 12 30 C21 17, 18 7, 12 2 Z" fill={fill} fillOpacity="0.84" stroke={line} strokeWidth="0.75" />
    <path d="M12 4 C11 11, 10 19, 12 28" stroke={line} strokeWidth="0.65" strokeLinecap="round" opacity="0.8" />
    <path d="M12 11 Q8 14 6 17" stroke={line} strokeWidth="0.45" strokeLinecap="round" opacity="0.65" />
    <path d="M12 16 Q16 19 18 22" stroke={line} strokeWidth="0.45" strokeLinecap="round" opacity="0.65" />
    {light ? <path d="M12 6 C10 10, 8 16, 12 24" stroke={light} strokeWidth="0.45" strokeLinecap="round" opacity="0.5" /> : null}
  </svg>
)

/**
 * Events left and right of a winding line.
 * row: height of one event; stops: [[offset, colour, opacity]...] of the line;
 * dot(y): what marks an event on the line; children(event, index, isLeft): the event itself
 */
export function CurveTimeline({ id, events, row = 155, min = 400, maxWidth = 420, stops, width = 2.2, dash, dot, style, children }) {
  const height = Math.max(min, events.length * row)
  const dots = events.map((_, i) => 25 + i * row + row / 2)
  const path = dots.slice(1).reduce((d, y, i) => {
    const bow = 200 + (i % 2 ? -45 : 45)
    return `${d} C ${bow} ${dots[i] + row / 3}, ${bow} ${y - row / 3}, 200 ${y}`
  }, `M 200 ${dots[0]}`)
  return (
    <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth, minHeight: height, ...style }}>
      <svg viewBox={`0 0 400 ${height}`} preserveAspectRatio="none" fill="none" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        <defs>
          <linearGradient id={`curve-${id}`} x1="0" y1="0" x2="0" y2="1">
            {stops.map(([at, color, opacity]) => (
              <stop key={at} offset={at} stopColor={color} stopOpacity={opacity} />
            ))}
          </linearGradient>
        </defs>
        {events.length > 1 ? <path d={path} stroke={`url(#curve-${id})`} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} /> : null}
        {dots.map(dot)}
      </svg>
      {events.map((ev, i) => (
        <div key={i} style={{ position: 'relative', minHeight: row, display: 'flex', alignItems: 'center', justifyContent: i % 2 ? 'flex-end' : 'flex-start' }}>
          {children(ev, i, i % 2 === 0)}
        </div>
      ))}
    </div>
  )
}

/** The month of a calendar section: { month, year, target, cells } (null for the empty cells before the 1st). */
export function useMonth(section) {
  const { doc } = useInvite()
  const d = parseDate(section.content.date || mainDate(doc).date)
  if (!d) return null
  const blanks = new Date(d.getFullYear(), d.getMonth(), 1).getDay()
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  return {
    month: MONTHS[d.getMonth()],
    year: String(d.getFullYear()),
    target: d.getDate(),
    cells: [...Array(blanks).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)],
  }
}

const HEART = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'

/** The heart drawn around the wedding day once `on` is true. */
export function DateHeart({ on, color, size = 36 }) {
  const { mode } = useInvite()
  const still = mode === 'edit'
  if (!on && !still) return null
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={{ position: 'absolute', left: '50%', top: '50%', width: size, height: size, margin: `${-size / 2}px 0 0 ${-size / 2}px` }}>
      <motion.path d={HEART} stroke={color} strokeWidth="1.2" fill={color} initial={still ? false : { pathLength: 0, fillOpacity: 0 }} animate={{ pathLength: 1, fillOpacity: 0.15 }} transition={{ pathLength: { duration: 0.7, ease: 'easeOut' }, fillOpacity: { delay: 0.7, duration: 0.3 } }} />
    </svg>
  )
}

/**
 * Cupid's arrow: flies through the section to the wedding day, then hearts and confetti.
 * Returns { box, cell, hit, flight }: refs for the section's content box and the day, whether the
 * arrow has landed, and what to draw on top.
 */
export function useArrow({ src, colors, ms = 2500 }) {
  const { mode, zoom } = useInvite()
  const box = useRef(null)
  const cell = useRef(null)
  const seen = useInView(box, { amount: 0.4 }) && mode !== 'edit'
  const [path, setPath] = useState('')
  const [phase, setPhase] = useState('idle') // idle -> fly -> hit -> rest
  useEffect(() => {
    if (!seen || !cell.current) return
    const area = box.current.getBoundingClientRect()
    const day = cell.current.getBoundingClientRect()
    const [w, h] = [area.width / zoom, area.height / zoom]
    const x = (day.left + day.width / 2 - area.left) / zoom
    const y = (day.top + day.height / 2 - area.top) / zoom
    const timers = [
      setTimeout(() => {
        setPath(`M ${w * 0.2} ${h + 50} C ${w * 0.2 - 50} ${h * 0.3}, ${w * 0.9} ${h * 0.05}, ${w * 0.6} ${h * 0.2} C ${w * 0.2} ${h * 0.3}, ${x} ${y - 60}, ${x} ${y - 5}`)
        setPhase('fly')
      }, 50),
      setTimeout(() => setPhase('hit'), ms),
      setTimeout(() => setPhase('rest'), ms + 4000),
    ]
    return () => {
      timers.forEach(clearTimeout)
      setPhase('idle')
    }
  }, [seen, zoom, ms])
  const flying = phase === 'fly'
  const flight =
    phase === 'idle' || phase === 'rest' ? null : (
      <>
        {phase === 'hit' ? <Confetti width={390} height={SCREEN} recycle={false} numberOfPieces={350} gravity={0.4} initialVelocityY={25} tweenDuration={4000} colors={colors} style={{ zIndex: 100, pointerEvents: 'none' }} /> : null}
        <motion.div
          aria-hidden="true"
          style={{ position: 'absolute', top: 0, left: 0, width: 60, height: 60, zIndex: 35, pointerEvents: 'none', offsetPath: `path("${path}")`, offsetAnchor: '100% 0%', offsetRotate: 'auto 45deg' }}
          initial={{ offsetDistance: '0%' }}
          animate={{ offsetDistance: '100%', opacity: flying ? 1 : 0, scale: flying ? 1 : [1, 1.4, 0.8, 0] }}
          transition={{ offsetDistance: { duration: ms / 1000, ease: 'easeInOut' }, opacity: { duration: 0.6, delay: 0.1 }, scale: { duration: 0.4 } }}
        >
          <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </motion.div>
      </>
    )
  return { box, cell, hit: phase === 'hit' || phase === 'rest', flight }
}

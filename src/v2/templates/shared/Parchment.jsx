// The rolled-up parchment of Pink Blossom: guests pull a cord and the scroll opens with the text.
// Same drawing as components/ParchmentRevealWithThread.jsx, but it grows with a long message.
import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useMotionValue, useTransform } from 'framer-motion'
import { useInvite } from '../../render/InviteContext.js'
import { Loop, T } from './stage.jsx'
import { vh } from './screen.js'

const GOLD = '#B58A45'
const line = (w, o, kind = 'solid') => `${w}px ${kind} rgba(181,138,69,${o})`
const PAPER = 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/%3E%3C/svg%3E")'
const cover = { position: 'absolute', inset: 0, pointerEvents: 'none' }

const Corner = ({ turn, at }) => (
  <span style={{ position: 'absolute', width: 48, height: 48, transform: `rotate(${turn}deg)`, pointerEvents: 'none', ...at }}>
    <svg viewBox="0 0 60 60" fill="none" width="48" height="48" style={{ display: 'block' }}>
        <path d="M4 4C4 4 12 4 18 8C24 12 28 20 30 28C32 20 36 12 42 8C48 4 56 4 56 4"
          stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.6" fill="none" />
        <path d="M4 4C4 4 8 12 8 20C8 28 6 36 4 44"
          stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" opacity="0.4" fill="none" />
        <circle cx="4" cy="4" r="2" fill="currentColor" opacity="0.5" />
        <circle cx="18" cy="10" r="1.2" fill="currentColor" opacity="0.35" />
        <path d="M6 6C10 6 14 8 16 12" stroke="currentColor" strokeWidth="0.6" opacity="0.3" fill="none" />
        <path d="M8 8Q14 6 16 14Q10 12 8 8Z" fill="currentColor" opacity="0.12" />
        <path d="M10 4Q16 2 20 8Q14 10 10 4Z" fill="currentColor" opacity="0.1" />
      </svg>
  </span>
)

const Ornament = ({ flip, at }) => (
  <span style={{ position: 'absolute', left: '50%', marginLeft: -50, pointerEvents: 'none', ...at }}>
    <svg viewBox="0 0 120 24" fill="none" width="100" height="20" style={{ display: 'block', transform: flip ? 'scaleY(-1)' : undefined }}
    >
      <circle cx="60" cy="12" r="6" stroke="currentColor" strokeWidth="0.8" fill="none" opacity="0.5" />
      <circle cx="60" cy="12" r="3" stroke="currentColor" strokeWidth="0.6" fill="none" opacity="0.4" />
      <circle cx="60" cy="12" r="1.2" fill="currentColor" opacity="0.45" />
      <path d="M54 12C50 8 42 6 34 8C38 10 42 14 46 12C44 16 38 18 32 16"
        stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" fill="none" opacity="0.4" />
      <path d="M40 9C38 7 34 6 30 7" stroke="currentColor" strokeWidth="0.5" fill="none" opacity="0.3" />
      <path d="M24 12L16 12" stroke="currentColor" strokeWidth="0.5" fill="none" opacity="0.25" />
      <circle cx="30" cy="10" r="1" fill="currentColor" opacity="0.3" />
      <circle cx="22" cy="12" r="0.8" fill="currentColor" opacity="0.25" />
      <path d="M66 12C70 8 78 6 86 8C82 10 78 14 74 12C76 16 82 18 88 16"
        stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" fill="none" opacity="0.4" />
      <path d="M80 9C82 7 86 6 90 7" stroke="currentColor" strokeWidth="0.5" fill="none" opacity="0.3" />
      <path d="M96 12L104 12" stroke="currentColor" strokeWidth="0.5" fill="none" opacity="0.25" />
      <circle cx="90" cy="10" r="1" fill="currentColor" opacity="0.3" />
      <circle cx="98" cy="12" r="0.8" fill="currentColor" opacity="0.25" />
    </svg>
  </span>
)

const SideDots = ({ at }) => (
  <svg viewBox="0 0 8 60" width="6" height="50" fill="currentColor" aria-hidden="true" style={{ position: 'absolute', top: '50%', marginTop: -25, ...at }}>
    <circle cx="4" cy="10" r="1.5" opacity="0.25" />
    <circle cx="4" cy="30" r="2" opacity="0.3" />
    <circle cx="4" cy="50" r="1.5" opacity="0.25" />
    <path d="M4 14V26M4 34V46" stroke="currentColor" strokeWidth="0.4" opacity="0.2" />
  </svg>
)

function Roller({ flip }) {
  const knob = (side, out, w, h, colours) => (
    <span style={{ position: 'absolute', [side]: -out, top: '50%', marginTop: -h / 2, width: w, height: h, borderRadius: side === 'left' ? '99px 0 0 99px' : '0 99px 99px 0', background: `linear-gradient(to bottom, ${colours})`, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
  )
  return (
    <div aria-hidden="true" style={{ position: 'relative', zIndex: 3, width: '106%', height: 28, flex: 'none', borderRadius: 99, marginTop: flip ? -1 : 0, background: `linear-gradient(to ${flip ? 'top' : 'bottom'}, #724e1d 0%, #d4b581 20%, #f5e7d3 50%, #b6985a 80%, #573a14 100%)`, boxShadow: '0 15px 25px rgba(74,40,16,0.4)' }}>
      {['left', 'right'].map((side) => (
        <span key={side}>
          {knob(side, 12, 20, 36, '#724e1d, #d4af37, #573a14')}
          {knob(side, 20, 12, 20, '#573a14, #d4af37, #3d280d')}
        </span>
      ))}
    </div>
  )
}

const Arrow = ({ color }) => (
  <Loop as="svg" animate={{ y: [0, 3, 0] }} transition={{ duration: 1.2 }} viewBox="0 0 14 14" width="14" height="14" fill="none" aria-hidden="true">
    <path d="M7 1v9M3 7l4 4 4-4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Loop>
)

/** `hint`: path of the "PULL DOWN" text in the section; children(open): the text on the paper. */
export default function Parchment({ section, hint = 'pullText', ornament, colours, children }) {
  const { mode } = useInvite()
  const still = mode === 'edit'
  const box = useRef(null)
  const paper = useRef(null)
  const visible = useInView(box, { amount: 0.15 })
  const [state, setState] = useState('closed') // closed -> pulled -> open
  const open = still || (visible && state === 'open')
  const [tall, setTall] = useState(vh(75))
  const cord = useMotionValue(0)
  const progress = useMotionValue(still ? 1 : 0)
  const height = useTransform(progress, [0, 1], [vh(8), tall])

  useEffect(() => {
    const watch = new ResizeObserver(() => paper.current && setTall(paper.current.offsetHeight))
    watch.observe(paper.current)
    return () => watch.disconnect()
  }, [])
  // Rolled up again whenever the guest scrolls away.
  useEffect(() => {
    if (still || visible) return
    cord.set(0)
    progress.set(0)
    const t = setTimeout(() => setState('closed'))
    return () => clearTimeout(t)
  }, [visible, still, cord, progress])

  const pull = () => {
    if (still || state !== 'closed') return
    setState('pulled')
    animate(cord, -300, { duration: 0.6, ease: 'easeIn' }).then(() => {
      setState('open')
      animate(progress, 1, { type: 'spring', stiffness: 80, damping: 20 })
    })
  }
  const release = () => (cord.get() > 54 ? pull() : animate(cord, 0, { type: 'spring', stiffness: 200, damping: 25 }))

  return (
    <div ref={box} style={{ position: 'relative', zIndex: 20, width: '100%', minHeight: vh(100), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 0' }}>
      {open ? null : (
        <motion.div drag="y" dragConstraints={{ top: 0, bottom: 180 }} dragElastic={0} dragMomentum={false} onDragEnd={release} style={{ y: cord, position: 'absolute', top: 0, left: '50%', x: '-50%', zIndex: 5, touchAction: 'none' }}>
          <Loop animate={{ rotate: [-1.5, 1.5, -1.5] }} transition={{ duration: 3.5 }} role="button" tabIndex={0} aria-label="Open the message" onClick={pull} onKeyDown={(e) => e.key === 'Enter' && pull()} style={{ transformOrigin: 'top center', display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'grab' }}>
            <span style={{ width: 6, height: 420, marginTop: -335, borderRadius: 99, boxShadow: '0 8px 18px rgba(0,0,0,0.4)', background: `repeating-linear-gradient(45deg, ${colours[0]}, ${colours[0]} 3.5px, ${colours[1]} 3.5px, ${colours[1]} 7.5px, ${colours[2]} 7.5px, ${colours[2]} 11px)` }} />
            <Loop animate={{ y: [0, 6, 0] }} transition={{ duration: 1.5 }} style={{ marginTop: -10, filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.35))' }}>
              <img src={ornament} alt="" draggable={false} style={{ display: 'block', width: 170, maxWidth: 'none', pointerEvents: 'none' }} />
            </Loop>
            <Loop animate={{ y: [0, 5, 0], scale: [0.98, 1.02, 0.98] }} transition={{ duration: 1.8 }} style={{ marginTop: 4, padding: '8px 20px', borderRadius: 99, display: 'flex', alignItems: 'center', gap: 8, background: 'linear-gradient(135deg, rgba(255,255,255,0.97), rgba(250,243,228,0.95))', border: `1.8px solid ${colours[1]}`, boxShadow: `0 6px 22px ${colours[1]}66, 0 0 0 1px ${colours[0]}99` }}>
              <Arrow color={colours[1]} />
              <T s={section} p={hint} role="heading" size={11.5} style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.24em', color: colours[1], whiteSpace: 'nowrap' }} />
              <Arrow color={colours[1]} />
            </Loop>
          </Loop>
        </motion.div>
      )}
      <div style={{ position: 'relative', width: '90%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Roller />
        <motion.div style={{ position: 'relative', width: '100%', height, overflow: 'hidden', background: '#FDF8EF', boxShadow: 'inset 0 0 40px rgba(138,100,39,0.15), 0 20px 40px rgba(0,0,0,0.15)', borderLeft: line(1, 0.3), borderRight: line(1, 0.3) }}>
          <div style={{ ...cover, opacity: 0.35, mixBlendMode: 'multiply', backgroundImage: PAPER }} />
          <div style={{ ...cover, opacity: 0.4, background: 'linear-gradient(90deg, rgba(138,100,39,0.15) 0%, transparent 6%, transparent 94%, rgba(138,100,39,0.15) 100%)' }} />
          <div style={{ ...cover, opacity: 0.6, background: 'linear-gradient(180deg, rgba(0,0,0,0.1), transparent 32px), linear-gradient(0deg, rgba(0,0,0,0.1), transparent 32px)' }} />
          <div ref={paper} style={{ position: 'absolute', top: 0, left: 0, right: 0, minHeight: vh(75), padding: 20, display: 'flex' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 0, padding: 16, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', border: line(1, 0.45), color: GOLD }}>
              <div style={{ ...cover, inset: -5, border: line(1, 0.2) }} />
              <div style={{ ...cover, inset: -9, border: line(0.5, 0.1) }} />
              <div style={{ ...cover, inset: 3, border: line(1, 0.2, 'dotted') }} />
              <Corner turn={0} at={{ top: -6, left: -6 }} />
              <Corner turn={90} at={{ top: -6, right: -6 }} />
              <Corner turn={270} at={{ bottom: -6, left: -6 }} />
              <Corner turn={180} at={{ bottom: -6, right: -6 }} />
              <Ornament at={{ top: -12 }} />
              <Ornament flip at={{ bottom: -12 }} />
              <SideDots at={{ left: -2 }} />
              <SideDots at={{ right: -2 }} />
              <div style={{ position: 'relative', zIndex: 1 }}>{children(open)}</div>
            </div>
          </div>
        </motion.div>
        <Roller flip />
      </div>
    </div>
  )
}

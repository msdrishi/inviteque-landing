// Building blocks for V2 versions of the classic templates: full-screen painted sections,
// their slow scroll-in motion, falling petals and the countdown.
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useInvite } from '../../render/InviteContext.js'
import { EditableText, SectionFrame } from '../../render/editable.jsx'
import { safeUrl } from '../../core/utils.js'
import { SCREEN } from './screen.js'

/** A picture that fills its section. */
export function ArtBg({ src, position = 'center bottom', eager = false, style }) {
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', maxWidth: 'none', objectFit: 'cover', objectPosition: position, pointerEvents: 'none', zIndex: 0, ...style }}
    />
  )
}

/** One full-screen section: text in a centred column on top of its painting. */
export function ArtSection({ section, src, position, eager, pad, minHeight = SCREEN, style, artStyle, behind = null, children }) {
  return (
    <SectionFrame
      section={section}
      style={{ width: '100%', minHeight, display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'hidden', padding: pad, ...style }}
    >
      {src ? <ArtBg src={src} position={position} eager={eager} style={artStyle} /> : null}
      {behind}
      {children}
    </SectionFrame>
  )
}

// ---------------------------------------------------------------------------
// Motion. The editor shows everything at rest.
// ---------------------------------------------------------------------------

const EASE = [0.22, 1, 0.36, 1]
const LineMotion = createContext(null)
const lineVariants = ({ y = 12, duration = 2.2 } = {}) => ({ hidden: { opacity: 0, y }, show: { opacity: 1, y: 0, transition: { duration, ease: EASE } } })

/** Shows the <Line>s inside it one after another whenever it scrolls into view. `when={false}` holds them back. */
export function Stagger({ when = true, gap = 0.35, delay = 0, once = false, amount = 0.15, line, style, className, children }) {
  const { mode } = useInvite()
  const variants = useMemo(() => ({ hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } }), [gap, delay])
  const lines = useMemo(() => lineVariants(line), [line?.y, line?.duration]) // eslint-disable-line react-hooks/exhaustive-deps
  if (mode === 'edit') {
    return (
      <div style={style} className={className}>
        {children}
      </div>
    )
  }
  return (
    <LineMotion.Provider value={lines}>
      <motion.div style={style} className={className} variants={variants} initial="hidden" whileInView={when ? 'show' : undefined} viewport={{ once, amount }}>
        {children}
      </motion.div>
    </LineMotion.Provider>
  )
}

export function Line({ style, className, children }) {
  const variants = useContext(LineMotion)
  if (!variants) {
    return (
      <div style={style} className={className}>
        {children}
      </div>
    )
  }
  return (
    <motion.div style={style} className={className} variants={variants}>
      {children}
    </motion.div>
  )
}

/** Any text of a section: `s` = the section, `p` = where the text lives in it. */
export const T = ({ s, p, ...rest }) => <EditableText sectionId={s.id} path={p} {...rest} />

/** A text on its own line of a <Stagger>. */
export const TextLine = ({ wrap, ...rest }) => (
  <Line style={{ maxWidth: '100%', ...wrap }}>
    <T {...rest} />
  </Line>
)

/** Endless small movement (floating icons, glints). Still in the editor. */
export function Loop({ as = 'div', animate, transition, style, className, children, ...rest }) {
  const { mode } = useInvite()
  const Still = as
  const Moving = motion[as]
  if (mode === 'edit') {
    return (
      <Still style={style} className={className} {...rest}>
        {children}
      </Still>
    )
  }
  return (
    <Moving style={style} className={className} animate={animate} transition={{ repeat: Infinity, ease: 'easeInOut', ...transition }} {...rest}>
      {children}
    </Moving>
  )
}

/** Appears once per scroll into view; `from` is its hidden state. */
export function Appear({ from = { opacity: 0, y: 16 }, duration = 1.8, delay = 0, once = false, amount = 0.2, ease = EASE, style, className, children }) {
  const { mode } = useInvite()
  if (mode === 'edit') {
    return (
      <div style={style} className={className}>
        {children}
      </div>
    )
  }
  const to = Object.fromEntries(Object.keys(from).map((k) => [k, k === 'opacity' || k === 'scale' ? 1 : 0]))
  return (
    <motion.div style={style} className={className} initial={from} whileInView={to} viewport={{ once, amount }} transition={{ duration, delay, ease }}>
      {children}
    </motion.div>
  )
}

/**
 * Calls `read(el, view)` now and on every scroll or resize; `view` = { top, height } of what guests
 * see. Works in the page as well as inside the preview phone, whose own scroller Framer's
 * useScroll would not see.
 */
export function useOnScroll(ref, read, on = true) {
  const latest = useRef(read)
  useEffect(() => {
    latest.current = read
  })
  useEffect(() => {
    if (!on) return
    let frame = 0
    const measure = () => {
      frame = 0
      const el = ref.current
      if (el) latest.current(el, el.closest('.v2-scroller')?.getBoundingClientRect() || { top: 0, height: window.innerHeight })
    }
    const onScroll = () => (frame ||= requestAnimationFrame(measure))
    measure()
    document.addEventListener('scroll', onScroll, { capture: true, passive: true }) // also hears inner scrollers
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('scroll', onScroll, { capture: true })
      window.removeEventListener('resize', onScroll)
    }
  }, [ref, on])
}

/**
 * Springy 0 → 1 while `ref` travels up the screen: 0 when its top reaches `from` (share of the
 * screen height), 1 when it is centred.
 */
export function useArrival(ref, { from = 0.85, spring = { stiffness: 42, damping: 16, mass: 1.2 } } = {}) {
  const { mode } = useInvite()
  const raw = useMotionValue(mode === 'edit' ? 1 : 0)
  useOnScroll(
    ref,
    (el, view) => {
      const box = el.getBoundingClientRect()
      const start = view.height * from
      const end = (view.height - box.height) / 2
      raw.set(Math.min(1, Math.max(0, (start - (box.top - view.top)) / (start - end))))
    },
    mode !== 'edit'
  )
  return useSpring(raw, spring)
}

// ---------------------------------------------------------------------------
// Decoration
// ---------------------------------------------------------------------------

/** Petals (`src` picture, or a drawing as children) drifting down both edges. Not in the editor. */
export function FallingPetals({ src, count = 20, shadow = 'none', children }) {
  const { mode } = useInvite()
  const petals = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const rand = (offset) => {
          const x = Math.sin(i * 9.301 + offset * 7.583) * 43758.5453
          return x - Math.floor(x)
        }
        const drift = (i % 2 ? 1 : -1) * (10 + rand(4) * 40)
        const turn = rand(7) * 360
        return {
          left: `${i % 2 ? 82 + rand(0) * 18 : rand(0) * 18}%`,
          size: 10 + rand(3) * 13,
          opacity: 0.55 + rand(10) * 0.4,
          scale: 0.7 + rand(11) * 0.4,
          x: [0, drift, drift * 0.7, drift * 0.4],
          rotate: [turn, turn + (1.2 + rand(8)) * (rand(9) > 0.5 ? 360 : -360)],
          duration: 9 + rand(1) * 14,
          delay: rand(2) * 10,
        }
      }),
    [count]
  )
  if (mode === 'edit') return null
  return (
    <div aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: SCREEN, overflow: 'hidden', pointerEvents: 'none', zIndex: 10 }}>
      {petals.map((p, i) => (
        <motion.div
          key={i}
          style={{ position: 'absolute', top: '-8%', left: p.left, width: p.size, opacity: p.opacity, scale: p.scale, filter: shadow }}
          animate={{ y: [0, SCREEN * 1.15], x: p.x, rotate: p.rotate }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
        >
          {src ? <img src={src} alt="" draggable={false} style={{ display: 'block', width: '100%', height: 'auto' }} /> : children}
        </motion.div>
      ))}
    </div>
  )
}

/** Texts inside with `anim="letters"` rise in letter by letter; `anim="words"` fly together. */
export function Letters({ effect = 'rise', when = true, delay = 0.3, step = 100, style, children }) {
  const { mode } = useInvite()
  const [seen, setSeen] = useState(false)
  if (mode === 'edit') return <div style={style}>{children}</div>
  return (
    <motion.div className={`v2-letters is-${effect}${when && seen ? ' is-in' : ''}`} style={{ ...style, '--d': `${delay}s`, '--step': `${step}ms` }} onViewportEnter={() => setSeen(true)} onViewportLeave={() => setSeen(false)}>
      {children}
    </motion.div>
  )
}

/** A link that does nothing in the editor, so a click there only selects. */
export function InviteLink({ href, style, className, children }) {
  const { mode } = useInvite()
  const url = safeUrl(href)
  if (!url) return null
  return (
    <a href={mode === 'edit' ? undefined : url} target="_blank" rel="noopener noreferrer" className={className} style={{ textDecoration: 'none', ...style }}>
      {children}
    </a>
  )
}

/** "SCROLL" with a bouncing arrow at the bottom of a hero. */
export function ScrollHint({ s, color, role = 'small', size = 9.5, bottom = 13, style }) {
  const { opened, mode } = useInvite()
  const box = useRef(null)
  if (!s.content.scrollText || s.styles?.scrollText?.hidden) return null
  const next = () => mode !== 'edit' && box.current?.closest('section')?.nextElementSibling?.scrollIntoView({ behavior: 'smooth' })
  return (
    <div ref={box} onClick={next} style={{ position: 'absolute', bottom, left: 0, right: 0, zIndex: 20, display: 'flex', justifyContent: 'center', cursor: 'pointer', opacity: opened ? 1 : 0, transition: 'opacity 1.2s ease 2.4s' }}>
      <Loop animate={{ y: [0, 4, 0] }} transition={{ duration: 2 }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
        <T s={s} p="scrollText" role={role} size={size} style={{ letterSpacing: '0.24em', textTransform: 'uppercase', color, opacity: 0.75, fontWeight: 700, ...style }} />
        <svg viewBox="0 0 16 10" width="12" height="7" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" style={{ opacity: 0.75 }} aria-hidden="true">
          <path d="M1 1.5 L8 8 L15 1.5" />
        </svg>
      </Loop>
    </div>
  )
}

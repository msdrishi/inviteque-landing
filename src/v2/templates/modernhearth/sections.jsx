// Modern Hearth in the live editor. Every number here is the phone layout of the classic
// template (src/pages/TemplateModernHearth.jsx) on a 390px wide screen.
import { Fragment, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { QRCode } from 'react-qr-code'
import WaterRevealImage from '../../../components/WaterRevealImage.jsx'
import { useInvite } from '../../render/InviteContext.js'
import { EditableImage, FreeLayers, SectionFrame } from '../../render/editable.jsx'
import { alpha, formatDateLong } from '../../core/utils.js'
import { ArtSection, InviteLink, Line, Loop, Stagger, T, TextLine } from '../shared/stage.jsx'
import { dateParts, SCREEN, timeLine, useCountdown, venueLink, vh } from '../shared/screen.js'
import ClassicRsvp from '../shared/ClassicRsvp.jsx'

const column = { position: 'relative', zIndex: 10, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }
const slow = { y: 22, duration: 1.6 }
const reveal = { gap: 0.45, delay: 0.3, amount: 0.35, line: slow }
const tiny = (color) => ({ fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', lineHeight: 1.5, color })

const Icon = ({ size = 12, color, width = 2, children }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}>
    {children}
  </svg>
)
const PIN = (
  <>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </>
)

const Rule = () => {
  const { palette } = useInvite()
  return <div aria-hidden="true" style={{ width: 48, height: 1.5, background: alpha(palette.accent, 0.3), marginTop: 12 }} />
}

/** Small green line, big title, short gold line. */
function Heading({ section, small = 'kicker', role = 'heading', size = 28, style }) {
  const { palette } = useInvite()
  const caps = role === 'heading' ? { textTransform: 'uppercase', letterSpacing: '0.025em', lineHeight: 1.5 } : { lineHeight: 1.25 }
  return (
    <>
      <TextLine s={section} p={small} role="body" size={11} multiline style={{ ...tiny(palette.soft), marginBottom: 4 }} />
      <TextLine s={section} p="title" role={role} size={size} multiline style={{ fontWeight: 700, color: palette.primary, ...caps, ...style }} />
      <Line>
        <Rule />
      </Line>
    </>
  )
}

/** The heading of the sections a customer adds. */
const Title = ({ section, subtitle }) => {
  const { palette } = useInvite()
  return (
    <Stagger {...reveal} style={{ ...column, marginBottom: 28 }}>
      <Heading section={section} />
      {subtitle ? <TextLine s={section} p="subtitle" role="body" size={12} multiline style={{ lineHeight: 1.6, color: palette.text, marginTop: 12 }} /> : null}
    </Stagger>
  )
}

// ---------------------------------------------------------------------------
// The ribbon
// ---------------------------------------------------------------------------

const PAPER = ['#E89118', '#B77A16', '#456B2B', '#687A3B', '#B85C32', '#6B351D']

/** One burst of paper confetti from the middle. */
function Confetti() {
  const canvas = useRef(null)
  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext?.('2d')
    if (!ctx) return
    const w = (el.width = el.offsetWidth)
    const h = (el.height = el.offsetHeight)
    const rand = Math.random
    const bits = Array.from({ length: 100 }, () => ({ x: w / 2, y: h / 2, vx: (rand() - 0.5) * 20, vy: (rand() - 0.7) * 22 - 5, size: rand() * 8 + 6, color: PAPER[Math.floor(rand() * PAPER.length)], turn: rand() * Math.PI * 2, spin: (rand() - 0.5) * 0.2 }))
    let frame
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      let flying = false
      for (const b of bits) {
        b.vx *= 0.98
        b.vy = b.vy * 0.98 + 0.45
        b.x += b.vx
        b.y += b.vy
        b.turn += b.spin
        if (b.y > h + 20) continue
        flying = true
        ctx.save()
        ctx.translate(b.x, b.y)
        ctx.rotate(b.turn)
        ctx.fillStyle = b.color
        ctx.fillRect(-b.size / 2, -b.size / 2, b.size, b.size * 0.6)
        ctx.restore()
      }
      if (flying) frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [])
  return <canvas ref={canvas} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 40, pointerEvents: 'none' }} />
}

/** Half of the ribbon; it whirls down once cut. */
function RibbonHalf({ side, cut }) {
  const { pack } = useInvite()
  const s = side === 'left' ? 1 : -1
  const fall = {
    x: ['0%', '15%', '50%', '85%', '110%'].map((x) => (s > 0 && x !== '0%' ? `-${x}` : x)),
    y: [0, 20, 55, 85, 110].map(vh),
    rotate: [0, 30, 60, 75, 85].map((v) => v * s),
    skewY: [0, 22, -15, 8, 0].map((v) => v * s),
    scaleX: [1, 0.94, 0.87, 0.91, 0.82],
    transition: { duration: 3.8, times: [0, 0.25, 0.5, 0.75, 1], ease: [0.25, 1, 0.5, 1] },
  }
  return (
    <motion.div animate={cut ? fall : { x: '0%', y: 0, rotate: 0, skewY: 0, scaleX: 1, transition: { duration: 0 } }} style={{ position: 'absolute', inset: 0, clipPath: s > 0 ? 'inset(0 50% 0 0)' : 'inset(0 0 0 50%)', transformOrigin: `${side} center`, filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.18))' }}>
      <img src={pack.art.ribbon} alt="" draggable={false} style={{ display: 'block', width: '100%', height: '100%', maxWidth: 'none', objectFit: 'fill' }} />
    </motion.div>
  )
}

const OPEN_MS = 3000

function Opener({ section, onTap, onReveal, onOpened }) {
  const { mode, zoom, palette, pack } = useInvite()
  const edit = mode === 'edit'
  const [cut, setCut] = useState(false)
  const stage = useRef(null)
  const scissors = useRef(null)
  const dragged = useRef(false)
  const done = useRef(onOpened)
  useEffect(() => {
    done.current = onOpened
  })
  useEffect(() => {
    if (!cut) return
    const t = setTimeout(() => (edit ? setCut(false) : done.current?.()), edit ? 3800 : OPEN_MS)
    return () => clearTimeout(t)
  }, [cut, edit])

  const open = () => {
    if (cut) return
    onTap?.()
    setCut(true)
    if (!edit) onReveal?.()
  }
  const onDrag = () => {
    dragged.current = true
    const a = scissors.current.getBoundingClientRect()
    const b = stage.current.getBoundingClientRect()
    const reach = 75 * (b.width / 390)
    if (Math.abs(a.left + a.width / 2 - b.left - b.width / 2) < reach && Math.abs(a.top + a.height / 2 - b.top - b.height / 2) < reach) open()
  }
  const drag = edit ? {} : { drag: true, dragConstraints: stage, dragElastic: 0.15, onDrag, whileHover: { scale: 1.1 }, whileDrag: { scale: 1.15 } }
  const words = { opacity: cut ? 0 : 1, transition: 'opacity 0.2s', pointerEvents: cut ? 'none' : undefined }

  const scene = (
    <div ref={stage} style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: 390, marginLeft: -195, overflow: 'hidden' }}>
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: palette.bg, opacity: cut && !edit ? 0 : 1, transition: 'opacity 2.2s ease-in-out 0.8s' }}>
        <img
          src={pack.art.hero}
          alt=""
          draggable={false}
          style={{ width: '100%', height: '100%', maxWidth: 'none', objectFit: 'cover', transformOrigin: 'top center', filter: `blur(${cut ? 0 : 8}px)`, transform: `scale(${cut ? 1.24 : 1.15})`, transition: 'filter 3.5s ease-out, transform 4.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </div>
      <div aria-hidden="true" style={{ position: 'absolute', top: '50%', left: '-24%', width: '150%', height: 600, marginTop: -300, zIndex: 30, pointerEvents: 'none' }}>
        <RibbonHalf side="left" cut={cut} />
        <RibbonHalf side="right" cut={cut} />
      </div>
      {cut ? <Confetti /> : null}
      <div style={{ ...column, ...words, position: 'absolute', zIndex: 31, top: 104, left: 0, padding: '0 24px' }}>
        <T s={section} p="invitedLine" role="body" size={11} multiline style={{ ...tiny(palette.soft), marginBottom: 4 }} />
        <T s={section} p="title" role="script" size={32} multiline style={{ fontWeight: 700, lineHeight: 1.5, color: palette.primary }} />
        <T s={section} p="hint" role="body" size={12} multiline style={{ fontWeight: 500, lineHeight: 1.625, maxWidth: 280, margin: '12px auto 0', color: palette.text }} />
      </div>
      <div style={{ ...column, ...words, position: 'absolute', zIndex: 50, bottom: '12%', left: 0 }}>
        <motion.div ref={scissors} {...drag} style={{ position: 'relative', width: 96, height: 96, display: 'grid', placeItems: 'center', cursor: 'grab', touchAction: 'none' }}>
          <img src={pack.art.scissors} alt="" draggable={false} style={{ width: 84, height: 84, objectFit: 'fill', pointerEvents: 'none', filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.3))' }} />
          <Loop animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 2 }} style={{ position: 'absolute', top: -28, left: '50%', width: 220, marginLeft: -110, display: 'flex', justifyContent: 'center' }}>
            <T s={section} p="badge" role="body" size={9} style={{ whiteSpace: 'nowrap', fontWeight: 700, letterSpacing: '0.1em', lineHeight: 1.5, padding: '2px 10px', borderRadius: 4, background: palette.primary, color: palette.light, border: `1px solid ${alpha(palette.band, 0.3)}`, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
          </Loop>
        </motion.div>
        <div style={{ marginTop: 8, padding: '4px 14px', borderRadius: 99, cursor: 'pointer', background: alpha(palette.surface, 0.9), border: `1px solid ${alpha(palette.band, 0.4)}`, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <T s={section} p="buttonText" role="body" size={10} style={{ fontWeight: 700, lineHeight: 1.5, color: palette.primary }} />
        </div>
      </div>
      {edit ? null : (
        <div style={words}>
          <FreeLayers section={section} />
        </div>
      )}
    </div>
  )

  if (edit) {
    return (
      <SectionFrame section={section} style={{ height: SCREEN, overflow: 'hidden', background: palette.bg }}>
        {scene}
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
      onPointerDown={() => (dragged.current = false)}
      onClick={() => !dragged.current && open()} // letting go of the scissors halfway is not a tap
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && open()}
      className="v2-film-opener"
      style={{ zoom, touchAction: 'none' }}
    >
      {scene}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------

function Hero({ section }) {
  const { palette, pack, opened } = useInvite()
  const c = section.content
  const d = dateParts(c.date)
  const half = { width: '45%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }
  const cell = { fontWeight: 600, lineHeight: 1.5, color: palette.primary }
  return (
    <ArtSection section={section} src={pack.art.hero} position="center" eager artStyle={{ transform: 'scale(1.24)', transformOrigin: 'top center' }} pad="125px 20px 0" style={{ background: palette.bg, height: SCREEN }}>
      <Stagger when={opened} gap={0.7} delay={0.4} amount={0.35} line={{ y: 20, duration: 1.8 }} style={column}>
        <TextLine s={section} p="kicker" role="body" size={10} multiline style={tiny(palette.soft)} />
        <TextLine s={section} p="name1" role="script" size={39} wrap={{ marginTop: 4 }} style={{ fontWeight: 700, lineHeight: 1.1, color: palette.primary, padding: '0 20px' }} />
        <TextLine s={section} p="name2" role="hand" size={23.4} wrap={{ marginTop: 37 }} style={{ fontWeight: 700, lineHeight: 1, color: palette.accent, padding: '0 20px' }} />
        <TextLine s={section} p="tagline" role="body" size={11} multiline wrap={{ marginTop: 4 }} style={{ fontWeight: 500, lineHeight: 1.625, maxWidth: 280, padding: '0 8px', color: palette.text }} />
        {d ? (
          <Line style={{ width: '100%', maxWidth: 290, marginTop: 4, padding: '8px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: `solid ${alpha(palette.band, 0.3)}`, borderWidth: '1px 0' }}>
            <div style={half}>
              <Icon color={palette.accent}>
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </Icon>
              <T s={section} p="date" display={d.full} role="body" size={10} style={cell} />
            </div>
            <span style={{ width: 1, height: 20, background: alpha(palette.band, 0.3) }} />
            <div style={half}>
              <Icon color={palette.accent}>
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </Icon>
              <T s={section} p="time" display={timeLine(c)} role="body" size={10} style={cell} />
            </div>
          </Line>
        ) : null}
        <Line style={{ marginTop: 8, maxWidth: 270, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          {c.address ? (
            <Icon size={14} color={palette.accent}>
              {PIN}
            </Icon>
          ) : null}
          <T s={section} p="address" role="body" size={10} multiline style={{ ...cell, lineHeight: 1.625, opacity: 0.9 }} />
        </Line>
      </Stagger>
    </ArtSection>
  )
}

const FLOWERS = Array.from({ length: 15 }, (_, i) => {
  const r = (n) => {
    const x = Math.sin(i * 9.301 + n * 7.583) * 43758.5453
    return x - Math.floor(x)
  }
  const drift = r(4) * 80 - 40
  return { left: `${r(0) * 100}%`, size: 12 + r(3) * 12, x: [0, drift, drift * 1.5], duration: 7 + r(1) * 6, delay: r(2) * 5 }
})
/** Marigold petals over the welcome board. Not in the editor. */
function Marigolds() {
  const { mode } = useInvite()
  if (mode === 'edit') return null
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 11 }}>
      {FLOWERS.map((f, i) => (
        <motion.svg key={i} viewBox="0 0 24 24" width={f.size} height={f.size} style={{ position: 'absolute', top: '-10%', left: f.left, opacity: 0.85 }} animate={{ y: [0, vh(110)], x: f.x, rotate: [0, 360] }} transition={{ duration: f.duration, delay: f.delay, repeat: Infinity, ease: 'linear' }}>
          <path d="M12 2 C16 10, 18 14, 12 22 C6 14, 8 10, 12 2 Z" fill="#E89118" />
          <circle cx="12" cy="12" r="3.5" fill="#B77A16" opacity="0.6" />
        </motion.svg>
      ))}
    </div>
  )
}

/** The welcome board: live words between the painted ornaments. */
function Board({ section }) {
  const { palette, pack } = useInvite()
  const slot = (top, height) => ({ position: 'absolute', zIndex: 10, left: 67, width: 270, top, height, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' })
  const words = { lineHeight: 1.3, color: palette.soft }
  return (
    <ArtSection section={section} src={pack.art.board} position="center" behind={<Marigolds />} style={{ height: SCREEN }}>
      <div style={slot(198, 46)}>
        <T s={section} p="kicker" role="serif" size={14.6} multiline style={{ fontWeight: 500, lineHeight: 1.4, letterSpacing: '0.02em', color: palette.primary }} />
      </div>
      <div style={slot(250, 122)}>
        <T s={section} p="title" role="accent" size={56} multiline style={{ lineHeight: 1.04, color: palette.primary }} />
      </div>
      <div style={slot(378, 94)}>
        <T s={section} p="message" role="serif" size={12.6} multiline style={{ ...words, fontWeight: 500 }} />
      </div>
      <div style={slot(486, 60)}>
        <T s={section} p="closing" role="serif" size={12.6} multiline style={{ ...words, fontWeight: 500 }} />
      </div>
    </ArtSection>
  )
}

function Welcome({ section }) {
  const { palette, pack, mode } = useInvite()
  if (section.variant === 'board') return <Board section={section} />
  const src = section.content.photo || pack.art.family
  return (
    <ArtSection section={section} src={pack.art.schedule} position="center" pad="80px 24px" style={{ background: palette.bg, justifyContent: 'center' }}>
      <Stagger {...reveal} amount={0.2} style={column}>
        <Heading section={section} role="script" />
        <TextLine s={section} p="message" role="body" size={14} multiline style={{ fontWeight: 500, lineHeight: 1.625, color: palette.text, marginTop: 24 }} />
      </Stagger>
      <div style={{ position: 'relative', zIndex: 10, marginTop: 56, marginBottom: 24 }}>
        {mode === 'edit' ? (
          <div style={{ width: 300, height: 300, borderRadius: 16, overflow: 'hidden' }}>
            <EditableImage sectionId={section.id} path="photo" alt="Family" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} placeholder={<img src={pack.art.family} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />} />
          </div>
        ) : (
          <WaterRevealImage src={src} alt="Family" className="h-[300px] w-[300px] rounded-2xl" duration={4.5} triggerOnce={false} threshold={0.25} />
        )}
      </div>
    </ArtSection>
  )
}

/** Without a choice the picture follows the event's name, as in the classic template. */
function iconOf(event, i) {
  if (event.icon) return event.icon
  const name = String(event.name || '').toLowerCase()
  if (/house|pooja|puja|homam|ceremony|nest|warming/.test(name)) return '🏡'
  if (/food|lunch|dinner|feast|reception/.test(name)) return '🍛'
  return ['🏡', '🍛', '✦', '◎', '✿', '◆', '♪'][i % 7]
}

function Schedule({ section }) {
  const { palette, pack, mode } = useInvite()
  const events = section.content.events || []
  if (!events.length && mode !== 'edit') return null
  return (
    <ArtSection section={section} src={pack.art.schedule} position="center" pad="112px 24px 80px" style={{ background: palette.bg }}>
      <Stagger {...reveal} style={{ ...column, marginBottom: 48 }}>
        <Heading section={section} />
      </Stagger>
      <Stagger {...reveal} style={{ ...column, gap: 24, padding: '0 8px' }}>
        {events.map((ev, i) => (
          <Line key={i} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 16, padding: 20, borderRadius: 16, background: alpha(palette.surface, 0.95), border: `1px solid ${alpha(palette.band, 0.25)}`, boxShadow: '0 6px 20px rgba(80,50,20,0.04)' }}>
            <div aria-hidden="true" style={{ flex: 'none', width: 48, height: 48, borderRadius: '50%', display: 'grid', placeItems: 'center', background: palette.tint, color: palette.primary, fontSize: 24, lineHeight: '32px' }}>
              {iconOf(ev, i)}
            </div>
            <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
              <T s={section} p={`events.${i}.time`} display={timeLine(ev)} role="body" size={12} style={{ fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', lineHeight: '16px', color: palette.soft }} />
              <T s={section} p={`events.${i}.name`} role="small" size={16} multiline style={{ fontWeight: 700, lineHeight: 1.5, color: palette.primary, marginTop: 2 }} />
              <T s={section} p={`events.${i}.date`} display={ev.date ? formatDateLong(ev.date) : ''} role="body" size={11} style={{ lineHeight: 1.5, color: palette.text }} />
              <T s={section} p={`events.${i}.venue`} role="body" size={11} multiline style={{ fontWeight: 600, lineHeight: 1.5, color: palette.text }} />
              <T s={section} p={`events.${i}.note`} role="body" size={11} multiline style={{ fontStyle: 'italic', lineHeight: 1.5, color: palette.text }} />
            </div>
          </Line>
        ))}
      </Stagger>
    </ArtSection>
  )
}

function Venue({ section }) {
  const { palette, pack } = useInvite()
  const link = venueLink(section.content)
  return (
    <ArtSection section={section} src={pack.art.venue} position="center" pad="112px 24px 80px" style={{ background: palette.bg }}>
      <Stagger {...reveal} style={column}>
        <TextLine s={section} p="title" role="body" size={11} multiline style={{ ...tiny(palette.soft), marginBottom: 4 }} />
        <Line style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Icon size={24} color={palette.accent} width={2.2}>
            {PIN}
          </Icon>
          <T s={section} p="name" role="heading" size={18} multiline style={{ fontWeight: 700, letterSpacing: '0.025em', textTransform: 'uppercase', lineHeight: 1.5, color: palette.primary }} />
        </Line>
        <Line>
          <Rule />
        </Line>
        <TextLine s={section} p="address" role="body" size={14} multiline style={{ fontWeight: 700, letterSpacing: '0.025em', lineHeight: 1.625, color: palette.primary, padding: '0 8px', marginTop: 20 }} />
        {link ? (
          <Line style={{ width: 180, marginTop: 40, padding: 16, borderRadius: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, background: palette.surface, border: `1px solid ${alpha(palette.band, 0.25)}`, boxShadow: '0 6px 20px rgba(80,50,20,0.06)' }}>
            <div style={{ padding: 4, borderRadius: 8, border: `1px solid ${alpha(palette.band, 0.2)}` }}>
              <QRCode value={link} size={90} fgColor={palette.primary} bgColor={palette.surface} style={{ display: 'block' }} />
            </div>
            <InviteLink href={link} style={{ padding: '6px 12px', borderRadius: 99, background: palette.tint, border: `1px solid ${alpha(palette.band, 0.3)}` }}>
              <T s={section} p="buttonText" as="span" role="body" size={11} style={{ fontWeight: 600, lineHeight: 1.5, color: palette.primary }} />
            </InviteLink>
          </Line>
        ) : null}
      </Stagger>
    </ArtSection>
  )
}

const Rsvp = ({ section }) => {
  const { palette } = useInvite()
  return <ClassicRsvp section={section} style={{ background: palette.bg }} look={{ head: 'small', card: palette.paper, line: palette.primary }} />
}

const UNITS = [['days', 'Days'], ['hours', 'Hours'], ['minutes', 'Min'], ['seconds', 'Sec']]

function Countdown({ section }) {
  const { palette, pack } = useInvite()
  const left = useCountdown(section)
  const box = { width: '100%', marginTop: 16, padding: 20, borderRadius: 16, background: alpha(palette.surface, 0.9), border: `1px solid ${alpha(palette.band, 0.25)}`, boxShadow: '0 6px 20px rgba(80,50,20,0.05)' }
  return (
    <ArtSection section={section} src={pack.art.countdown} position="center" pad="112px 24px 80px" style={{ background: palette.bg }}>
      <Stagger {...reveal} style={column}>
        <Heading section={section} />
        <TextLine s={section} p="subtitle" role="body" size={12} multiline style={{ fontStyle: 'italic', fontWeight: 600, letterSpacing: '0.05em', lineHeight: '16px', color: palette.primary, margin: '16px 0' }} />
        {left.done ? (
          <Line style={box}>
            <T s={section} p="doneMessage" role="small" size={18} multiline style={{ fontWeight: 700, lineHeight: 1.55, color: palette.primary }} />
          </Line>
        ) : (
          <Line style={{ ...box, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            {UNITS.map(([unit, label], i) => (
              <Fragment key={unit}>
                <div style={{ minWidth: 55 }}>
                  <T s={section} p={`date#${unit}`} display={left[unit]} role="small" size={28} style={{ fontWeight: 700, lineHeight: 1, color: palette.primary }} />
                  <T s={section} p={`date#${unit}Label`} display={label} role="body" size={10} style={{ ...tiny(palette.text), marginTop: 4 }} />
                </div>
                {i < 3 ? <span aria-hidden="true" style={{ flex: 'none', width: 1.5, height: 32, margin: '0 0 0 -4px', background: alpha(palette.band, 0.25) }} /> : null}
              </Fragment>
            ))}
          </Line>
        )}
      </Stagger>
    </ArtSection>
  )
}

export const KIT = { Title, sharedTitle: true, sectionStyle: { background: '#FBF3DE' } }

export const SECTIONS = { opener: Opener, hero: Hero, welcome: Welcome, schedule: Schedule, venue: Venue, rsvp: Rsvp, countdown: Countdown }

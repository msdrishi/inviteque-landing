// The pages Aura of Elegance, Twilight Serenade and Everlasting Vows have in common
// (src/components/Venue, Events, Countdown, Story*.jsx), for V2 designs.
// Colours come from the pack's palette: primary, deep, soft, accent, tint, surface.
import { useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { QRCode } from 'react-qr-code'
import { useInvite } from '../../render/InviteContext.js'
import { EditableImage, SectionFrame } from '../../render/editable.jsx'
import { fontFor } from '../../core/fonts.js'
import { alpha, formatTime } from '../../core/utils.js'
import { Appear, ArtBg, ArtSection, FallingPetals, InviteLink, Letters, Line, Loop, Stagger, T, TextLine, useOnScroll } from './stage.jsx'
import { Down, Pin } from './parts.jsx'
import { dateParts, SCREEN, timeLine, useCountdown, venueLink, vh } from './screen.js'

export const column = { position: 'relative', zIndex: 10, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }

export const Leaf = () => (
  <svg viewBox="0 0 40 60" width="100%" fill="none" stroke="#2B351B" strokeWidth="0.6" style={{ display: 'block' }}>
    <path d="M20 5C40 20 35 45 20 55 5 45 0 20 20 5Z" fill="#404D29" stroke="none" />
    <path d="M20 5Q16 30 20 55M18 20L10 15M21 25L30 20M19 35L12 32M21 40L28 38" opacity="0.55" />
    <path d="M20 55V59" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)
export const GoldPetal = () => (
  <svg viewBox="0 0 40 40" width="100%" style={{ display: 'block' }}>
    <path d="M20 0C35 10 35 30 20 40 5 30 5 10 20 0Z" fill="rgba(212,175,55,0.85)" />
    <circle cx="20" cy="20" r="3" fill="#FFF3CD" />
  </svg>
)
/** `fall`: what drifts down in this design. */
export const Falling = ({ fall: Shape }) =>
  Shape ? (
    <FallingPetals count={14} shadow="drop-shadow(0 3px 5px rgba(0,0,0,0.15))">
      <Shape />
    </FallingPetals>
  ) : null

/** line – heart – line */
export const HeartRule = ({ color, width = 128, gap = 8, size = 8, line = 0.9, opacity = 0.6, style }) => (
  <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap, width, maxWidth: '100%', opacity, ...style }}>
    <span style={{ flex: 1, height: line, background: color }} />
    <span style={{ fontSize: size, lineHeight: 1.5, color }}>♥</span>
    <span style={{ flex: 1, height: line, background: color }} />
  </div>
)

const CORNERS = [
  { top: 10, left: 10 },
  { top: 10, right: 10, transform: 'rotate(90deg)' },
  { bottom: 6, left: 4, transform: 'rotate(-90deg)' },
  { bottom: 8, right: 2, transform: 'rotate(180deg)' },
]
const FLOATERS = [['9%', '16%'], ['88%', '20%'], ['14%', '64%'], ['82%', '68%'], ['48%', '12%']]

export function MapVenue({ section, ink, shadow = 'none' }) {
  const { palette, pack } = useInvite()
  const color = ink || palette.primary
  const link = venueLink(section.content)
  const rule = <span style={{ width: 56, height: 1, background: alpha(palette.accent, 0.5) }} />
  const decor = (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {CORNERS.map((at, i) => (
        <svg key={i} viewBox="0 0 120 120" width="120" height="120" fill="none" stroke="#D8B26E" style={{ position: 'absolute', zIndex: 1, opacity: 0.38, pointerEvents: 'none', ...at }}>
          <path d="M16 96C34 70 47 50 61 18" strokeWidth="1.8" />
          <path d="M32 86C51 67 69 49 83 28" strokeWidth="1.2" opacity="0.72" />
          <g fill="#D8B26E" stroke="none">
            <circle cx="60" cy="20" r="4" opacity="0.68" />
            <circle cx="78" cy="30" r="3" opacity="0.52" />
            <circle cx="45" cy="38" r="3" opacity="0.58" />
          </g>
        </svg>
      ))}
      {FLOATERS.map(([left, top], i) => (
        <Loop key={left} animate={{ y: [0, -8, 0], rotate: [0, 6, 0] }} transition={{ duration: 5 + i, delay: i * 0.08 }} style={{ position: 'absolute', zIndex: 1, left, top, opacity: 0.44, pointerEvents: 'none' }}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill={palette.accent} style={{ display: 'block' }}>
            <path d="M12 3c2.2 0 4 1.8 4 4 0 1.6-1.2 3.4-4 6.5C9.2 10.4 8 8.6 8 7c0-2.2 1.8-4 4-4z" />
          </svg>
        </Loop>
      ))}
    </div>
  )
  return (
    <ArtSection section={section} src={pack.art.venue} position="center" behind={decor} pad="110px 16px 72px" style={{ background: palette.surface, justifyContent: 'space-between' }}>
      <Stagger gap={0.12} line={{ y: 18, duration: 1.1 }} style={column}>
        <Letters step={50} style={{ marginBottom: 9, maxWidth: '100%' }}>
          <T s={section} p="title" role="heading" size={24} anim="letters" multiline style={{ textTransform: 'uppercase', letterSpacing: '0.14em', fontWeight: 600, lineHeight: 1.5, color, textShadow: shadow }} />
        </Letters>
        <Line style={{ display: 'flex', alignItems: 'center', gap: 12, height: 24, marginBottom: 17 }}>
          {rule}
          <Pin size={16} color={palette.accent} />
          {rule}
        </Line>
        <TextLine s={section} p="name" role="heading" size={16} multiline style={{ textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, lineHeight: 1.5, color, marginBottom: 4 }} />
        <TextLine s={section} p="address" role="body" size={13} multiline style={{ fontWeight: 500, lineHeight: 1.68, color: palette.soft, maxWidth: 358 }} />
      </Stagger>
      {link ? (
        <Appear from={{ opacity: 0, y: 18 }} duration={1.2} delay={0.18} style={{ position: 'relative', zIndex: 10, marginTop: 16, padding: '12px 14px', borderRadius: 16, background: palette.surface, border: `1px solid ${alpha(palette.accent, 0.5)}`, boxShadow: `0 10px 24px ${alpha(palette.primary, 0.06)}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <div style={{ padding: 4, borderRadius: 8, border: `1px solid ${alpha(palette.accent, 0.5)}` }}>
            <QRCode value={link} size={76} fgColor={color} bgColor={palette.surface} style={{ display: 'block' }} />
          </div>
          <T s={section} p="scanText" role="body" size={10} style={{ color: palette.soft, fontWeight: 600, letterSpacing: '0.1em', lineHeight: 1.5 }} />
          <InviteLink href={link} style={{ display: 'inline-flex', padding: '6px 14px', borderRadius: 16, background: alpha(color, 0.08), border: `1px solid ${alpha(color, 0.2)}`, color }}>
            <T s={section} p="buttonText" as="span" role="body" size={10} style={{ fontWeight: 600, lineHeight: 1.5 }} />
          </InviteLink>
        </Appear>
      ) : null}
    </ArtSection>
  )
}

const drawn = { viewBox: '0 0 24 24', width: 18, height: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
const DRAWN = {
  bowl: <svg {...drawn}><path d="M4 12h16c0 4.4-3.6 8-8 8s-8-3.6-8-8zM12 12V4M9 5l3-1 3 1M5 14h14" /></svg>,
  rings: <svg {...drawn}><circle cx="9" cy="12" r="5" /><circle cx="15" cy="12" r="5" /><path d="M9 7l1-2 1 2" /></svg>,
  dish: <svg {...drawn}><path d="M5 15c0-4 3.5-7 7-7s7 3 7 7M12 8V6M10 6h4M3 15h18M4 17h16" /></svg>,
}
const SIGNS = ['✦', '◎', '✿', '◆', '♪']

/** Events as cards along a line on the left. `children` = the heading above them. */
export function LineSchedule({ section, src, text = 'body', badgeBg = '#ffffff', badgeInk, paper = '#ffffff', dot = '#D4AF37', ink, deep, veil = 'rgba(255,255,255,0.85)', decor, style, children }) {
  const { palette, mode } = useInvite()
  const color = ink || palette.primary
  const dark = deep || palette.deep
  const events = section.content.events || []
  if (!events.length && mode !== 'edit') return null
  const badge = { textTransform: 'uppercase', letterSpacing: '0.16em', fontWeight: 700, lineHeight: 1.5 }
  return (
    <ArtSection section={section} src={src} position="center" pad="112px 24px" behind={decor || (src ? <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: veil }} /> : null)} style={{ background: '#ffffff', justifyContent: 'center', ...style }}>
      <Stagger style={{ ...column, marginBottom: 64 }}>{children}</Stagger>
      <div style={{ position: 'relative', zIndex: 10, width: '100%', display: 'flex', flexDirection: 'column', gap: 48 }}>
        <div aria-hidden="true" style={{ position: 'absolute', left: 23.25, top: 8, bottom: 8, width: 1.5, opacity: 0.2, background: `linear-gradient(to bottom, transparent, ${color} 15%, ${color} 85%, transparent)` }} />
        {events.map((ev, i) => {
          const at = `events.${i}`
          const d = dateParts(ev.date)
          return (
            <Appear key={i} from={{ opacity: 0, y: 45 }} duration={0.9} delay={Math.min(i, 5) * 0.08} amount={0.1} style={{ position: 'relative', paddingLeft: 56 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, maxWidth: 290, padding: 16, borderRadius: 16, background: palette.tint, border: `1px solid ${alpha(color, 0.14)}`, borderBottom: `3px solid ${color}`, boxShadow: '0 6px 25px rgba(61,82,54,0.03)' }}>
                <div aria-hidden="true" style={{ flex: 'none', width: 36, height: 36, borderRadius: '50%', display: 'grid', placeItems: 'center', background: '#ffffff', color, fontSize: 14, lineHeight: 1.4, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                  {DRAWN[ev.icon] || SIGNS[i % SIGNS.length]}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <T s={section} p={`${at}.time`} display={formatTime(ev.time)} role={text} size={8.5} style={{ ...badge, padding: '2px 10px', borderRadius: 99, background: badgeBg, color: badgeInk || dark }} />
                    <T s={section} p={`${at}.date`} display={d ? `${d.day} ${d.mon} ${d.year}` : ''} role={text} size={8.5} style={{ ...badge, color, opacity: 0.75 }} />
                  </div>
                  <T s={section} p={`${at}.name`} role={text} size={12} multiline style={{ fontWeight: 600, letterSpacing: '0.02em', lineHeight: 1.3, color: dark }} />
                  <T s={section} p={`${at}.venue`} role={text} size={10} multiline style={{ fontWeight: 500, lineHeight: 1.5, color, marginTop: 4 }} />
                  <T s={section} p={`${at}.note`} role={text} size={10} multiline style={{ lineHeight: 1.5, color, opacity: 0.85, marginTop: 2 }} />
                </div>
              </div>
              <div aria-hidden="true" style={{ position: 'absolute', left: 12, top: 24, width: 24, height: 24, borderRadius: '50%', border: `2px solid ${color}`, background: paper, display: 'grid', placeItems: 'center' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: dot }} />
              </div>
            </Appear>
          )
        })}
      </div>
    </ArtSection>
  )
}

/** Small golden line + big title, above the events of Twilight Serenade and Everlasting Vows. */
export function ScheduleTitle({ section, color }) {
  const { palette } = useInvite()
  return (
    <>
      <TextLine s={section} p="kicker" role="heading" size={11} multiline style={{ textTransform: 'uppercase', letterSpacing: '0.22em', fontWeight: 600, lineHeight: 1.5, color: '#D4AF37', marginBottom: 6 }} />
      <Letters step={50} delay={0}>
        <T s={section} p="title" role="heading" size={22} anim="letters" multiline style={{ textTransform: 'uppercase', letterSpacing: '0.18em', fontWeight: 700, lineHeight: 1.5, color: color || palette.deep }} />
      </Letters>
    </>
  )
}

const UNITS = [['days', 'DAYS'], ['hours', 'HOURS'], ['minutes', 'MIN'], ['seconds', 'SEC']]

/** The bare numbers on a painting. `top`: their distance from the top; without it they are centred. */
export function PlainCountdown({ section, top, fall, ink, soft, plain = false, line = ink }) {
  const { palette, pack } = useInvite()
  const color = ink || palette.primary
  const bold = (weight) => (plain ? 400 : weight)
  const left = useCountdown(section)
  return (
    <ArtSection section={section} src={pack.art.countdown} position="center" minHeight={vh(92)} pad={top ? `${top}px 16px 40px` : '40px 16px'} behind={<Falling fall={fall} />} style={{ justifyContent: top ? 'flex-start' : 'center' }}>
      <Appear from={{ opacity: 0, y: 14 }} duration={1.1} amount={0.25} style={column}>
        <Letters step={80} delay={0} style={{ marginBottom: 16, maxWidth: '100%' }}>
          <T s={section} p="title" role="heading" size={14} anim="letters" multiline style={{ textTransform: 'uppercase', letterSpacing: '0.26em', fontWeight: bold(700), lineHeight: '24px', color, opacity: 0.8 }} />
        </Letters>
        {left.done ? (
          <T s={section} p="doneMessage" role="heading" size={18} multiline style={{ color, fontWeight: bold(600), lineHeight: 1.5, maxWidth: 280 }} />
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {UNITS.map(([unit, label], i) => (
              <div key={unit} style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ padding: '8px 6px' }}>
                  <T s={section} p={`date#${unit}`} display={unit === 'days' ? String(Number(left.days)) : left[unit]} role="heading" size={24} style={{ fontWeight: bold(650), lineHeight: 1, color }} />
                  <T s={section} p={`date#${unit}Label`} display={label} role="heading" size={10} style={{ letterSpacing: '0.2em', fontWeight: 600, lineHeight: 1.5, color: soft || palette.soft, marginTop: 8 }} />
                </div>
                {i < 3 ? <span aria-hidden="true" style={{ width: 1.5, height: 24, margin: '0 6px', background: alpha(line || color, 0.25) }} /> : null}
              </div>
            ))}
          </div>
        )}
      </Appear>
    </ArtSection>
  )
}

// ---------------------------------------------------------------------------
// Photos that slide onto each other while the page stands still
// ---------------------------------------------------------------------------

const LEAVES = [
  { top: 12, left: 12 },
  { top: 12, right: 12, transform: 'rotate(90deg)' },
  { bottom: 12, left: 12, transform: 'rotate(-90deg)' },
  { bottom: 12, right: 12, transform: 'rotate(180deg)' },
]

function PhotoCard({ section, card, n, look }) {
  const { palette, pack, fonts } = useInvite()
  const line = look.line || palette.primary
  const { ratio = '4 / 3', paper = '#ffffff', frames, filter, radius = 0 } = look
  return (
    <div style={{ position: 'relative', width: '100%', minHeight: '100%', aspectRatio: ratio, borderRadius: radius, padding: '12px 12px 24px', background: paper, border: `1px solid ${alpha(line, 0.12)}`, boxShadow: `0 ${20 + 4 * Math.min(n, 2)}px 55px ${look.shadow || 'rgba(0,0,0,0.2)'}`, display: 'flex', flexDirection: 'column' }}>
      {frames.map(([inset, color]) => (
        <div key={inset} aria-hidden="true" style={{ position: 'absolute', inset, border: `1px solid ${color}`, pointerEvents: 'none', zIndex: 2 }} />
      ))}
      <div style={{ flex: look.photo ? `0 0 ${look.photo}px` : '1 1 0', minHeight: 130, overflow: 'hidden', background: '#f8f8f8', border: `1px solid ${alpha(line, 0.12)}` }}>
        <EditableImage
          sectionId={section.id}
          path={`cards.${card.i}.src`}
          alt={card.caption}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter }}
          placeholder={<img src={pack.art.samples[card.i % 3]} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter }} />}
        />
      </div>
      <T s={section} p={`cards.${card.i}.caption`} role={look.text || 'small'} size={10} multiline style={{ fontFamily: fontFor(fonts, look.text || 'small'), position: 'relative', zIndex: 3, marginTop: 14, padding: '0 8px', fontStyle: 'italic', lineHeight: 1.625, textAlign: 'center', color: look.ink || palette.primary }} />
    </div>
  )
}

function StackCard({ n, count, progress, entry, rotate, travel, children }) {
  // The first photo arrives with the page itself, each next one during its share of the scroll.
  const from = (n - 0.85) / count
  const to = (n + 0.05) / count
  const y = useTransform(n ? progress : entry, n ? [from, to] : [0.2, 1], [travel * (n ? 1 : 0.6), 0])
  const opacity = useTransform(n ? progress : entry, n ? [from, from + 0.45 / count] : [0.2, 0.85], [0, 1])
  const scale = useTransform(progress, [to, to + 0.9 / count], [1, n === count - 1 ? 1 : 0.94])
  return <motion.div style={{ gridArea: '1 / 1', width: '100%', y, opacity, scale, rotate, zIndex: n + 1 }}>{children}</motion.div>
}

/**
 * look: { text, photo, tilts, width, frames, ratio, paper, filter, shadow, spring, veil, leaf, speed, line, ink, radius }
 * `children`: another heading than the usual one
 */
export function PhotoStack({ section, look, children }) {
  const { palette, pack, mode, demo, zoom } = useInvite()
  const box = useRef(null)
  const edit = mode === 'edit'
  const cards = (section.content.cards || []).map((card, i) => ({ ...card, i })).filter((c) => edit || demo || c.src)
  const [screen, setScreen] = useState(SCREEN)
  const arrive = useMotionValue(0)
  const scrub = useMotionValue(0)
  const entry = useSpring(arrive, look.spring)
  const progress = useSpring(scrub, look.spring)
  useOnScroll(
    box,
    (el, view) => {
      const r = el.getBoundingClientRect()
      const top = r.top - view.top
      setScreen(Math.max(560, Math.round(view.height / zoom)))
      arrive.set(Math.min(1, Math.max(0, 1 - top / view.height)))
      scrub.set(Math.min(1, Math.max(0, -top / Math.max(1, r.height - view.height))))
    },
    !edit
  )
  if (!cards.length && !edit) return null

  const tilt = (n) => look.tilts[n % 3] * (n % 6 > 2 ? -1 : 1)
  const heading = children || (
    <Stagger line={{ y: 14, duration: 1.4 }} style={column}>
      <TextLine s={section} p="title" role="heading" size={20} multiline style={{ textTransform: 'uppercase', letterSpacing: '0.18em', fontWeight: 700, lineHeight: 1.4, color: palette.primary, marginBottom: 6 }} />
      <HeartRule color={palette.primary} width={128} gap={12} style={{ marginBottom: 8 }} />
      <TextLine s={section} p="subtitle" role="heading" size={12} multiline style={{ fontStyle: 'italic', lineHeight: 1.35, color: palette.primary, opacity: 0.9, maxWidth: 280, margin: '0 auto' }} />
    </Stagger>
  )
  const backdrop = (
    <>
      <ArtBg src={pack.art.photos} position="center" />
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: alpha(palette.surface, look.veil) }}>
        {(look.leaf ? LEAVES : []).map((at, i) => (
          <svg key={i} viewBox="0 0 120 120" width="130" height="130" fill={palette.primary} style={{ position: 'absolute', opacity: look.leaf, ...at }}>
            <path d="M10 10Q60 20 90 90" fill="none" stroke={palette.primary} strokeWidth="1.5" strokeLinecap="round" />
            <path d="M25 20Q12 35 25 45 38 30 25 20ZM42 32Q35 52 50 58 60 38 42 32ZM60 48Q55 72 72 75 80 52 60 48ZM78 68Q75 92 90 90 92 70 78 68Z" />
            <g fill="#D4AF37">
              <circle cx="35" cy="18" r="3" />
              <circle cx="53" cy="30" r="2.5" />
              <circle cx="70" cy="48" r="2" />
            </g>
          </svg>
        ))}
      </div>
    </>
  )

  // The editor puts the photos below each other, so every one can be reached.
  if (edit) {
    return (
      <SectionFrame section={section} style={{ overflow: 'hidden', background: palette.surface, padding: '58px 24px 90px' }}>
        {backdrop}
        {heading}
        <div style={{ position: 'relative', zIndex: 10, display: 'grid', gap: 44, width: look.width, margin: '60px auto 0' }}>
          {cards.map((card, n) => (
            <div key={card.i} style={{ transform: `rotate(${tilt(n)}deg)` }}>
              <PhotoCard section={section} card={card} n={n} look={look} />
            </div>
          ))}
        </div>
      </SectionFrame>
    )
  }
  return (
    <SectionFrame section={section} style={{ background: palette.surface }}>
      <div ref={box} style={{ height: screen * (1 + (cards.length - 1) * look.speed) }}>
        <div style={{ position: 'sticky', top: 0, height: screen, overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
          {backdrop}
          <div style={{ position: 'absolute', top: '8%', left: 24, right: 24, zIndex: 10 }}>{heading}</div>
          <div style={{ position: 'relative', zIndex: 10, width: look.width, display: 'grid', alignItems: 'center' }}>
            {cards.map((card, n) => (
              <StackCard key={card.i} n={n} count={cards.length} progress={progress} entry={entry} rotate={tilt(n)} travel={screen}>
                <PhotoCard section={section} card={card} n={n} look={look} />
              </StackCard>
            ))}
          </div>
        </div>
      </div>
    </SectionFrame>
  )
}

/** First page of Twilight Serenade and Everlasting Vows: everything in capitals inside the painted arch. */
export function ArchHero({ section, fall, top, nameSize, spacing, small, artStyle, down }) {
  const { palette, pack, opened } = useInvite()
  const c = section.content
  const d = dateParts(c.date)
  const color = palette.primary
  const caps = { textTransform: 'uppercase', fontWeight: 700, lineHeight: 1.5, color }
  const size = (name) => nameSize * Math.min(1, 10 / Math.max(1, String(name || '').length))
  const bar = <span aria-hidden="true" style={{ fontSize: 18, opacity: 0.4 }}>|</span>
  const name = (p, delay) => (
    <Letters when={opened} step={100} delay={delay} style={{ maxWidth: '100%', padding: '0 20px' }}>
      <T s={section} p={p} role="heading" size={size(c[p])} anim="letters" style={{ ...caps, letterSpacing: spacing, lineHeight: 1.2 }} />
    </Letters>
  )
  return (
    <ArtSection section={section} src={pack.art.hero} position="center top" eager artStyle={{ transform: 'scale(1.05)', ...artStyle }} behind={<Falling fall={fall} />} pad={`${top}px 24px 32px`} style={{ background: palette.bg }}>
      <Stagger when={opened} gap={0.3} line={{ y: 0, duration: 2 }} style={{ ...column, zIndex: 20, left: small.shift || 0 }}>
        <Line style={{ marginBottom: 8 }}>
          <svg viewBox="0 0 40 24" width="32" height="20" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" style={{ display: 'block', opacity: 0.9 }}>
            <path d="M20 2V18M12 10Q20 4 28 10" />
            <path d="M14 14Q20 10 26 14" strokeWidth="1.2" />
            <circle cx="20" cy="20" r="1.8" fill={color} stroke="none" />
          </svg>
        </Line>
        <TextLine s={section} p="kicker" role="heading" size={small.kicker} multiline style={{ ...caps, letterSpacing: '0.3em', marginBottom: small.kickerGap }} />
        {name('name1', 0.5)}
        <TextLine s={section} p="joiner" role="small" size={24} style={{ fontStyle: 'italic', fontWeight: 500, lineHeight: 1.35, color, opacity: 0.9, margin: '2px 0' }} />
        {name('name2', 1)}
        <TextLine s={section} p="tagline" role="heading" size={10} multiline style={{ ...caps, letterSpacing: '0.25em', marginTop: small.nameGap, marginBottom: 6 }} />
        <Line style={{ margin: '4px 0' }}>
          <HeartRule color={color} width={128} gap={12} />
        </Line>
        {d ? (
          <>
            <Line style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '4px 0 6px', fontWeight: 700, color, lineHeight: '28px' }}>
              <T s={section} p="date#day" display={d.day} role="heading" size={16} style={{ letterSpacing: '0.12em', color }} />
              {bar}
              <T s={section} p="date#month" display={d.month} role="heading" size={16} style={{ letterSpacing: '0.12em', color }} />
              {bar}
              <T s={section} p="date#year" display={d.year} role="heading" size={16} style={{ letterSpacing: '0.12em', color }} />
            </Line>
            <TextLine s={section} p="date#weekday" display={d.weekday} role="heading" size={11} style={{ ...caps, letterSpacing: '0.25em', marginBottom: 6 }} />
          </>
        ) : null}
        <TextLine s={section} p="time" display={timeLine(c)} role="heading" size={10} style={{ ...caps, letterSpacing: '0.2em', opacity: 0.9, marginBottom: 12 }} />
        <Line style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          {c.place || c.placeCity ? (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block', opacity: 0.9, marginBottom: 6 }}>
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3.2" />
            </svg>
          ) : null}
          <T s={section} p="place" role="heading" size={11} multiline style={{ ...caps, letterSpacing: '0.18em', lineHeight: 1.625 }} />
          <T s={section} p="placeCity" role="heading" size={9} multiline style={{ ...caps, letterSpacing: '0.18em', lineHeight: 1.625, opacity: 0.95 }} />
        </Line>
      </Stagger>
      <Down color={color} size={38} bottom={29} shadow="none" {...down} />
    </ArtSection>
  )
}

/** A second, blurred copy of a painting that fades in as `progress` goes to 1. */
export const BlurIn = ({ src, progress, blur = 2.5, style }) => (
  <motion.div aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 0, opacity: progress, ...style }}>
    <ArtBg src={src} position="center" style={{ filter: `blur(${blur}px)`, transform: 'scale(1.06)' }} />
  </motion.div>
)

/** Title for the sections a customer adds. */
export function GardenTitle({ section }) {
  const { palette } = useInvite()
  return (
    <Stagger line={{ y: 14, duration: 1.4 }} style={{ ...column, marginBottom: 24 }}>
      <TextLine s={section} p="title" role="heading" size={22} multiline style={{ textTransform: 'uppercase', letterSpacing: '0.14em', fontWeight: 600, lineHeight: 1.45, color: palette.primary, marginBottom: 6 }} />
      <HeartRule color={palette.primary} width={128} gap={12} style={{ marginBottom: 8 }} />
      <TextLine s={section} p="subtitle" role="body" size={13} multiline style={{ lineHeight: 1.6, color: palette.soft, maxWidth: 300, margin: '0 auto' }} />
    </Stagger>
  )
}

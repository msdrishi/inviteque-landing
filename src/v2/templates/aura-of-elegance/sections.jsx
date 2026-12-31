// Aura of Elegance in the live editor. Every number here is the phone layout of the classic
// template (src/pages/TemplateAuraOfElegance.jsx and its components) on a 390px wide screen.
import { useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import { useInvite } from '../../render/InviteContext.js'
import { EditableImage } from '../../render/editable.jsx'
import { alpha } from '../../core/utils.js'
import { Appear, ArtBg, ArtSection, FallingPetals, Letters, Line, Stagger, T, TextLine, useArrival } from '../shared/stage.jsx'
import { Down } from '../shared/parts.jsx'
import { dateParts, timeLine } from '../shared/screen.js'
import { column, GardenTitle, HeartRule, LineSchedule, MapVenue, PlainCountdown } from '../shared/garden.jsx'
import ClassicRsvp from '../shared/ClassicRsvp.jsx'

const HEART = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
const Heart = ({ size, color, style }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={color} aria-hidden="true" style={{ display: 'block', ...style }}>
    <path d={HEART} />
  </svg>
)

const initial = (name) => (String(name || '').trim()[0] || '').toUpperCase()
const hashOf = (c) => `#${`${c.name1 || ''}${c.name2 || ''}`.replace(/\s+/g, '')}Forever`

function Hero({ section }) {
  const { palette, pack, opened, fonts } = useInvite()
  const c = section.content
  const d = dateParts(c.date)
  const color = palette.primary
  const caps = { textTransform: 'uppercase', fontWeight: 700, lineHeight: 1.5, color }
  const size = (name) => 44 * Math.min(1, 10 / Math.max(1, String(name || '').length))
  const letter = { textAnchor: 'middle', fontFamily: fonts.heading, fontSize: 12, fontWeight: 700, fill: color, opacity: 0.88 }
  const bar = <span aria-hidden="true" style={{ width: 1.5, height: 38, background: color, opacity: 0.35 }} />
  const name = (p, delay) => (
    <Letters when={opened} step={140} delay={delay} style={{ maxWidth: '100%', padding: '0 20px' }}>
      <T s={section} p={p} role="script" size={size(c[p])} anim="letters" style={{ fontWeight: 100, lineHeight: 0.92, color, textShadow: `0 2px 14px ${alpha(color, 0.13)}` }} />
    </Letters>
  )
  const petals = <FallingPetals src={pack.art.petal} count={14} />
  return (
    <ArtSection section={section} src={pack.art.hero} position="center" eager minHeight={740} artStyle={{ transform: 'scale(1.3)' }} behind={petals} pad="36px 23px 90px" style={{ background: palette.tint, justifyContent: 'space-between' }}>
      <Stagger when={opened} gap={0.15} delay={0.08} line={{ y: 18, duration: 1.2 }} style={column}>
        <Line>
          <svg viewBox="0 0 80 80" width="54" height="54" fill="none" stroke={color} aria-hidden="true" style={{ display: 'block' }}>
            <path d="M40 4 76 40 40 76 4 40Z" strokeWidth="1.3" opacity="0.55" />
            <path d="M40 12 68 40 40 68 12 40Z" strokeWidth="0.7" opacity="0.28" />
            <g fill={color} stroke="none">
              {[[40, 4], [76, 40], [40, 76], [4, 40]].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="2" opacity="0.4" />
              ))}
              <text x="40" y="36" {...letter}>{initial(c.name1)}</text>
              <text x="40" y="52" {...letter}>{initial(c.name2)}</text>
              <text x="40" y="44" textAnchor="middle" fontSize="7" opacity="0.38">✦</text>
            </g>
          </svg>
        </Line>
        <TextLine s={section} p="kicker" role="body" size={10} multiline style={{ ...caps, letterSpacing: '0.35em', opacity: 0.95, marginTop: 4 }} />
        <Line style={{ marginTop: 10 }}>
          <HeartRule color={color} width={130} line={1} opacity={0.45} />
        </Line>
        <div style={{ height: 10 }} />
        {name('name1', 0.5)}
        <TextLine s={section} p="joiner" role="accent" size={28} style={{ fontWeight: 100, lineHeight: 1, color, opacity: 0.88, margin: '8px 0 6px' }} />
        {name('name2', 1)}
        <Line style={{ margin: '18px 0 20px' }}>
          <HeartRule color={color} width={170} line={1} opacity={0.45} />
        </Line>
        <TextLine s={section} p="tagline" role="body" size={8.6} multiline style={{ ...caps, letterSpacing: '0.28em', opacity: 0.85 }} />
        <TextLine s={section} p="time" display={timeLine(c)} role="body" size={10} style={{ ...caps, letterSpacing: '0.15em', opacity: 0.9, marginTop: 10 }} />
        {d ? (
          <>
            <Line style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginTop: 8 }}>
              <T s={section} p="date#month" display={d.mon} role="heading" size={11.7} style={{ ...caps, letterSpacing: '0.2em', opacity: 0.95 }} />
              {bar}
              <T s={section} p="date#day" display={d.day} role="heading" size={39} style={{ fontWeight: 800, lineHeight: 1, color }} />
              {bar}
              <T s={section} p="date#year" display={d.year} role="heading" size={11.7} style={{ ...caps, letterSpacing: '0.2em', opacity: 0.95 }} />
            </Line>
            <Line style={{ marginTop: 6 }}>
              <T s={section} p="date#weekday" display={d.weekday} role="accent" size={30} style={{ lineHeight: 1.1, color, opacity: 0.95 }} />
              <svg viewBox="0 0 90 12" width="55" fill="none" aria-hidden="true" style={{ display: 'block', margin: '0 auto' }}>
                <path d="M5 6Q22 1 45 6 68 11 85 6" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.2" />
              </svg>
            </Line>
          </>
        ) : null}
      </Stagger>
      <Stagger when={opened} gap={0.2} delay={0.6} style={{ ...column, padding: '0 9px', gap: 6 }}>
        {c.place || c.placeCity ? (
          <Line>
            <svg viewBox="0 0 20 26" width="12" height="16" fill={color} aria-hidden="true" style={{ display: 'block' }}>
              <path d="M10 1C6.13 1 3 4.13 3 8c0 5.25 7 16 7 16s7-10.75 7-16c0-3.87-3.13-7-7-7z" stroke={color} strokeWidth="1.4" fillOpacity="0.12" />
              <circle cx="10" cy="8" r="2.5" opacity="0.7" />
            </svg>
          </Line>
        ) : null}
        <Line style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <T s={section} p="place" role="body" size={10.8} multiline style={{ ...caps, fontWeight: 800, letterSpacing: '0.2em', lineHeight: 1.2 }} />
          <T s={section} p="placeCity" role="body" size={7.9} multiline style={{ ...caps, fontWeight: 600, letterSpacing: '0.22em', lineHeight: 1.2, opacity: 0.8 }} />
        </Line>
        <TextLine s={section} p={c.hashtag ? 'hashtag' : 'hashtag#auto'} display={c.hashtag ? undefined : hashOf(c)} role="accent" size={18} style={{ lineHeight: 1.5, color, opacity: 0.7, marginTop: 1 }} />
      </Stagger>
      <Down color={color} size={38} bottom={29} background="rgba(255,255,255,0.58)" ring={alpha(color, 0.3)} shadow="none" />
    </ArtSection>
  )
}

const Tape = ({ color = 'rgba(235, 226, 212, 0.95)', width = 70, rotate, ...at }) => (
  <div aria-hidden="true" style={{ position: 'absolute', zIndex: 3, width, height: 26, background: color, transform: `rotate(${rotate}deg)`, boxShadow: '0 2px 5px rgba(0,0,0,0.06)', pointerEvents: 'none', ...at }} />
)
const CARDS = [
  { width: '75%', rotate: -4, marginRight: '18%', from: -300, tapes: [{ top: -12, left: 30, rotate: -6 }, { bottom: -12, right: 40, rotate: -3, width: 85 }] },
  { width: '80%', rotate: 5, marginLeft: '18%', from: 300, tapes: [], heart: true },
  { width: '78%', rotate: -3, marginRight: '20%', from: -300, tapes: [{ bottom: -12, left: 40, rotate: 4, width: 75 }] },
  { width: '78%', rotate: 4, marginLeft: '18%', from: 300, tapes: [{ top: -12, right: 40, rotate: 5 }] },
]

function Moment({ section, card, n, arrival, count }) {
  const { palette, pack } = useInvite()
  const { width, rotate, from, tapes, heart, ...at } = CARDS[n % 4]
  const start = (0.4 * Math.min(n, count - 1)) / Math.max(1, count - 1)
  const x = useTransform(arrival, [start, start + 0.6], [from, 0])
  const opacity = useTransform(arrival, [start, start + 0.4], [0, 1])
  return (
    <motion.div style={{ x, opacity, rotate, position: 'relative', zIndex: n + 1, width, marginTop: n ? '-22%' : 0, padding: 8, borderRadius: 16, background: 'rgba(255,255,255,0.9)', boxShadow: '0 24px 60px rgba(0,0,0,0.18), 0 12px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.6)', ...at }}>
      {tapes.map((tape, i) => (
        <Tape key={i} {...tape} />
      ))}
      {heart ? (
        <div aria-hidden="true" style={{ position: 'absolute', zIndex: 4, right: -24, top: '25%', width: 48, height: 48, borderRadius: '50%', display: 'grid', placeItems: 'center', background: palette.heart, boxShadow: `0 8px 20px ${alpha(palette.heart, 0.4)}` }}>
          <Heart size={20} color="#ffffff" />
        </div>
      ) : null}
      <div style={{ position: 'relative', width: '100%', aspectRatio: '1', borderRadius: 12, overflow: 'hidden', background: '#f4f4f4' }}>
        <EditableImage
          sectionId={section.id}
          path={`cards.${card.i}.src`}
          alt={card.caption}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          placeholder={<img src={pack.art.samples[card.i % 3]} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
        />
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'rgba(255, 182, 193, 0.45)', mixBlendMode: 'multiply', pointerEvents: 'none' }} />
      </div>
      <T s={section} p={`cards.${card.i}.caption`} role="accent" size={18} multiline style={{ textAlign: 'center', lineHeight: 1.3, color: palette.wine, margin: '8px 6px 4px' }} />
    </motion.div>
  )
}

function Photos({ section }) {
  const { palette, pack, mode, demo } = useInvite()
  const box = useRef(null)
  const arrival = useArrival(box, { spring: { stiffness: 40, damping: 15, mass: 1.5 } })
  const cards = (section.content.cards || []).map((card, i) => ({ ...card, i })).filter((c) => mode === 'edit' || demo || c.src)
  if (!cards.length && mode !== 'edit') return null
  const curl = (
    <svg viewBox="0 0 100 20" width="50" height="10" fill="none">
      <path d="M10 10Q30 0 50 10 70 20 90 10" stroke={palette.rose} opacity="0.4" />
    </svg>
  )
  return (
    <ArtSection section={section} minHeight={0} pad="60px 20px 80px" behind={<ArtBg src={pack.art.photos} position="left top" />} style={{ background: palette.bg }}>
      <Stagger gap={0.25} line={{ y: 18, duration: 1.6 }} style={{ ...column, marginBottom: 50 }}>
        <Letters step={50} style={{ maxWidth: '100%', marginBottom: 12 }}>
          <T s={section} p="title" role="heading" size={24} anim="letters" multiline style={{ textTransform: 'uppercase', letterSpacing: '0.14em', fontWeight: 600, lineHeight: 1.5, color: palette.wine, textShadow: `0 14px 28px ${alpha(palette.wine, 0.16)}` }} />
        </Letters>
        <Line style={{ display: 'flex', alignItems: 'center', gap: 15, marginBottom: 25 }}>
          {curl}
          <Heart size={14} color={palette.rose} />
          {curl}
        </Line>
        <TextLine s={section} p="subtitle" role="body" size={13.65} multiline style={{ lineHeight: 1.6, color: palette.text, opacity: 0.85, maxWidth: 320, margin: '0 auto' }} />
        <Line style={{ marginTop: 14 }}>
          <Heart size={10} color={palette.rose} style={{ opacity: 0.8 }} />
        </Line>
      </Stagger>
      <div ref={box} style={column}>
        {cards.map((card, n) => (
          <Moment key={card.i} section={section} card={card} n={n} count={cards.length} arrival={arrival} />
        ))}
      </div>
    </ArtSection>
  )
}

const DAMASK = "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 30c-2.5-5-10-5-10 0 0 5 7.5 5 10 10 2.5-5 10-5 10 0 0-5-7.5-5-10-10z' fill='%238B1E2D' fill-opacity='0.04' fill-rule='evenodd'/%3E%3C/svg%3E\")"

function Welcome({ section }) {
  const { palette, pack } = useInvite()
  const title = { lineHeight: 1.1, color: palette.berry }
  return (
    <ArtSection section={section} minHeight={0} pad="60px 0 20px" style={{ background: `${palette.bg} ${DAMASK}` }}>
      <div style={{ ...column, marginBottom: 40, padding: '0 16px' }}>
        <Letters step={50}>
          <T s={section} p="title" role="accent" size={31.2} anim="letters" multiline style={title} />
        </Letters>
        <Letters step={50} delay={0.8}>
          <T s={section} p="title2" role="accent" size={46.8} anim="letters" multiline style={title} />
        </Letters>
      </div>
      <Appear from={{ opacity: 0, y: 40 }} duration={1.6} style={{ position: 'relative', zIndex: 5, width: '95%' }}>
        <img src={pack.art.letter} alt="" draggable={false} loading="lazy" style={{ display: 'block', width: '100%', height: 'auto', aspectRatio: '2 / 3', marginTop: -40, filter: 'drop-shadow(0 12px 18px rgba(0,0,0,0.25))' }} />
        <div style={{ position: 'absolute', top: '35%', bottom: '59%', left: '21%', right: '21%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <Letters effect="scatter" step={40} delay={0.6} style={{ width: '100%', marginTop: 6 }}>
            <T s={section} p="salutation" role="heading" size={12.5} anim="letters" multiline style={{ fontWeight: 600, letterSpacing: '0.12em', lineHeight: 1.15, color: palette.berry }} />
          </Letters>
          <HeartRule color={palette.berry} width={100} line={1} opacity={0.6} style={{ margin: '6px 0' }} />
          <T s={section} p="message" role="body" size={8} multiline style={{ fontWeight: 500, lineHeight: 1.5, color: palette.deep, opacity: 0.85 }} />
        </div>
      </Appear>
    </ArtSection>
  )
}

const Venue = ({ section }) => {
  const { palette } = useInvite()
  return <MapVenue section={section} ink={palette.wine} shadow={`0 14px 28px ${alpha(palette.wine, 0.16)}`} />
}

function Schedule({ section }) {
  const { palette, pack } = useInvite()
  const gem = (size) => <span aria-hidden="true" style={{ width: size, height: size, flex: 'none', transform: 'rotate(45deg)', background: palette.dust }} />
  return (
    <LineSchedule section={section} src={pack.art.photos} ink={palette.berry}>
      <Line style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: 0.6 }}>
          {gem(4)}
          <svg width="24" height="10" viewBox="0 0 24 10" fill={palette.dust} aria-hidden="true">
            <path d="M12 0C12 5 7 5 0 5 7 5 12 5 12 10 12 5 17 5 24 5 17 5 12 5 12 0Z" />
          </svg>
          {gem(4)}
        </div>
      </Line>
      <Letters step={50} delay={0}>
        <T s={section} p="title" role="heading" size={18} anim="letters" multiline style={{ textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, lineHeight: 1.5, color: palette.deep }} />
      </Letters>
      {section.content.kicker ? (
        <Line style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: 0.7 }}>
            {gem(6)}
            <T s={section} p="kicker" role="body" size={10} multiline style={{ textTransform: 'uppercase', letterSpacing: '0.25em', fontWeight: 600, lineHeight: 1.5, color: palette.dust }} />
            {gem(6)}
          </div>
        </Line>
      ) : null}
    </LineSchedule>
  )
}

const Rsvp = ({ section }) => {
  const { palette } = useInvite()
  return <ClassicRsvp section={section} style={{ background: palette.bg }} look={{ head: 'small', ink: palette.reply, card: '#FFFDFC' }} />
}

const Countdown = ({ section }) => <PlainCountdown section={section} />

export const KIT = { Title: GardenTitle, sharedTitle: true, sectionStyle: { background: "#FFF6F2 url('/assets/templates/aura-of-elegance/texture-pink.webp') center / cover" } }

export const SECTIONS = { hero: Hero, photos: Photos, welcome: Welcome, venue: Venue, schedule: Schedule, rsvp: Rsvp, countdown: Countdown }

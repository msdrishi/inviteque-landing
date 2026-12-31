// Sunflower Fields in the live editor. Every number here is the phone layout of the classic
// template (src/pages/TemplateSunflowersFields.jsx) on a 390px wide screen.
import { useRef, useState } from 'react'
import { motion, useTransform } from 'framer-motion'
import { QRCode } from 'react-qr-code'
import { useInvite } from '../../render/InviteContext.js'
import { EditableImage } from '../../render/editable.jsx'
import { alpha } from '../../core/utils.js'
import { Appear, ArtSection, FallingPetals, InviteLink, Letters, Line, Loop, Stagger, T, TextLine, useArrival } from '../shared/stage.jsx'
import { Pin } from '../shared/parts.jsx'
import { dateParts, timeLine, useCountdown, venueLink } from '../shared/screen.js'
import { BlurIn, column, GoldPetal, LineSchedule, ScheduleTitle } from '../shared/garden.jsx'
import ClassicRsvp from '../shared/ClassicRsvp.jsx'

const svg = (body) => `url("data:image/svg+xml,${encodeURIComponent(body)}")`
const TILES = svg("<svg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'><path d='M40 0 L40 80 M0 40 L80 40' stroke='rgba(90,44,22,0.024)' stroke-width='1.2'/><circle cx='40' cy='40' r='3.5' fill='rgba(197,155,63,0.06)'/></svg>")
const PAPER = `radial-gradient(circle at 20% 35%, rgba(255,255,255,0.45) 0%, transparent 60%), ${TILES} 0 0 / 80px 80px, #FEF1D6`

// ---------------------------------------------------------------------------
// Drawings
// ---------------------------------------------------------------------------

/** heart – twig – heart */
const LeafRule = ({ color, width, style }) => {
  const side = (flip) => (
    <span style={{ flex: 1, display: 'flex', alignItems: 'center', transform: flip ? 'scaleX(-1)' : undefined }}>
      <span style={{ fontSize: 8, lineHeight: 1.5 }}>❥</span>
      <span style={{ width: 6, height: 6, margin: '0 4px', borderRadius: '50%', background: color }} />
      <span style={{ flex: 1, height: 0.7, background: color, opacity: 0.35 }} />
    </span>
  )
  return (
    <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 6, width, maxWidth: '100%', margin: '2px auto', color, ...style }}>
      {side(true)}
      <svg viewBox="0 0 80 40" width="48" height="24" fill={color} style={{ flex: 'none' }}>
        <path d="M39 11a1 1 0 0 1 2 0V33a1 1 0 0 1-2 0zM40 2C42 7 42 12 40 14 38 12 38 7 40 2ZM40 12C35 11 29 13 27 17 31 18 36 16 40 12ZM40 12C45 11 51 13 53 17 49 18 44 16 40 12ZM40 22C34 22 28 25 26 29 30 30 36 27 40 22ZM40 22C46 22 52 25 54 29 50 30 44 27 40 22Z" />
      </svg>
      {side(false)}
    </div>
  )
}

const Branch = ({ color, flip }) => (
  <svg viewBox="0 0 60 20" width="40" height="14" fill={color} aria-hidden="true" style={{ flex: 'none', transform: flip ? 'scaleX(-1)' : undefined }}>
    <path d="M0 9H45V10.5H0ZM45 10C50 8 55 6 60 10 55 14 50 12 45 10ZM15 9C12 5 7 4 5 7 9 9 12 9 15 9ZM30 9C27 5 22 4 20 7 24 9 27 9 30 9ZM15 10.5C12 14.5 7 15.5 5 12.5 9 10.5 12 10.5 15 10.5ZM30 10.5C27 14.5 22 15.5 20 12.5 24 10.5 27 10.5 30 10.5Z" />
  </svg>
)

const ANGLES = Array.from({ length: 16 }, (_, i) => i * 22.5)
const Sunflower = ({ size, ...at }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} fill="none" stroke="#5A2C16" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" style={{ position: 'absolute', ...at }}>
    <circle cx="50" cy="50" r="14" strokeWidth="1.5" />
    <path d="M43 43 57 57M43 57 57 43M38 50H62M50 38V62M41 46A14 14 0 0 0 59 54M46 41A14 14 0 0 0 54 59M22 78C12 70 15 55 32 60 38 62 30 76 22 78ZM22 78 32 60M78 78C88 70 85 55 68 60 62 62 70 76 78 78ZM78 78 68 60" />
    {ANGLES.map((a) => (
      <g key={a}>
        <path d="M50 36C47 20 53 20 50 36" transform={`rotate(${a} 50 50)`} />
        <path d="M50 36C48 25 52 25 50 36" transform={`rotate(${a + 11.25} 50 50)`} opacity="0.7" />
      </g>
    ))}
  </svg>
)

const SCATTER = [
  [{ top: '8%', left: '12%' }, 32, 25],
  [{ top: '15%', right: '10%' }, 24, -40],
  [{ top: '45%', left: '6%' }, 28, 85],
  [{ top: '55%', right: '8%' }, 36, 120],
  [{ bottom: '12%', left: '15%' }, 22, -15],
  [{ bottom: '10%', right: '14%' }, 30, 60],
  [{ top: '30%', right: '25%' }, 26, 45],
  [{ bottom: '25%', left: '28%' }, 34, -70],
]
const RAYS = [['0', '10%', '100%', '85%'], ['0', '75%', '100%', '25%'], ['25%', '0', '85%', '100%'], ['80%', '0', '15%', '100%'], ['0', '45%', '100%', '55%']]

/** Golden petals, thin rays and drawn sunflowers behind the plain pages. */
const Meadow = () => (
  <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
    <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: 0.06 }} stroke="#C59B3F" strokeWidth="1.5" fill="none">
      {RAYS.map(([x1, y1, x2, y2]) => (
        <line key={x1 + y1} x1={x1} y1={y1} x2={x2} y2={y2} />
      ))}
      <path d="M10 50 150 150 50 220Z" />
    </svg>
    {SCATTER.map(([at, size, turn], i) => (
      <Loop key={turn} animate={{ y: [0, -10, 0], rotate: [turn, turn + 15, turn] }} transition={{ duration: 4 + (i % 4), delay: (i % 5) * 0.4 }} style={{ position: 'absolute', width: size, height: size, rotate: `${turn}deg`, ...at }}>
        <svg viewBox="0 0 24 24" width="100%" style={{ display: 'block' }}>
          <path d="M12 2C11.5 6 8 9 5 12c4 1 7 4.5 7 8 .5-4 4-7 7-10-4-1-7-4.5-7-8z" fill="#C59B3F" opacity="0.35" />
          <path d="M12 3C11.5 6.5 8.5 9 5.5 11.5c3.5 1 6 4 6 7 .5-3 3.5-6 6-8.5-3.5-1-6-4-6-7z" fill="#FBBF24" opacity="0.85" />
        </svg>
      </Loop>
    ))}
    <Sunflower size={256} top={-48} left={-48} opacity={0.06} />
    <Sunflower size={256} bottom={-48} right={-48} opacity={0.06} />
    <Sunflower size={192} top="20%" right={-64} opacity={0.04} />
    <Sunflower size={192} bottom="20%" left={-64} opacity={0.04} />
  </div>
)

const PLACES = [['Top', 'Left'], ['Top', 'Right'], ['Bottom', 'Left'], ['Bottom', 'Right']]
/** Little gold angles in the four corners. */
const Corners = ({ inset, color }) =>
  PLACES.map(([v, h]) => (
    <span key={v + h} aria-hidden="true" style={{ position: 'absolute', zIndex: 5, width: 16, height: 16, opacity: 0.7, pointerEvents: 'none', [v.toLowerCase()]: inset, [h.toLowerCase()]: inset, [`border${v}`]: `1.2px solid ${color}`, [`border${h}`]: `1.2px solid ${color}` }} />
  ))
const Frame = ({ inset = 14, line }) => <div aria-hidden="true" style={{ position: 'absolute', inset, border: line, pointerEvents: 'none', zIndex: 4 }} />

// ---------------------------------------------------------------------------
// Sections
// ---------------------------------------------------------------------------

/** The swaying field; its first picture shows until the film plays. */
function FieldFilm() {
  const { pack, mode } = useInvite()
  const [playing, setPlaying] = useState(false)
  const fill = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.01)' }
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {mode === 'edit' ? null : <video ref={(v) => v && (v.muted = true)} src={pack.art.heroFilm} autoPlay loop muted playsInline preload="auto" disablePictureInPicture onPlaying={() => setPlaying(true)} style={{ ...fill, opacity: playing ? 1 : 0, transition: 'opacity 1s ease-in-out' }} />}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(255,253,246,0.45), transparent, rgba(255,253,246,0.15))' }} />
    </div>
  )
}

function Hero({ section }) {
  const { palette, pack, opened, mode } = useInvite()
  const c = section.content
  const d = dateParts(c.date)
  const gold = palette.accent
  const caps = { textTransform: 'uppercase', lineHeight: 1.5 }
  const size = (name) => 38 * Math.min(1, 10 / Math.max(1, String(name || '').length))
  const name = (p, delay) => (
    <Letters when={opened} step={120} delay={delay} style={{ width: '100%', padding: '0 20px', minHeight: 47.5, display: 'grid', placeItems: 'center' }}>
      <T s={section} p={p} role="script" size={size(c[p])} anim="letters" style={{ letterSpacing: '0.03em', lineHeight: 1.25, color: palette.primary }} />
    </Letters>
  )
  const side = { borderTop: `1px solid ${alpha(gold, 0.4)}`, borderBottom: `1px solid ${alpha(gold, 0.4)}`, padding: '2px 10px' }
  const next = (e) => mode !== 'edit' && e.currentTarget.closest('section')?.nextElementSibling?.scrollIntoView({ behavior: 'smooth' })
  return (
    <ArtSection section={section} src={pack.art.hero} position="center" eager artStyle={{ transform: 'scale(1.01)' }} behind={<FieldFilm />} pad="11px 16px 0" style={{ background: palette.surface }}>
      <Stagger when={opened} gap={0.2} delay={0.1} line={{ y: 12, duration: 0.9 }} style={{ ...column, zIndex: 20 }}>
        <Line>
          <LeafRule color={gold} />
        </Line>
        <TextLine s={section} p="kicker" role="body" size={10.5} multiline style={{ ...caps, letterSpacing: '0.25em', fontWeight: 600, color: palette.primary, opacity: 0.9 }} />
        <TextLine s={section} p="line2" role="body" size={9} multiline style={{ ...caps, letterSpacing: '0.2em', color: palette.soft, marginTop: 2 }} />
        <TextLine s={section} p="line3" role="body" size={9} multiline style={{ ...caps, letterSpacing: '0.2em', color: palette.soft, marginTop: 2 }} />
        <Line style={{ margin: '2px 0 6px' }}>
          <div aria-hidden="true" style={{ fontSize: 12, lineHeight: 1, color: gold }}>♥</div>
        </Line>
        {name('name1', 1.1)}
        <Line style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <Branch color={gold} flip />
          <T s={section} p="joiner" role="amp" size={28} style={{ lineHeight: 0.8, color: gold, paddingBottom: 2 }} />
          <Branch color={gold} />
        </Line>
        {name('name2', 1.8)}
        <TextLine s={section} p="tagline" role="body" size={9.5} multiline style={{ ...caps, letterSpacing: '0.25em', fontWeight: 700, color: gold, margin: '4px 0 2px' }} />
        {d ? (
          <>
            <TextLine s={section} p="date#weekday" display={d.weekday} role="small" size={10} style={{ ...caps, letterSpacing: '0.2em', fontWeight: 600, color: palette.soft }} />
            <Line style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 2 }}>
              <div style={side}>
                <T s={section} p="date#month" display={d.mon} role="small" size={12} style={{ ...caps, letterSpacing: '0.2em', fontWeight: 700, color: palette.primary }} />
              </div>
              <div style={{ borderLeft: `1px solid ${alpha(gold, 0.5)}`, borderRight: `1px solid ${alpha(gold, 0.5)}`, padding: '0 14px' }}>
                <T s={section} p="date#day" display={d.day} role="heading" size={34} style={{ fontWeight: 700, lineHeight: 1, color: gold }} />
              </div>
              <div style={side}>
                <T s={section} p="date#year" display={d.year} role="small" size={12} style={{ ...caps, letterSpacing: '0.2em', fontWeight: 700, color: palette.primary }} />
              </div>
            </Line>
          </>
        ) : null}
        <TextLine s={section} p="time" display={timeLine(c)} role="small" size={10} style={{ ...caps, letterSpacing: '0.2em', fontWeight: 500, color: palette.soft, marginTop: 4 }} />
        {c.place || c.placeCity ? (
          <>
            <Line style={{ marginTop: 4 }}>
              <LeafRule color={gold} style={{ marginBottom: -2 }} />
            </Line>
            <Line style={{ marginBottom: 4 }}>
              <Pin size={16} color={gold} />
            </Line>
          </>
        ) : null}
        <TextLine s={section} p="place" role="small" size={11} multiline style={{ ...caps, letterSpacing: '0.1em', fontWeight: 700, color: palette.primary, maxWidth: 290, margin: '0 auto' }} />
        <TextLine s={section} p="placeCity" role="small" size={8.5} multiline style={{ ...caps, letterSpacing: '0.12em', fontWeight: 500, lineHeight: 1.625, color: palette.soft, maxWidth: 280, margin: '2px auto 0' }} />
      </Stagger>
      <Loop aria-hidden="true" onClick={next} animate={{ y: [0, 4, 0] }} transition={{ duration: 1.5 }} style={{ position: 'absolute', zIndex: 20, bottom: 22, left: '50%', width: 28, height: 28, marginLeft: -14, borderRadius: '50%', display: 'grid', placeItems: 'center', cursor: 'pointer', border: `1px solid ${alpha(gold, 0.4)}`, background: 'rgba(255,255,255,0.7)', color: palette.primary, fontSize: 8, opacity: 0.7 }}>
        ▼
      </Loop>
    </ArtSection>
  )
}

const TEETH = 'transparent, transparent 6px, #FFF9ED 6px, #FFF9ED 12px'
const STAMP = `linear-gradient(#FFF9ED, #FFF9ED) no-repeat center / calc(100% - 12px) calc(100% - 12px), repeating-linear-gradient(90deg, ${TEETH}) top / 100% 6px no-repeat, repeating-linear-gradient(90deg, ${TEETH}) bottom / 100% 6px no-repeat, repeating-linear-gradient(0deg, ${TEETH}) left / 6px 100% no-repeat, repeating-linear-gradient(0deg, ${TEETH}) right / 6px 100% no-repeat`
const CARDS = [
  { width: '75%', marginRight: '18%', tilt: -4, from: { opacity: 0, x: -80, y: -40 } },
  { width: '80%', marginLeft: '18%', tilt: 5, from: { opacity: 0, y: 120 } },
  { width: '78%', marginRight: '20%', tilt: -3, from: { opacity: 0, x: 80, y: 40 } },
]

function Photos({ section }) {
  const { palette, pack, mode, demo } = useInvite()
  const cards = (section.content.cards || []).map((card, i) => ({ ...card, i })).filter((c) => mode === 'edit' || demo || c.src)
  if (!cards.length && mode !== 'edit') return null
  const gold = palette.accent
  const frames = [
    <>
      <Frame inset={18} line={`1px solid ${alpha(gold, 0.6)}`} />
      <Frame inset={24} line={`1px solid ${alpha(palette.umber, 0.2)}`} />
    </>,
    <>
      <Frame inset={18} line={`1px solid ${alpha(gold, 0.35)}`} />
      <Corners inset={20} color={gold} />
    </>,
    <Frame key="dots" inset={18} line={`2px dotted ${alpha(gold, 0.55)}`} />,
  ]
  return (
    <ArtSection section={section} behind={<Meadow />} pad="80px 24px" style={{ background: PAPER, justifyContent: 'space-between' }}>
      <Stagger gap={0.2} line={{ y: 15, duration: 0.9 }} style={{ ...column, marginTop: 8, padding: '0 24px' }}>
        <TextLine s={section} p="kicker" role="small" size={10} multiline style={{ textTransform: 'uppercase', letterSpacing: '0.25em', fontWeight: 700, lineHeight: 1.5, color: palette.amber }} />
        <TextLine s={section} p="title" role="accent" size={36} multiline style={{ letterSpacing: '0.025em', lineHeight: 1.12, color: palette.umber, margin: '8px 0 12px' }} />
        <TextLine s={section} p="subtitle" role="body" size={12} multiline style={{ lineHeight: 1.6, color: palette.umber, marginBottom: 8 }} />
        <Line style={{ width: 280, maxWidth: '100%', marginTop: 4, opacity: 0.7 }}>
          <LeafRule color={palette.amber} width="100%" />
        </Line>
      </Stagger>
      <div style={{ ...column, padding: '0 8px', margin: '14px 0 56px' }}>
        {cards.map((card, n) => {
          const { tilt, from, ...at } = CARDS[n % 3]
          return (
            <Appear key={card.i} from={from} duration={1} delay={0.1 + Math.min(n, 2) * 0.15} amount={0.12} style={{ position: 'relative', zIndex: n + 1, marginTop: n ? '-22%' : 0, ...at }}>
              <div style={{ position: 'relative', padding: '16px 16px 24px', transform: `rotate(${tilt}deg)`, background: STAMP, filter: 'drop-shadow(0 16px 36px rgba(0,0,0,0.18))' }}>
                {frames[n % 3]}
                <div style={{ width: '100%', aspectRatio: '4 / 3', overflow: 'hidden', background: '#FFF9ED', border: `1px solid ${alpha(gold, 0.15)}` }}>
                  <EditableImage
                    sectionId={section.id}
                    path={`cards.${card.i}.src`}
                    alt={card.caption}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    placeholder={<img src={pack.art.samples[card.i % 3]} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
                  />
                </div>
                <T s={section} p={`cards.${card.i}.caption`} role="sans" size={10} multiline style={{ position: 'relative', zIndex: 6, marginTop: 12, padding: '0 8px', fontStyle: 'italic', lineHeight: 1.625, textAlign: 'center', color: palette.umber }} />
              </div>
            </Appear>
          )
        })}
      </div>
    </ArtSection>
  )
}

const FADE = 'linear-gradient(to bottom, #000 0%, #000 65%, transparent 100%)'

function Welcome({ section }) {
  const { palette, pack } = useInvite()
  const box = useRef(null)
  const arrive = useArrival(box, { from: 0.7, spring: { stiffness: 35, damping: 15 } })
  const y = useTransform(arrive, [0, 1], ['50%', '15%'])
  const scale = useTransform(arrive, [0, 1], [0.9, 1.15])
  const rotateX = useTransform(arrive, [0, 1], [12, 0])
  const title = { fontWeight: 700, letterSpacing: '0.12em', lineHeight: 1.5, color: palette.primary }
  return (
    <ArtSection section={section} src={pack.art.welcome} position="center" artStyle={{ transform: 'scale(1.2)' }} behind={<BlurIn src={pack.art.welcome} progress={arrive} blur={3} style={{ transform: 'scale(1.132)', maskImage: FADE, WebkitMaskImage: FADE }} />} pad="104px 24px 80px" style={{ perspective: 1000 }}>
      <div ref={box} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
      <FallingPetals count={16} shadow="drop-shadow(0 3px 5px rgba(0,0,0,0.15))">
        <GoldPetal />
      </FallingPetals>
      <div style={{ ...column, zIndex: 30 }}>
        <Letters step={40} delay={0}>
          <T s={section} p="title" role="heading" size={16} anim="letters" multiline style={title} />
        </Letters>
        <Letters step={40} delay={0.6}>
          <T s={section} p="title2" role="heading" size={24} anim="letters" multiline style={title} />
        </Letters>
        <Stagger>
          <TextLine s={section} p="message" role="body" size={12} multiline style={{ fontWeight: 500, letterSpacing: '0.03em', lineHeight: 1.625, color: palette.primary, opacity: 0.9, padding: '0 16px', marginTop: 24 }} />
        </Stagger>
      </div>
      <motion.img src={pack.art.banner} alt="" aria-hidden="true" draggable={false} style={{ position: 'absolute', left: 0, bottom: 16, zIndex: 20, width: '100%', height: 390, maxWidth: 'none', objectFit: 'contain', objectPosition: 'bottom', originY: 1, pointerEvents: 'none', y, scale, rotateX }} />
    </ArtSection>
  )
}

function Venue({ section }) {
  const { palette, pack } = useInvite()
  const gold = palette.accent
  const link = venueLink(section.content)
  const rule = <span style={{ width: 56, height: 1, background: gold }} />
  const edges = (
    <div aria-hidden="true">
      <Frame line={`1px solid ${alpha(gold, 0.2)}`} />
      <Corners inset={18} color={gold} />
    </div>
  )
  return (
    <ArtSection section={section} src={pack.art.venue} position="center" behind={<div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>{edges}</div>} pad="88px 24px 32px" style={{ background: palette.surface, justifyContent: 'space-between' }}>
      <Stagger gap={0.12} line={{ y: 15, duration: 1 }} style={column}>
        <Letters step={40} style={{ maxWidth: '100%' }}>
          <T s={section} p="title" role="heading" size={26} anim="letters" multiline style={{ textTransform: 'uppercase', letterSpacing: '0.14em', fontWeight: 600, lineHeight: 1.5, color: palette.primary }} />
        </Letters>
        <Line style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '12px 0 24px' }}>
          {rule}
          <Pin size={16} color={gold} />
          {rule}
        </Line>
        <TextLine s={section} p="name" role="body" size={16} multiline style={{ textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, lineHeight: 1.5, color: palette.primary }} />
        <TextLine s={section} p="address" role="body" size={12} multiline style={{ lineHeight: 1.75, color: palette.soft, marginTop: 11 }} />
      </Stagger>
      {link ? (
        <Appear from={{ opacity: 0, y: 15 }} duration={0.9} style={{ position: 'relative', zIndex: 10, marginTop: 16, width: 114, padding: 6, borderRadius: 16, background: palette.surface, border: `1px solid ${alpha(gold, 0.4)}`, boxShadow: '0 15px 35px rgba(138,110,30,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <div style={{ padding: 4, borderRadius: 8, background: '#ffffff', border: `1px solid ${alpha(gold, 0.15)}` }}>
            <QRCode value={link} size={90} fgColor={palette.primary} bgColor="#ffffff" style={{ display: 'block' }} />
          </div>
          <T s={section} p="scanText" role="body" size={8} multiline style={{ textAlign: 'center', color: palette.soft, fontWeight: 600, lineHeight: 1.4 }} />
          <InviteLink href={link} style={{ display: 'inline-flex', padding: '4px 8px', borderRadius: 99, border: `1px solid ${gold}`, background: palette.primary, color: palette.onPrimary, whiteSpace: 'nowrap' }}>
            <T s={section} p="buttonText" as="span" role="body" size={7.5} style={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', lineHeight: 1.5 }} />
          </InviteLink>
        </Appear>
      ) : null}
    </ArtSection>
  )
}

const Schedule = ({ section }) => {
  const { palette } = useInvite()
  return (
    <LineSchedule section={section} ink={palette.olive} decor={<Meadow />} style={{ background: `${TILES} 0 0 / 80px 80px, #FEF1D6` }}>
      <ScheduleTitle section={section} />
    </LineSchedule>
  )
}

const Rsvp = ({ section }) => {
  const { palette } = useInvite()
  return <ClassicRsvp section={section} style={{ background: palette.surface }} look={{ ink: palette.reply, onInk: '#FAF8F5', card: '#FAF8F5', line: '#D4AF37', label: palette.olive }} />
}

const WINGS = ['M0 0Q8 -12 18 -6Q10 -1 0 0Q-10 -1 -18 -6Q-8 -12 0 0Z', 'M0 0Q9 -6 19 0Q10 1 0 0Q-10 1 -19 0Q-9 -6 0 0Z', 'M0 0Q8 8 18 12Q10 2 0 0Q-10 2 -18 12Q-8 8 0 0Z']
const FLOCK = [0, 25, -20, 45, -40, 65, -60, 85, -80, 105, -105, 125, -125].map((x, i) => ({ x, y: [12, 2, 22, -5, 28, 8, -12, 18, -22, 32, -30, -2, 38][i], scale: [0.42, 0.35, 0.32, 0.3, 0.38, 0.28, 0.34, 0.25, 0.36, 0.24, 0.4, 0.22, 0.31][i], speed: 1.2 + (i % 5) * 0.1 }))

/** Two flocks crossing the sky. */
function Birds() {
  const { mode } = useInvite()
  if (mode === 'edit') return null
  return (
    <div aria-hidden="true" style={{ position: 'absolute', top: '8%', left: 0, right: 0, height: 80, overflow: 'hidden', pointerEvents: 'none', zIndex: 3 }}>
      <motion.div style={{ position: 'absolute', inset: 0 }} initial={{ x: '-35%' }} animate={{ x: '115%' }} transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}>
        {[0, -300].flatMap((shift) =>
          FLOCK.map((b, i) => (
            <svg key={`${shift}${i}`} viewBox="-25 -25 50 50" width="40" height="40" style={{ position: 'absolute', left: '50%', top: `calc(40% + ${b.y}px)`, marginLeft: b.x + shift, opacity: 0.8, transform: `scale(${b.scale})` }}>
              <motion.path initial={{ d: WINGS[0] }} animate={{ d: [WINGS[0], WINGS[1], WINGS[2], WINGS[1], WINGS[0]] }} transition={{ duration: b.speed, delay: (i % 6) * 0.12, repeat: Infinity, ease: 'easeInOut' }} />
            </svg>
          ))
        )}
      </motion.div>
    </div>
  )
}

const UNITS = [['days', 'DAYS'], ['hours', 'HOURS'], ['minutes', 'MINS'], ['seconds', 'SECS']]

function Countdown({ section }) {
  const { palette, pack } = useInvite()
  const left = useCountdown(section)
  const sky = (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <Birds />
      <Frame line={`1px solid ${alpha(palette.accent, 0.15)}`} />
    </div>
  )
  return (
    <ArtSection section={section} src={pack.art.countdown} position="center" behind={sky} pad="128px 24px 80px">
      <div style={column}>
        <T s={section} p="title" role="heading" size={14} multiline style={{ textTransform: 'uppercase', letterSpacing: '0.26em', fontWeight: 700, lineHeight: 1.5, color: palette.primary, opacity: 0.95, marginBottom: 20 }} />
        {left.done ? (
          <T s={section} p="doneMessage" role="heading" size={18} multiline style={{ color: palette.primary, fontWeight: 600, lineHeight: 1.5, maxWidth: 280 }} />
        ) : (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {UNITS.map(([unit, label], i) => (
              <div key={unit} style={{ display: 'flex', alignItems: 'center' }}>
                <Appear from={{ opacity: 0, y: 16 }} duration={0.8} delay={i * 0.1} amount={0.12} style={{ padding: '4px 6px' }}>
                  <T s={section} p={`date#${unit}`} display={left[unit]} role="heading" size={28} style={{ fontWeight: 650, lineHeight: 1, color: palette.primary }} />
                  <T s={section} p={`date#${unit}Label`} display={label} role="heading" size={10} style={{ letterSpacing: '0.2em', fontWeight: 600, lineHeight: 1.5, color: palette.soft, marginTop: 8 }} />
                </Appear>
                {i < 3 ? <span aria-hidden="true" style={{ width: 1.5, height: 24, margin: '0 6px', background: alpha(palette.accent, 0.35) }} /> : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </ArtSection>
  )
}

function Title({ section }) {
  const { palette } = useInvite()
  return (
    <Stagger gap={0.2} line={{ y: 15, duration: 0.9 }} style={{ ...column, marginBottom: 20 }}>
      <TextLine s={section} p="title" role="accent" size={34} multiline style={{ lineHeight: 1.2, color: palette.umber, marginBottom: 6 }} />
      <Line style={{ width: 240, opacity: 0.7, marginBottom: 6 }}>
        <LeafRule color={palette.amber} width="100%" />
      </Line>
      <TextLine s={section} p="subtitle" role="body" size={13} multiline style={{ lineHeight: 1.6, color: palette.soft, maxWidth: 300, margin: '0 auto' }} />
    </Stagger>
  )
}

export const KIT = { Title, sharedTitle: true, sectionStyle: { background: PAPER } }

export const SECTIONS = { hero: Hero, photos: Photos, welcome: Welcome, venue: Venue, schedule: Schedule, rsvp: Rsvp, countdown: Countdown }

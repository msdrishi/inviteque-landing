// Southern Serenade in the live editor. Every number here is the phone layout of the classic
// template (src/templates/southern-serenade), measured on a 390px wide screen.
import { Fragment, useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import { QRCode } from 'react-qr-code'
import { useInvite } from '../../render/InviteContext.js'
import { EditableImage } from '../../render/editable.jsx'
import { alpha, formatTime } from '../../core/utils.js'
import { Appear, ArtSection, FallingPetals, InviteLink, Line, Loop, ScrollHint, Stagger, T, TextLine, useArrival } from '../shared/stage.jsx'
import { CurveTimeline, OpenerStars, Pin } from '../shared/parts.jsx'
import { dateParts, timeLine, useCountdown, venueLink, vh } from '../shared/screen.js'
import FilmOpener from '../shared/FilmOpener.jsx'
import ClassicRsvp from '../shared/ClassicRsvp.jsx'

const caps = { textTransform: 'uppercase', fontWeight: 700 }
const IVORY = '#FAF6EF'

function Lotus({ width = 140, style }) {
  const { palette } = useInvite()
  const rule = { flex: 1, height: 0.8, background: palette.accent, opacity: 0.65 }
  return (
    <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width, margin: '6px auto', ...style }}>
      <span style={rule} />
      <svg viewBox="0 0 32 16" width="26" height="13" fill={palette.accent}>
        <path d="M16 15 C16 15 9 8 7 3 C10 5 13 6 16 6 C19 6 22 5 25 3 C23 8 16 15 16 15Z" opacity="0.9" />
        <path d="M16 15 C16 15 12 10 11 5 C13 7 15 8 16 8 C17 8 19 7 21 5 C20 10 16 15 16 15Z" opacity="0.65" />
        <circle cx="16" cy="4.5" r="1.3" />
      </svg>
      <span style={rule} />
    </div>
  )
}

function Diamond({ width = 180 }) {
  const { palette } = useInvite()
  const rule = { flex: 1, height: 0.75, background: palette.accent, opacity: 0.55 }
  return (
    <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 6, width, margin: '6px auto' }}>
      <span style={rule} />
      <span style={{ color: palette.accent, fontSize: 8, lineHeight: 1, opacity: 0.85 }}>◆</span>
      <span style={rule} />
    </div>
  )
}

const petalShadow = 'drop-shadow(0px 2px 4px rgba(115,25,36,0.18))'
const column = (maxWidth) => ({ position: 'relative', zIndex: 20, width: '100%', maxWidth, textAlign: 'center' })

/** Small capitals + title + lotus rule, as on every page of this design. */
function Heading({ section, kickerSize = 11.5, size = 32.8, spacing = '0.04em', rule = 140, lineHeight = 1.15, kickerGap = 6 }) {
  const { palette } = useInvite()
  return (
    <>
      <TextLine s={section} p="kicker" role="small" size={kickerSize} style={{ ...caps, letterSpacing: '0.28em', color: palette.muted, margin: `0 0 ${kickerGap}px` }} />
      <TextLine s={section} p="title" role="heading" size={size} multiline style={{ color: palette.primary, letterSpacing: spacing, lineHeight, margin: '0 0 6px' }} />
      <Line>
        <Lotus width={rule} />
      </Line>
    </>
  )
}

/** Title of the sections a customer adds (story, families, FAQs...). */
function Title({ section, subtitle = true, gap = 28 }) {
  const { palette } = useInvite()
  return (
    <Stagger style={{ textAlign: 'center', marginBottom: gap }}>
      <Heading section={section} />
      {subtitle ? <TextLine s={section} p="subtitle" role="body" size={15} multiline style={{ fontStyle: 'italic', color: palette.text, opacity: 0.82, lineHeight: 1.5 }} /> : null}
    </Stagger>
  )
}

function Opener(props) {
  const { pack } = useInvite()
  const gold = <span style={{ width: 24, height: 0.8, background: '#8B6834' }} />
  return (
    <FilmOpener {...props} film={pack.art.film} poster={pack.art.poster} background={pack.art.side}>
      <OpenerStars color="#ECC876" />
      <Loop animate={{ opacity: [0.85, 1, 0.85], scale: [0.98, 1.02, 0.98], y: [0, -3, 0] }} transition={{ duration: 2 }} style={{ position: 'absolute', top: vh(20), left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <div style={{ padding: '10px 24px', borderRadius: 99, background: 'linear-gradient(135deg, #ECC876 0%, #C5A059 50%, #99742A 100%)', border: '1.5px solid #FFF5DB', boxShadow: '0 8px 24px rgba(115,25,36,0.20), inset 0 1px 2px rgba(255,255,255,0.7)' }}>
          <T s={props.section} p="buttonText" role="small" size={11.5} style={{ ...caps, letterSpacing: '0.28em', lineHeight: 1, color: '#3B050D', textShadow: '0 1px 1px rgba(255,255,255,0.5)' }} />
        </div>
        <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: 0.85 }}>
          {gold}
          <span style={{ fontSize: 8, color: '#731924' }}>✦</span>
          {gold}
        </div>
      </Loop>
    </FilmOpener>
  )
}

function Name({ section, path }) {
  const { palette, mode } = useInvite()
  return (
    <TextLine
      s={section}
      p={path}
      role="heading"
      size={33.6}
      className={mode === 'edit' ? '' : 'v2-glint'}
      wrap={{ width: '100%', padding: '0 6px' }}
      style={{ '--v2-glint': '#C7A590', letterSpacing: '0.08em', textTransform: 'uppercase', color: palette.primary, lineHeight: 1 }}
    />
  )
}

function Hero({ section }) {
  const { palette, pack, opened } = useInvite()
  const c = section.content
  const d = dateParts(c.date)
  const side = { ...caps, letterSpacing: '0.18em', color: palette.primary }
  const bar = <span style={{ width: 1, height: 20, background: palette.accent, opacity: 0.65 }} />
  const dash = (to) => <span style={{ width: 32, height: 0.8, background: `linear-gradient(to ${to}, transparent, ${palette.accent})` }} />
  return (
    <ArtSection
      section={section}
      src={pack.art.hero}
      position="center top"
      eager
      pad="340px 16px 18px"
      behind={<FallingPetals src={pack.art.petal} count={20} shadow={petalShadow} />}
      artStyle={{ transform: 'scale(1.1)', transformOrigin: 'center top' }}
    >
      <Stagger when={opened} style={{ ...column(360), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <TextLine s={section} p="kicker" role="small" size={11} style={{ ...caps, letterSpacing: '0.30em', color: palette.muted, marginBottom: 2 }} />
        <Line style={{ marginBottom: 2 }}>
          <Lotus width={110} />
        </Line>
        <Name section={section} path="name1" />
        <Line style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, width: '100%' }}>
          {dash('right')}
          <T s={section} p="joiner" role="script" size={28.8} style={{ color: palette.muted, lineHeight: 0.8, transform: 'translateY(-2px)' }} />
          {dash('left')}
        </Line>
        <Name section={section} path="name2" />
        <TextLine s={section} p="tagline" role="small" size={9.5} style={{ ...caps, letterSpacing: '0.30em', color: palette.muted, margin: '3px 0 2px' }} />
        <Line style={{ marginBottom: 2 }}>
          <Lotus width={100} />
        </Line>
        <Line style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '1px 0 2px', width: '100%', maxWidth: 320 }}>
          {d ? (
            <>
              <T s={section} p="date#month" display={d.month} role="small" size={10.5} style={{ ...caps, letterSpacing: '0.32em', color: palette.muted, marginBottom: 2 }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', gap: 12 }}>
                <T s={section} p="date#weekday" display={d.wday} role="small" size={11} style={{ ...side, flex: 1, textAlign: 'right' }} />
                {bar}
                <T s={section} p="date#day" display={d.day} role="heading" size={34.4} style={{ color: palette.primary, fontWeight: 700, lineHeight: 1, padding: '0 4px' }} />
                {bar}
                <T s={section} p="date#year" display={d.year} role="small" size={11} style={{ ...side, flex: 1, textAlign: 'left' }} />
              </div>
            </>
          ) : null}
          <T s={section} p="time" display={timeLine(c)} role="body" size={13} style={{ letterSpacing: '0.16em', textTransform: 'uppercase', color: palette.muted, marginTop: 2, fontWeight: 600 }} />
        </Line>
        <Line style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 2, maxWidth: '92%' }}>
          {c.place || c.city ? (
            <span style={{ marginBottom: 2 }}>
              <Pin color={palette.muted} />
            </span>
          ) : null}
          <T s={section} p="place" role="heading" size={17.6} style={{ letterSpacing: '0.06em', textTransform: 'uppercase', color: palette.primary, marginBottom: 1, lineHeight: 1.15, fontWeight: 600 }} />
          <T s={section} p="city" role="small" size={10} style={{ ...caps, letterSpacing: '0.18em', color: palette.muted, lineHeight: 1.15 }} />
        </Line>
      </Stagger>
      <ScrollHint s={section} color={palette.muted} />
    </ArtSection>
  )
}

// ---------------------------------------------------------------------------
// Photos: three taped prints sliding in from the sides
// ---------------------------------------------------------------------------

function Tape({ rotate, width = 74, ...at }) {
  return (
    <span
      aria-hidden="true"
      style={{ position: 'absolute', ...at, width, height: 24, zIndex: 10, borderRadius: 2, pointerEvents: 'none', transform: `rotate(${rotate}deg)`, border: '1px dashed rgba(115, 25, 36, 0.25)', boxShadow: '0 2px 6px rgba(0,0,0,0.08)', background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.95) 0%, rgba(197, 160, 89, 0.88) 50%, rgba(225, 195, 125, 0.95) 100%)' }}
    />
  )
}

function Seal() {
  const { palette } = useInvite()
  return (
    <span aria-hidden="true" style={{ position: 'absolute', top: '20%', right: -22, width: 48, height: 48, borderRadius: '50%', zIndex: 12, display: 'grid', placeItems: 'center', background: `radial-gradient(circle at 35% 35%, ${palette.rose} 0%, ${palette.primary} 70%, ${palette.deep} 100%)`, border: `2px solid ${palette.accent}`, boxShadow: `0 8px 20px ${alpha(palette.primary, 0.4)}, inset 0 1px 2px rgba(255,255,255,0.4)` }}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill={alpha(palette.accent, 0.22)} stroke={palette.accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3 C13.5 6.5, 16 9, 12 14 C8 9, 10.5 6.5, 12 3 Z" />
        <path d="M12 14 C15 11, 19 12, 21 16 C17 17.5, 14 16, 12 14 Z" />
        <path d="M12 14 C9 11, 5 12, 3 16 C7 17.5, 10 16, 12 14 Z" />
        <circle cx="12" cy="14" r="1.5" fill={palette.accent} />
      </svg>
    </span>
  )
}

const PRINTS = [
  { rotate: -4, width: '82%', maxWidth: 320, side: { marginRight: '16%' }, extra: [<Tape key="a" top={-12} left={28} rotate={-6} />, <Tape key="b" bottom={-12} right={32} rotate={-3} width={80} />] },
  { rotate: 5, width: '86%', maxWidth: 335, side: { marginLeft: '16%' }, extra: <Seal /> },
  { rotate: -3.5, width: '84%', maxWidth: 320, side: { marginRight: '18%' }, extra: <Tape bottom={-12} left={36} rotate={4} width={76} /> },
]

function Print({ section, index, order, arrival }) {
  const { palette, pack } = useInvite()
  const look = PRINTS[order % 3]
  const start = Math.min(order, 2) * 0.18
  const x = useTransform(arrival, [start, start + 0.6], [order % 2 ? 280 : -280, 0])
  const opacity = useTransform(arrival, [start, start + 0.42], [0, 1])
  return (
    <motion.div style={{ position: 'relative', zIndex: order + 1, x, opacity, rotate: look.rotate, width: look.width, maxWidth: look.maxWidth, ...look.side, marginTop: order ? '-20%' : 0, padding: '10px 10px 16px', borderRadius: 18, background: IVORY, border: `1.5px solid ${alpha(palette.accent, 0.45)}`, boxShadow: `0 24px 60px ${alpha(palette.primary, 0.13)}, 0 12px 24px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.7)` }}>
      {look.extra}
      <div style={{ position: 'relative', width: '100%', aspectRatio: '1 / 1', borderRadius: 12, overflow: 'hidden', background: '#EDE4D4' }}>
        <EditableImage
          sectionId={section.id}
          path={`cards.${index}.src`}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          placeholder={<img src={pack.art.samples[index % 3]} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
        />
        <span aria-hidden="true" style={{ position: 'absolute', inset: 0, background: alpha(palette.accent, 0.12), mixBlendMode: 'multiply', pointerEvents: 'none' }} />
      </div>
      <div style={{ textAlign: 'center', marginTop: 10, padding: '0 4px' }}>
        <T s={section} p={`cards.${index}.caption`} role="body" size={15} multiline style={{ fontStyle: 'italic', color: palette.text, marginBottom: 4, lineHeight: 1.35, fontWeight: 500 }} />
        <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <span style={{ width: 18, height: 0.8, background: palette.accent, opacity: 0.6 }} />
          <span style={{ fontSize: 9, color: palette.primary }}>✦</span>
          <span style={{ width: 18, height: 0.8, background: palette.accent, opacity: 0.6 }} />
        </div>
      </div>
    </motion.div>
  )
}

function Photos({ section }) {
  const { palette, pack, mode, demo } = useInvite()
  const box = useRef(null)
  const arrival = useArrival(box)
  const cards = (section.content.cards || []).map((card, i) => ({ ...card, i })).filter((c) => mode === 'edit' || demo || c.src)
  if (!cards.length && mode !== 'edit') return null
  return (
    <ArtSection section={section} src={pack.art.plain} position="center" pad="75px 0 90px" behind={<FallingPetals src={pack.art.petal} count={14} shadow={petalShadow} />}>
      <div ref={box} style={{ position: 'relative', zIndex: 20, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Stagger style={{ textAlign: 'center', padding: '0 20px', marginBottom: 36 }}>
          <Heading section={section} kickerSize={12} size={32} rule={135} />
          <div style={{ height: 10 }} />
          <TextLine s={section} p="subtitle" role="body" size={14} multiline style={{ fontStyle: 'italic', color: palette.text, maxWidth: 380, margin: '12px auto 0', opacity: 0.82, lineHeight: 1.5 }} />
        </Stagger>
        <div style={{ width: '100%', maxWidth: 440, padding: '0 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {cards.map((card, n) => (
            <Print key={card.i} section={section} index={card.i} order={n} arrival={arrival} />
          ))}
        </div>
      </div>
    </ArtSection>
  )
}

function Welcome({ section }) {
  const { palette, pack } = useInvite()
  return (
    <ArtSection section={section} src={pack.art.welcome} pad={`${vh(11)}px 22px ${vh(36)}px`}>
      <Stagger style={column(380)}>
        <Heading section={section} />
        <TextLine s={section} p="message" role="body" size={15.5} multiline style={{ lineHeight: 1.65, color: palette.text, margin: '16px auto', maxWidth: '96%', fontWeight: 500 }} />
        <Line>
          <Diamond />
        </Line>
        <TextLine s={section} p="closing" role="small" size={11} multiline style={{ ...caps, letterSpacing: '0.20em', color: palette.muted, marginTop: 12 }} />
      </Stagger>
    </ArtSection>
  )
}

function Venue({ section }) {
  const { palette, pack } = useInvite()
  const c = section.content
  const link = venueLink({ ...c, address: [c.address, c.city].filter(Boolean).join(', ') })
  return (
    <ArtSection section={section} src={pack.art.venue} pad={`${vh(10)}px 20px ${vh(36)}px`}>
      <Stagger style={column(370)}>
        <TextLine s={section} p="kicker" role="small" size={11.5} style={{ ...caps, letterSpacing: '0.28em', color: palette.muted, marginBottom: 5 }} />
        <TextLine s={section} p="name" role="heading" size={29.6} multiline style={{ color: palette.primary, letterSpacing: '0.04em', lineHeight: 1.15, marginBottom: 6 }} />
        <Line style={{ marginBottom: 12 }}>
          <Lotus width={135} />
        </Line>
        <Line style={{ marginBottom: 16 }}>
          <T s={section} p="address" role="body" size={16} multiline style={{ color: palette.text, marginBottom: 4, fontWeight: 600, lineHeight: 1.4 }} />
          <T s={section} p="city" role="body" size={15} multiline style={{ color: palette.muted, fontWeight: 600, lineHeight: 1.4 }} />
        </Line>
        {link ? (
          <>
            <Line style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '10px 0 16px' }}>
              <div style={{ padding: 7, background: IVORY, border: `1.2px solid ${alpha(palette.accent, 0.45)}`, borderRadius: 14, boxShadow: `0 4px 14px ${alpha(palette.primary, 0.08)}` }}>
                <QRCode value={link} size={91} fgColor={palette.primary} bgColor={IVORY} style={{ display: 'block', margin: 7 }} />
              </div>
              <T s={section} p="scanText" role="small" size={10.5} style={{ fontWeight: 700, letterSpacing: '0.18em', color: palette.muted, marginTop: 6 }} />
            </Line>
            <Line>
              <InviteLink href={link} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 28px', borderRadius: 30, background: palette.primary, color: palette.onPrimary, boxShadow: `0 6px 18px ${alpha(palette.primary, 0.28)}` }}>
                <Pin size={15} color={palette.onPrimary} />
                <T s={section} p="buttonText" as="span" role="small" size={12} style={{ ...caps, letterSpacing: '0.18em' }} />
              </InviteLink>
            </Line>
          </>
        ) : null}
      </Stagger>
    </ArtSection>
  )
}

function Schedule({ section }) {
  const { palette, pack, mode } = useInvite()
  const events = section.content.events || []
  if (!events.length && mode !== 'edit') return null
  const stops = [[0, palette.muted, 0.3], [0.25, palette.primary, 0.85], [0.5, palette.accent, 0.95], [0.75, palette.primary, 0.85], [1, palette.muted, 0.3]]
  return (
    <ArtSection section={section} src={pack.art.plain} position="center" pad="70px 16px">
      <Stagger style={{ position: 'relative', zIndex: 10, textAlign: 'center', marginBottom: 30 }}>
        <Heading section={section} kickerGap={5} lineHeight={1.5} />
      </Stagger>
      <CurveTimeline id={section.id} events={events} min={390} maxWidth={430} stops={stops} dot={(y) => <circle key={y} cx="200" cy={y} r="3.5" fill={palette.primary} opacity="0.9" />}>
        {(ev, i, left) => {
          const at = `events.${i}`
          return (
            <Appear delay={i * 0.1} style={{ padding: '0 6px' }}>
              <div style={{ width: 152, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <Loop animate={{ y: [0, -4, 0], rotate: left ? [-2, 2, -2] : [2, -2, 2] }} transition={{ duration: 3.2 + (i % 3) * 0.4, delay: i * 0.3 }} style={{ marginBottom: 7, width: 46, height: 46, borderRadius: '50%', display: 'grid', placeItems: 'center', background: IVORY, border: `1.2px solid ${alpha(palette.accent, 0.45)}`, boxShadow: `0 4px 12px ${alpha(palette.primary, 0.12)}` }}>
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
                    <path d="M12 21 C12 21 6 15 4 10 C7 12 9.5 13 12 13 C14.5 13 17 12 20 10 C18 15 12 21 12 21Z" fill={palette.primary} opacity="0.85" />
                    <circle cx="12" cy="7" r="2.2" fill={palette.muted} />
                  </svg>
                </Loop>
                <T s={section} p={`${at}.time`} display={formatTime(ev.time)} role="small" size={15.5} style={{ fontWeight: 700, letterSpacing: '0.06em', color: palette.primary, lineHeight: 1, marginBottom: 4 }} />
                <T s={section} p={`${at}.name`} role="heading" size={13.5} multiline style={{ fontWeight: 600, letterSpacing: '0.12em', color: palette.muted, lineHeight: 1.25, textTransform: 'uppercase', marginBottom: 3 }} />
                <T s={section} p={`${at}.date`} display={dateParts(ev.date)?.full || ''} role="small" size={11} multiline style={{ ...caps, letterSpacing: '0.14em', color: palette.primary, opacity: 0.88 }} />
                <T s={section} p={`${at}.venue`} role="body" size={13} multiline style={{ lineHeight: 1.35, color: palette.muted, marginTop: 4, fontWeight: 600 }} />
                <T s={section} p={`${at}.note`} role="body" size={13} multiline style={{ lineHeight: 1.35, color: palette.text, marginTop: 6, fontStyle: 'italic', opacity: 0.9 }} />
              </div>
            </Appear>
          )
        }}
      </CurveTimeline>
    </ArtSection>
  )
}

const Rsvp = ({ section }) => {
  const { palette, pack } = useInvite()
  return <ClassicRsvp section={section} src={pack.art.plain} look={{ line: palette.accent, field: palette.surface, tone: '#F3EAE0', soft: alpha(palette.primary, 0.85), tiny: 12 }} />
}

const UNITS = ['days', 'hours', 'minutes', 'seconds']

function Countdown({ section }) {
  const { palette, pack } = useInvite()
  const left = useCountdown(section)
  return (
    <ArtSection section={section} src={pack.art.countdown} pad={`${vh(11)}px 20px ${vh(40)}px`} behind={<FallingPetals src={pack.art.petal} count={18} shadow={petalShadow} />}>
      <Stagger style={column(360)}>
        <Heading section={section} kickerSize={11} kickerGap={4} size={20.8} spacing="0.05em" lineHeight={1.2} rule={120} />
        {left.done ? (
          <TextLine s={section} p="doneMessage" role="body" size={17} multiline style={{ color: palette.primary, fontWeight: 600, lineHeight: 1.5, marginTop: 18 }} />
        ) : (
          <Line style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, maxWidth: 340, margin: '18px auto 0' }}>
            {UNITS.map((unit, i) => (
              <Fragment key={unit}>
                {i ? <span style={{ color: palette.accent, fontSize: 17.6, opacity: 0.55, marginBottom: 16 }}>:</span> : null}
                <div style={{ minWidth: 46, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <T s={section} p={`date#${unit}`} display={left[unit]} role="heading" size={28} style={{ color: palette.primary, fontWeight: 700, lineHeight: 1, letterSpacing: '0.03em' }} />
                  <T s={section} p={`date#${unit}Label`} display={unit} role="small" size={10.5} style={{ ...caps, letterSpacing: '0.18em', color: palette.muted, marginTop: 6 }} />
                </div>
              </Fragment>
            ))}
          </Line>
        )}
      </Stagger>
    </ArtSection>
  )
}

export const KIT = {
  Title,
  sharedTitle: true,
  sectionStyle: { background: 'url(/assets/templates/southern-serenade/plain-bg.webp) center / cover' },
}

export const SECTIONS = { opener: Opener, hero: Hero, photos: Photos, welcome: Welcome, venue: Venue, schedule: Schedule, rsvp: Rsvp, countdown: Countdown }

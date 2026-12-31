// Rajasthani Vows in the live editor. Every number here is the phone layout of the classic
// template (src/templates/rajasthani-vows), measured on a 390px wide screen.
import { motion } from 'framer-motion'
import { QRCode } from 'react-qr-code'
import { useInvite } from '../../render/InviteContext.js'
import { EditableImage } from '../../render/editable.jsx'
import { mainDate } from '../../core/document.js'
import { alpha, formatTime } from '../../core/utils.js'
import { Appear, ArtSection, FallingPetals, InviteLink, Line, Loop, Stagger, T, TextLine } from '../shared/stage.jsx'
import { CurveTimeline, OpenerStars, Petal, Pin } from '../shared/parts.jsx'
import { eventIcon } from '../shared/packDefaults.js'
import { dateParts, SCREEN, timeLine, useCountdown, venueLink, vh } from '../shared/screen.js'
import FilmOpener from '../shared/FilmOpener.jsx'
import ClassicRsvp from '../shared/ClassicRsvp.jsx'

const caps = { textTransform: 'uppercase' }
const column = (maxWidth) => ({ position: 'relative', zIndex: 10, width: '100%', maxWidth, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' })
const DOTS = 'radial-gradient(rgba(197,154,78,0.15) 0.75px, transparent 0.75px)'

const Petals = () => {
  const { palette } = useInvite()
  return (
    <FallingPetals count={16} shadow="drop-shadow(0 1px 3px rgba(120,20,45,0.25))">
      <Petal fill="#D4355B" line={palette.primary} light="#FFAEC0" />
    </FallingPetals>
  )
}

function Lotus() {
  const { palette } = useInvite()
  const rule = (to) => (
    <>
      <span style={{ flex: 1, height: 0.8, background: `linear-gradient(to ${to}, transparent, ${palette.accent})` }} />
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: palette.accent, margin: '0 4px' }} />
    </>
  )
  return (
    <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 8, width: 220, margin: '6px auto' }}>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>{rule('right')}</div>
      <svg viewBox="0 0 54 36" width="28" height="20" fill="none">
        <path d="M27 31 C18 29 9 22 7 13 C13 15 20 21 27 31 Z" fill="#F0E2D0" fillOpacity="0.5" stroke={palette.accent} strokeWidth="0.9" />
        <path d="M27 31 C36 29 45 22 47 13 C41 15 34 21 27 31 Z" fill="#F0E2D0" fillOpacity="0.5" stroke={palette.accent} strokeWidth="0.9" />
        <path d="M27 30 C20 24 13 15 14 6 C20 10 25 20 27 30 Z" fill="#FAF0E4" fillOpacity="0.65" stroke={palette.bronze} />
        <path d="M27 30 C34 24 41 15 40 6 C34 10 29 20 27 30 Z" fill="#FAF0E4" fillOpacity="0.65" stroke={palette.bronze} />
        <path d="M27 29 C23 20 22 10 27 3 C32 10 31 20 27 29 Z" fill={palette.accent} fillOpacity="0.85" stroke={palette.primary} strokeWidth="1.1" />
        <path d="M21 31 Q27 34 33 31" stroke={palette.primary} strokeWidth="1.3" strokeLinecap="round" />
      </svg>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', transform: 'scaleX(-1)' }}>{rule('right')}</div>
    </div>
  )
}

/** Small capitals + title + lotus + description, as on every page of this design. */
function Title({ section, subtitle = true, gap = 12 }) {
  const { palette } = useInvite()
  return (
    <Stagger gap={0.16} line={{ y: 14, duration: 1.1 }} style={{ ...column(), padding: '0 16px', marginBottom: gap }}>
      <TextLine s={section} p="kicker" role="heading" size={11.5} style={{ ...caps, fontWeight: 600, letterSpacing: '0.32em', color: palette.muted, marginBottom: 4 }} />
      <TextLine s={section} p="title" role="heading" size={24} multiline style={{ ...caps, fontWeight: 700, letterSpacing: '0.16em', lineHeight: 1.25, color: palette.primary, marginBottom: 6 }} />
      <Line style={{ width: '100%' }}>
        <Lotus />
      </Line>
      {subtitle ? <TextLine s={section} p="subtitle" role="body" size={13} multiline style={{ letterSpacing: '0.06em', lineHeight: 1.625, color: palette.muted, opacity: 0.9, maxWidth: 340, marginTop: 4 }} /> : null}
    </Stagger>
  )
}
const SharedTitle = (props) => <Title {...props} gap={26} />

function Opener(props) {
  const { pack } = useInvite()
  const star = <span aria-hidden="true" style={{ fontSize: 10, lineHeight: 1.5, color: '#C59A4E' }}>✦</span>
  return (
    <FilmOpener {...props} film={pack.art.film} poster={pack.art.poster} background="#FAF6EE" fadeMs={1200}>
      <OpenerStars color="#C59A4E" />
      <Loop animate={{ opacity: [0.8, 1, 0.8], scale: [0.98, 1.025, 0.98] }} transition={{ duration: 2.2 }} style={{ position: 'absolute', bottom: vh(8), left: 0, right: 0, padding: '0 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: 99, background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(12px)', border: '1px solid rgba(197,154,78,0.5)', boxShadow: '0 4px 20px rgba(122,18,40,0.12)' }}>
          {star}
          <T s={props.section} p="buttonText" role="heading" size={13} style={{ ...caps, fontWeight: 700, letterSpacing: '0.32em', color: '#7A1228', textShadow: '0 1px 2px rgba(255,255,255,0.9)' }} />
          {star}
        </div>
        <T s={props.section} p="guestLine" role="heading" size={10} style={{ ...caps, letterSpacing: '0.25em', color: '#A87B32', opacity: 0.85 }} />
      </Loop>
    </FilmOpener>
  )
}

function Hero({ section }) {
  const { palette, pack, opened, mode } = useInvite()
  const c = section.content
  const d = dateParts(c.date)
  const bar = <span style={{ color: palette.accent, fontSize: 12.8, opacity: 0.75, fontFamily: 'serif', lineHeight: 1 }}>|</span>
  const name = { color: palette.primary, lineHeight: 1.25, filter: 'drop-shadow(0 2px 4px rgba(122,18,40,0.22))' }
  const small = { ...caps, color: palette.muted, lineHeight: 1.35 }
  const still = mode === 'edit'
  return (
    <ArtSection
      section={section}
      pad={`${vh(49.5)}px 16px 62px`}
      style={{ background: palette.bg }}
      behind={
        <>
          <motion.img
            src={pack.art.hero}
            alt=""
            aria-hidden="true"
            draggable={false}
            initial={still ? false : { clipPath: 'circle(0% at 50% 50%)', opacity: 0, scale: 1.12, filter: 'blur(10px)' }}
            animate={opened || still ? { clipPath: 'circle(135% at 50% 50%)', opacity: 1, scale: 1.08, filter: 'blur(0px)' } : undefined}
            transition={{ duration: 3.2, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', maxWidth: 'none', objectFit: 'cover', objectPosition: 'center top', transformOrigin: 'center top', pointerEvents: 'none' }}
          />
          {opened ? <Petals /> : null}
        </>
      }
    >
      <Stagger when={opened} gap={0.18} delay={0.35} line={{ y: 16, duration: 1.6 }} style={{ ...column(400), zIndex: 20 }}>
        <Line style={{ marginBottom: 8 }}>
          <img src={pack.art.ganesha} alt="Ganesha" style={{ display: 'block', width: 28, height: 28, objectFit: 'contain', opacity: 0.95, filter: 'drop-shadow(0 2px 4px rgba(122,18,40,0.18))' }} />
        </Line>
        <Line style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
          <T s={section} p="name1" role="script" size={41.6} style={name} />
          <T s={section} p="joiner" role="heading" size={10} style={{ fontStyle: 'italic', fontWeight: 600, letterSpacing: '0.22em', textTransform: 'lowercase', color: palette.bronze, lineHeight: 1.35, margin: '6px 0', opacity: 0.95 }} />
          <T s={section} p="name2" role="script" size={41.6} style={name} />
        </Line>
        <TextLine s={section} p="tagline" role="heading" size={8.5} style={{ ...small, fontWeight: 600, letterSpacing: '0.26em', margin: '10px 0 8px', opacity: 0.92 }} />
        {d ? (
          <>
            <Line style={{ marginBottom: 9 }}>
              <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 7, width: 80 }}>
                <span style={{ flex: 1, height: 0.8, background: palette.accent, opacity: 0.7 }} />
                <span style={{ width: 5, height: 5, transform: 'rotate(45deg)', background: palette.accent, opacity: 0.9 }} />
                <span style={{ flex: 1, height: 0.8, background: palette.accent, opacity: 0.7 }} />
              </div>
            </Line>
            <Line style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 8 }}>
              <T s={section} p="date#month" display={d.mon} role="heading" size={13.6} style={{ ...caps, fontWeight: 700, color: palette.primary, letterSpacing: '0.12em', lineHeight: 1 }} />
              {bar}
              <T s={section} p="date#day" display={d.day} role="heading" size={24} style={{ fontWeight: 700, color: palette.primary, letterSpacing: '0.02em', lineHeight: 1 }} />
              {bar}
              <T s={section} p="date#year" display={d.year} role="heading" size={13.6} style={{ fontWeight: 700, color: palette.primary, letterSpacing: '0.10em', lineHeight: 1 }} />
            </Line>
            <TextLine s={section} p="date#weekday" display={d.weekday} role="heading" size={9.5} style={{ ...small, fontWeight: 600, letterSpacing: '0.18em', margin: '3px 0' }} />
          </>
        ) : null}
        <TextLine s={section} p="time" display={timeLine(c)} role="heading" size={9} style={{ letterSpacing: '0.14em', color: palette.muted, lineHeight: 1.35, fontWeight: 500, margin: '1px 0 9px', opacity: 0.95 }} />
        {c.place || c.address ? (
          <Line style={{ marginBottom: 4 }}>
            <Pin size={11} color={palette.accent} />
          </Line>
        ) : null}
        <Line style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, width: '100%' }}>
          <T s={section} p="place" role="heading" size={10.5} style={{ ...caps, fontWeight: 700, letterSpacing: '0.16em', color: palette.primary, lineHeight: 1.4 }} />
          <T s={section} p="address" role="heading" size={9} multiline style={{ ...caps, fontWeight: 600, letterSpacing: '0.14em', color: palette.muted, lineHeight: 1.7, opacity: 0.9 }} />
        </Line>
      </Stagger>
      <ScrollPill section={section} />
    </ArtSection>
  )
}

function ScrollPill({ section }) {
  const { palette, opened, mode } = useInvite()
  if (!section.content.scrollText || section.styles?.scrollText?.hidden) return null
  const chip = { background: 'rgba(255,255,255,0.92)', border: `1.5px solid ${alpha(palette.primary, 0.38)}`, boxShadow: `0 4px 14px ${alpha(palette.primary, 0.14)}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }
  const next = (e) => mode !== 'edit' && e.currentTarget.closest('section')?.nextElementSibling?.scrollIntoView({ behavior: 'smooth' })
  return (
    <div onClick={next} style={{ position: 'absolute', bottom: 10, left: 0, right: 0, zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, cursor: 'pointer', opacity: opened ? 1 : 0, transition: 'opacity 0.8s ease 2s' }}>
      <div style={{ ...chip, padding: '5px 14px', borderRadius: 99 }}>
        <T s={section} p="scrollText" role="heading" size={9.5} style={{ ...caps, fontWeight: 700, letterSpacing: '0.22em', color: palette.primary, lineHeight: 1 }} />
      </div>
      <Loop animate={{ y: [0, 3, 0] }} transition={{ duration: 1.8 }} style={{ ...chip, width: 26, height: 26, borderRadius: '50%' }}>
        <svg viewBox="0 0 14 9" width="10" height="6" fill="none" stroke={palette.primary} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M1 1.5 L7 7.5 L13 1.5" />
        </svg>
      </Loop>
    </div>
  )
}

function Welcome({ section }) {
  const { palette, pack } = useInvite()
  return (
    <ArtSection section={section} src={pack.art.welcome} pad={`${vh(4)}px 24px 32px`}>
      <Title section={section} subtitle={false} />
      <Stagger gap={0.22} style={{ ...column(380), padding: '0 8px', marginTop: 8 }}>
        <TextLine s={section} p="message" role="body" size={13.5} multiline style={{ fontWeight: 500, lineHeight: 1.85, letterSpacing: '0.06em', color: palette.text, opacity: 0.92 }} />
        <Line style={{ marginTop: 24 }}>
          <Lotus />
        </Line>
      </Stagger>
    </ArtSection>
  )
}

// Two strings of festoon lights, on a 400 x 960 drawing: [x, wire, bulb number]
const WIRES = ['M -20 25 Q 180 95, 420 120', 'M -20 780 Q 180 850, 420 890']
const BULBS = [[40, 46], [115, 66], [190, 84], [265, 98], [345, 110], [40, 801], [115, 822], [190, 843], [265, 860], [345, 876]]

function Lights() {
  const { mode, palette } = useInvite()
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 2 }}>
      <svg viewBox="0 0 400 960" preserveAspectRatio="none" fill="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {WIRES.map((d) => (
          <g key={d}>
            <path d={d} stroke="#3E301F" strokeWidth="1.3" opacity="0.8" />
            <path d={d} transform="translate(0 3)" stroke={palette.accent} strokeWidth="0.5" strokeDasharray="2 4" opacity="0.4" />
          </g>
        ))}
      </svg>
      {BULBS.map(([x, y], i) => (
        <span key={i} style={{ position: 'absolute', left: `${x / 4}%`, top: `${y / 9.6}%`, width: 16, marginLeft: -8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{ width: 1.2, height: 16, background: '#3E301F', opacity: 0.85 }} />
          <span className={mode === 'edit' ? undefined : 'v2-bulb'} style={{ animationDelay: `${i * 0.12}s`, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <span style={{ width: 7, height: 7, background: 'linear-gradient(180deg, #3E301F, #1F170E)', borderRadius: '2px 2px 1px 1px' }} />
            <span style={{ width: 15, height: 20, marginTop: -1, borderRadius: '6px 6px 8px 8px', background: 'radial-gradient(circle at 50% 38%, #FFFDE7 20%, #FFE082 55%, #FFB300 95%)', boxShadow: '0 0 10px 4px rgba(255,215,60,0.8), 0 0 20px 8px rgba(255,170,0,0.4)' }} />
          </span>
        </span>
      ))}
    </div>
  )
}

const TILTS = [{ rotate: -2, side: 'flex-start', left: 8 }, { rotate: 2, side: 'flex-end', right: 8 }, { rotate: -1, side: 'flex-start', left: 12 }, { rotate: 2, side: 'flex-end', right: 8 }]

function Photos({ section }) {
  const { palette, pack, mode, demo, doc } = useInvite()
  const cards = (section.content.cards || []).map((card, i) => ({ ...card, i })).filter((x) => mode === 'edit' || demo || x.src)
  if (!cards.length && mode !== 'edit') return null
  const d = dateParts(mainDate(doc).date)
  const auto = d ? `${d.day}.${d.mon}.${d.year}` : ''
  return (
    <ArtSection section={section} src={pack.art.plain} position="center" artStyle={{ opacity: 0.4 }} pad="48px 16px 64px" style={{ background: `${DOTS} 0 0 / 24px 24px, ${palette.bg}`, justifyContent: 'space-between' }}>
      <div style={{ paddingTop: 8, position: 'relative', zIndex: 10 }}>
        <Title section={section} />
      </div>
      <div style={{ position: 'relative', width: '100%', maxWidth: 440, minHeight: 620, margin: 'auto 0', padding: '16px 8px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Lights />
        <div style={{ margin: '32px 0', position: 'relative', zIndex: 10 }}>
          {cards.map((card, n) => {
            const look = TILTS[n % 4]
            return (
              <div key={card.i} style={{ position: 'relative', zIndex: n + 1, display: 'flex', justifyContent: look.side, paddingLeft: look.left, paddingRight: look.right, marginTop: n ? -40 : 0 }}>
                <Appear from={{ opacity: 0, y: 28 }} duration={1.3} delay={0.1 + Math.min(n, 2) * 0.15}>
                  <div style={{ width: 215, transform: `rotate(${look.rotate}deg)`, padding: '10px 10px 12px', borderRadius: 16, background: palette.light, border: `1px solid ${alpha(palette.accent, 0.6)}`, boxShadow: `0 0 0 1px ${alpha(palette.accent, 0.25)}, 0 16px 36px ${alpha(palette.primary, 0.13)}, 0 3px 12px rgba(0,0,0,0.06)` }}>
                    <div style={{ width: '100%', aspectRatio: '4 / 4.9', borderRadius: 12, overflow: 'hidden', background: '#EAE0D2' }}>
                      <EditableImage
                        sectionId={section.id}
                        path={`cards.${card.i}.src`}
                        alt={card.caption}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        placeholder={<img src={pack.art.samples[card.i % 3]} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
                      />
                    </div>
                    <div style={{ marginTop: 8, padding: '0 4px', textAlign: 'center' }}>
                      <T s={section} p={`cards.${card.i}.tag`} role="heading" size={9.5} style={{ ...caps, letterSpacing: '0.24em', fontWeight: 700, color: palette.muted, marginBottom: 2 }} />
                      <T s={section} p={`cards.${card.i}.caption`} role="heading" size={13} multiline style={{ ...caps, letterSpacing: '0.09em', fontWeight: 700, color: palette.primary, lineHeight: 1.25 }} />
                    </div>
                  </div>
                </Appear>
              </div>
            )
          })}
        </div>
        <Appear from={{ opacity: 0, y: 10 }} duration={1.2} delay={0.5} style={{ position: 'relative', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 24, padding: '0 12px' }}>
          <T s={section} p="signature" role="heading" size={11} style={{ ...caps, fontWeight: 700, letterSpacing: '0.22em', color: palette.primary }} />
          <T s={section} p="dateLine#auto" display={section.content.dateLine || auto} role="heading" size={10} style={{ ...caps, fontWeight: 600, letterSpacing: '0.26em', color: palette.muted }} />
        </Appear>
      </div>
    </ArtSection>
  )
}

function Schedule({ section }) {
  const { palette, pack, mode } = useInvite()
  const events = section.content.events || []
  if (!events.length && mode !== 'edit') return null
  const stops = [[0, palette.accent, 0.4], [0.25, palette.primary, 0.9], [0.5, palette.accent, 0.95], [0.75, palette.primary, 0.9], [1, palette.accent, 0.4]]
  const dot = (y) => (
    <g key={y}>
      <circle cx="200" cy={y} r="7" fill={palette.bg} stroke={palette.accent} strokeWidth="2" />
      <circle cx="200" cy={y} r="3" fill={palette.primary} />
    </g>
  )
  return (
    <ArtSection section={section} src={pack.art.plain} position="center" artStyle={{ opacity: 0.4 }} pad="48px 16px" style={{ background: palette.bg, justifyContent: 'space-between' }}>
      <div style={{ paddingTop: 8, position: 'relative', zIndex: 10 }}>
        <Title section={section} />
      </div>
      <CurveTimeline id={section.id} events={events} stops={stops} dash="4 6" dot={dot} style={{ margin: 'auto 0', padding: '16px 0' }}>
        {(ev, i, left) => {
          const at = `events.${i}`
          const d = dateParts(ev.date)
          return (
            <Appear from={{ opacity: 0, x: left ? -25 : 25 }} duration={0.9} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ width: 48, height: 48, marginBottom: 8, padding: 6, borderRadius: '50%', background: palette.surface, border: `2px solid ${palette.accent}`, boxShadow: `0 4px 14px ${alpha(palette.primary, 0.14)}` }}>
                <img src={eventIcon(ev, i)} alt="" style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
              <div style={{ width: 158, padding: '10px 14px', borderRadius: 12, background: alpha(palette.surface, 0.95), border: `1px solid ${alpha(palette.accent, 0.6)}`, boxShadow: `0 8px 20px ${alpha(palette.primary, 0.09)}` }}>
                <T s={section} p={`${at}.time`} display={formatTime(ev.time)} role="heading" size={11} style={{ ...caps, fontWeight: 700, letterSpacing: '0.16em', color: palette.muted, marginBottom: 2 }} />
                <T s={section} p={`${at}.name`} role="heading" size={12} multiline style={{ ...caps, fontWeight: 700, letterSpacing: '0.06em', color: palette.primary, lineHeight: 1.25 }} />
                <T s={section} p={`${at}.date`} display={d ? `${d.day} ${d.mon}, ${d.year}` : ''} role="heading" size={9.5} style={{ ...caps, fontWeight: 600, letterSpacing: '0.14em', color: palette.accent, marginTop: 4 }} />
                <T s={section} p={`${at}.venue`} role="body" size={10} multiline style={{ fontWeight: 600, letterSpacing: '0.05em', color: palette.muted, marginTop: 4 }} />
                <T s={section} p={`${at}.note`} role="body" size={10} multiline style={{ letterSpacing: '0.05em', color: palette.muted, opacity: 0.8, marginTop: 4 }} />
              </div>
            </Appear>
          )
        }}
      </CurveTimeline>
    </ArtSection>
  )
}

function Venue({ section }) {
  const { palette, pack } = useInvite()
  const link = venueLink(section.content)
  return (
    <ArtSection section={section} src={pack.art.venue} pad={`${vh(6.5)}px 20px 30px`}>
      <Title section={section} subtitle={false} />
      <Stagger gap={0.18} line={{ y: 16, duration: 1.3 }} style={column(380)}>
        <TextLine s={section} p="name" role="heading" size={17} multiline style={{ ...caps, fontWeight: 700, letterSpacing: '0.10em', color: palette.primary, lineHeight: 1.25, margin: '8px 0 6px' }} />
        <TextLine s={section} p="address" role="body" size={11} multiline style={{ ...caps, fontWeight: 600, letterSpacing: '0.12em', color: palette.muted, lineHeight: 1.6, opacity: 0.95, marginBottom: 18 }} />
        {link ? (
          <>
            <Line style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, marginBottom: 18 }}>
              <div style={{ width: 92, height: 92, padding: 9, background: palette.bg, borderRadius: 6, border: `1px solid ${alpha(palette.accent, 0.5)}`, boxShadow: `0 8px 24px ${alpha(palette.primary, 0.12)}` }}>
                <QRCode value={link} size={72} fgColor={palette.primary} bgColor={palette.bg} style={{ display: 'block' }} />
              </div>
              <T s={section} p="scanText" role="heading" size={10} style={{ ...caps, fontWeight: 600, letterSpacing: '0.2em', color: palette.accent }} />
            </Line>
            <Line>
              <InviteLink href={link} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 22px', borderRadius: 6, border: `1.5px solid ${palette.accent}`, background: alpha(palette.bg, 0.95), boxShadow: `0 6px 20px ${alpha(palette.primary, 0.14)}` }}>
                <Pin size={14} color={palette.primary} />
                <T s={section} p="buttonText" as="span" role="heading" size={11.5} style={{ ...caps, fontWeight: 700, letterSpacing: '0.20em', color: palette.primary }} />
              </InviteLink>
            </Line>
          </>
        ) : null}
      </Stagger>
    </ArtSection>
  )
}

const Rsvp = ({ section }) => {
  const { palette } = useInvite()
  return <ClassicRsvp section={section} style={{ background: palette.bg }} look={{ card: palette.bg, edge: 2, line: palette.accent, soft: alpha(palette.muted, 0.9) }} />
}

function Countdown({ section }) {
  const { palette, pack } = useInvite()
  const left = useCountdown(section)
  return (
    <ArtSection section={section} src={pack.art.countdown} pad={`${vh(13)}px 20px ${vh(6)}px`} behind={<Petals />}>
      <Title section={section} subtitle={false} />
      {left.done ? (
        <T s={section} p="doneMessage" role="heading" size={16} multiline style={{ position: 'relative', zIndex: 10, color: palette.primary, fontWeight: 700, textAlign: 'center', lineHeight: 1.5, marginTop: 12 }} />
      ) : (
        <Stagger gap={0.1} delay={0.2} line={{ y: 16, duration: 0.8 }} style={{ position: 'relative', zIndex: 10, display: 'flex', justifyContent: 'center', gap: 10, width: '100%', marginTop: 12 }}>
          {[['days', 'DAYS'], ['hours', 'HOURS'], ['minutes', 'MIN'], ['seconds', 'SEC']].map(([unit, label]) => (
            <Line key={unit} style={{ flex: 1, maxWidth: 80, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '14px 8px', borderRadius: 12, background: alpha(palette.surface, 0.95), border: `2px solid ${alpha(palette.accent, 0.5)}`, boxShadow: `0 8px 24px ${alpha(palette.primary, 0.14)}` }}>
              <T s={section} p={`date#${unit}`} display={left[unit]} role="heading" size={24} style={{ fontWeight: 700, color: palette.primary, lineHeight: 1, marginBottom: 4 }} />
              <T s={section} p={`date#${unit}Label`} display={label} role="heading" size={9} style={{ ...caps, letterSpacing: '0.16em', fontWeight: 700, color: palette.muted }} />
            </Line>
          ))}
        </Stagger>
      )}
    </ArtSection>
  )
}

export const KIT = {
  Title: SharedTitle,
  sharedTitle: true,
  sectionStyle: { background: `linear-gradient(rgba(250,246,238,0.6), rgba(250,246,238,0.6)), url(/assets/templates/rajestani-vows/background-general.webp) center / cover`, minHeight: SCREEN / 3 },
}

export const SECTIONS = { opener: Opener, hero: Hero, welcome: Welcome, photos: Photos, schedule: Schedule, venue: Venue, rsvp: Rsvp, countdown: Countdown }

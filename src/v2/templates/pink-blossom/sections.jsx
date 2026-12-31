// Pink Blossom in the live editor. Every number here is the phone layout of the classic
// template (src/templates/pink-blossom), measured on a 390px wide screen.
import { QRCode } from 'react-qr-code'
import { useInvite } from '../../render/InviteContext.js'
import { EditableImage } from '../../render/editable.jsx'
import { mainDate } from '../../core/document.js'
import { alpha, formatTime } from '../../core/utils.js'
import { Appear, ArtSection, FallingPetals, InviteLink, Letters, Line, Loop, Stagger, T, TextLine } from '../shared/stage.jsx'
import { CurveTimeline, DateHeart, Down, OpenerStars, Petal, useArrow, useMonth } from '../shared/parts.jsx'
import { dateParts, timeLine, useCountdown, venueLink, vh } from '../shared/screen.js'
import FilmOpener from '../shared/FilmOpener.jsx'
import ClassicRsvp from '../shared/ClassicRsvp.jsx'
import Parchment from '../shared/Parchment.jsx'
import EventIcon from './EventIcon.jsx'

const GLOW = '0 1px 2px rgba(255,255,255,0.4)'
const caps = { textTransform: 'uppercase', letterSpacing: '0.2em', fontWeight: 600, textShadow: GLOW, lineHeight: 1.5 }
const script = { lineHeight: 1.15, textShadow: GLOW }
const column = { position: 'relative', zIndex: 10, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }
const slow = { y: 30, duration: 1.2 }

const Petals = () => {
  const { palette } = useInvite()
  return (
    <FallingPetals count={14}>
      <Petal fill={palette.primary} line={palette.deep} />
    </FallingPetals>
  )
}

/** Small capitals + title, as on the pages of this design. */
function Title({ section, subtitle = true, gap = 24 }) {
  const { palette } = useInvite()
  return (
    <Stagger gap={0.3} line={slow} style={{ ...column, marginBottom: gap }}>
      <TextLine s={section} p="kicker" role="heading" size={11} style={{ ...caps, color: palette.primary, marginBottom: 4 }} />
      <TextLine s={section} p="title" role="heading" size={24} multiline style={{ ...caps, color: palette.primary, marginBottom: 8 }} />
      {subtitle ? <TextLine s={section} p="subtitle" role="body" size={16} multiline style={{ color: palette.text, lineHeight: 1.6, maxWidth: 300, margin: '0 auto', textShadow: GLOW, textWrap: 'balance' }} /> : null}
    </Stagger>
  )
}

function Opener(props) {
  const { pack, palette } = useInvite()
  const rule = <span style={{ width: 24, height: 0.8, background: palette.text }} />
  return (
    <FilmOpener {...props} film={pack.art.film} poster={pack.art.poster} background="#1A0A12" maxMs={8000}>
      <OpenerStars color="#B8963E" size={10} />
      <Loop animate={{ opacity: [0.88, 1, 0.88], scale: [0.97, 1.03, 0.97] }} transition={{ duration: 2.2 }} style={{ position: 'absolute', top: vh(20), left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textAlign: 'center' }}>
        <T s={props.section} p="buttonText" role="heading" size={15} style={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.24em', lineHeight: 1.2, color: '#2B1A0E', textShadow: '0 1px 2px rgba(255,255,255,0.9)' }} />
        <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: 0.9 }}>
          {rule}
          <span style={{ fontSize: 7, color: palette.primary }}>✦</span>
          {rule}
        </div>
      </Loop>
    </FilmOpener>
  )
}

function Hero({ section }) {
  const { palette, pack, opened } = useInvite()
  const c = section.content
  const d = dateParts(c.date)
  const green = { ...caps, color: palette.text }
  const gem = (
    <Line style={{ marginBottom: 10 }}>
      <span aria-hidden="true" style={{ color: palette.primary, fontSize: 16, lineHeight: 1.5 }}>♦</span>
    </Line>
  )
  const nameSize = (name) => 46 * 0.82 * Math.min(1, 10 / Math.max(1, String(name || '').length))
  return (
    <ArtSection section={section} src={pack.art.hero} position="center" eager artStyle={{ transform: 'scale(1.04)' }} behind={<Petals />} pad={`${vh(6)}px 20px 0`} style={{ background: palette.bg, justifyContent: 'center' }}>
      <Stagger when={opened} gap={0.18} delay={0.4} line={{ y: 14, duration: 2 }} style={column}>
        <TextLine s={section} p="kicker" role="heading" size={11} multiline style={{ ...green, letterSpacing: '0.25em', lineHeight: 1.75, margin: '-35px 0 15px' }} />
        <Letters when={opened} style={{ maxWidth: '100%', padding: '0 16px' }}>
          <T s={section} p="name1" role="script" size={nameSize(c.name1)} anim="letters" style={{ ...script, color: palette.primary }} />
        </Letters>
        <TextLine s={section} p="joiner" role="script" size={30} style={{ ...script, color: palette.accent, margin: '2px 0' }} />
        <Letters when={opened} delay={0.6} style={{ maxWidth: '100%', padding: '0 16px', marginBottom: 8 }}>
          <T s={section} p="name2" role="script" size={nameSize(c.name2)} anim="letters" style={{ ...script, color: palette.primary }} />
        </Letters>
        <TextLine s={section} p="motto" role="heading" size={10} multiline style={{ ...green, fontWeight: 700, lineHeight: 1.7, marginBottom: 10 }} />
        {gem}
        {d ? (
          <Line style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, marginBottom: 10 }}>
            <T s={section} p="date#weekday" display={d.weekday} role="heading" size={11} style={{ ...green, letterSpacing: '0.25em' }} />
            <T s={section} p="date#full" display={`${d.day} ${d.month} ${d.year}`} role="heading" size={18} style={{ ...caps, letterSpacing: '0.15em', fontWeight: 700, color: palette.primary, textShadow: 'none' }} />
            <T s={section} p="time" display={c.time ? `AT ${timeLine(c)}` : ''} role="heading" size={10} style={green} />
          </Line>
        ) : null}
        {gem}
        <Line style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, paddingBottom: 10 }}>
          <T s={section} p="place" role="heading" size={12} multiline style={{ ...caps, fontWeight: 700, color: palette.primary }} />
          <T s={section} p="placeCity" role="heading" size={10} multiline style={{ ...green, opacity: 0.9 }} />
        </Line>
      </Stagger>
      <Down color={palette.primary} />
    </ArtSection>
  )
}

const TILTS = [
  { rotate: -5, width: 195, side: 'flex-start', paddingLeft: 4, from: { opacity: 0, x: -24, scale: 0.94 } },
  { rotate: 6, width: 200, side: 'flex-end', paddingRight: 4, from: { opacity: 0, x: 24, scale: 0.94 } },
  { rotate: -4, width: 195, side: 'flex-start', paddingLeft: 12, from: { opacity: 0, y: 28, scale: 0.94 } },
  { rotate: 4, width: 200, side: 'flex-end', paddingRight: 8, from: { opacity: 0, x: 24, scale: 0.94 } },
]
const WHISPERS = [
  { text: 'i love you • i love you • i love you • i love you', transform: 'rotate(-6deg)', paddingLeft: 8 },
  { text: 'forever & always • eternal devotion', transform: 'rotate(3deg)', paddingRight: 8, textAlign: 'right' },
  { text: 'i love you • i love you • my whole heart', transform: 'rotate(-3deg)', paddingLeft: 16 },
]

function Photos({ section }) {
  const { palette, pack, mode, demo, fonts } = useInvite()
  const cards = (section.content.cards || []).map((card, i) => ({ ...card, i })).filter((c) => mode === 'edit' || demo || c.src)
  if (!cards.length && mode !== 'edit') return null
  return (
    <ArtSection section={section} src={pack.art.plain} position="center" pad="0 0 80px" style={{ background: palette.bg, justifyContent: 'center' }}>
      <Stagger line={slow} style={{ ...column, paddingTop: 48, marginBottom: 30 }}>
        <TextLine s={section} p="title" role="heading" size={24} multiline style={{ ...caps, letterSpacing: '0.15em', color: palette.primary, lineHeight: 1.5 }} />
      </Stagger>
      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 430, margin: 'auto 0', padding: '8px 12px' }}>
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '8px 4px' }}>
          {WHISPERS.map(({ text, ...at }) => (
            <div key={text} style={{ fontFamily: fonts.script, fontSize: 24, lineHeight: 1.15, color: palette.primary, opacity: 0.15, ...at }}>
              {text}
            </div>
          ))}
        </div>
        {cards.map((card, n) => {
          const { rotate, width, side, from, ...inset } = TILTS[n % 4]
          return (
            <div key={card.i} style={{ position: 'relative', zIndex: n + 1, display: 'flex', justifyContent: side, marginTop: n ? -40 : 0, ...inset }}>
              <Appear from={from} duration={1.4} delay={Math.min(n, 2) * 0.22}>
                <div style={{ width, transform: `rotate(${rotate}deg)`, padding: '10px 10px 16px', borderRadius: 4, background: palette.surface, border: `1px solid ${alpha(palette.primary, 0.3)}`, boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)' }}>
                  <div style={{ width: '100%', aspectRatio: '4 / 4.3', borderRadius: 2, overflow: 'hidden', background: palette.bg }}>
                    <EditableImage
                      sectionId={section.id}
                      path={`cards.${card.i}.src`}
                      alt={card.caption}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      placeholder={<img src={pack.art.samples[card.i % 3]} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
                    />
                  </div>
                  <div style={{ marginTop: 8, textAlign: 'center' }}>
                    <T s={section} p={`cards.${card.i}.caption`} role="body" size={14} multiline style={{ fontStyle: 'italic', fontWeight: 700, color: palette.text, lineHeight: 1.6 }} />
                    <T s={section} p={`cards.${card.i}.note`} role="body" size={11} multiline style={{ color: palette.text, opacity: 0.85, marginTop: 4, lineHeight: 1.4, padding: '0 8px' }} />
                  </div>
                </div>
              </Appear>
            </div>
          )
        })}
      </div>
      <Down color={palette.primary} />
    </ArtSection>
  )
}

function Welcome({ section }) {
  const { palette, pack } = useInvite()
  const ink = { color: palette.deep, mixBlendMode: 'multiply' }
  return (
    <ArtSection section={section} src={pack.art.painted} position="center" artStyle={{ filter: 'blur(1.5px) brightness(0.88)' }} minHeight={828} style={{ background: palette.bg }}>
      <Parchment section={section} ornament={pack.art.ornament} colours={[palette.accent, palette.primary, palette.deep]}>
        {(open) => (
          <>
            <Stagger when={open} line={{ y: 20, duration: 1.2 }} style={{ marginBottom: 22 }}>
              <Line style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <T s={section} p="title" role="script" size={44} multiline style={{ ...ink, lineHeight: 1.3 }} />
                <T s={section} p="mark" role="script" size={21.6} style={{ ...ink, marginTop: 8 }} />
              </Line>
            </Stagger>
            <Letters when={open} step={80} style={{ width: '84%', margin: '0 auto' }}>
              <T s={section} p="message" role="body" size={16.5} anim="words" multiline style={{ color: palette.leaf, mixBlendMode: 'multiply', fontWeight: 600, lineHeight: 1.8, wordSpacing: 2 }} />
            </Letters>
            <Appear from={{ opacity: 0, y: 15 }} duration={1} delay={0.6} style={{ width: '84%', margin: '24px auto 0' }}>
              <T s={section} p="signoff" role="script" size={36} multiline style={{ ...ink, lineHeight: 1.5 }} />
            </Appear>
          </>
        )}
      </Parchment>
      <Down color={palette.primary} />
    </ArtSection>
  )
}

function Schedule({ section }) {
  const { palette, pack, mode, doc } = useInvite()
  const events = section.content.events || []
  if (!events.length && mode !== 'edit') return null
  const stops = [[0, palette.primary, 0.3], [0.5, palette.primary, 0.8], [1, palette.primary, 0.3]]
  return (
    <ArtSection section={section} src={pack.art.plain} position="center" pad="64px 16px 80px" style={{ background: palette.bg, justifyContent: 'center' }}>
      <Stagger gap={0.3} line={slow} style={{ ...column, marginBottom: 24 }}>
        <TextLine s={section} p="kicker" role="heading" size={11} style={{ ...caps, letterSpacing: '0.24em', color: palette.primary, marginBottom: 6 }} />
        <TextLine s={section} p="title" role="heading" size={24} multiline style={{ ...caps, letterSpacing: '0.18em', color: palette.primary }} />
      </Stagger>
      <CurveTimeline id={section.id} events={events} row={175} min={420} stops={stops} dot={(y) => <circle key={y} cx="200" cy={y} r="3.5" fill={palette.primary} opacity="0.85" />} style={{ padding: '8px 0', margin: 'auto 0' }}>
        {(ev, i, left) => {
          const at = `events.${i}`
          const d = dateParts(ev.date || mainDate(doc).date)
          return (
            <Appear from={{ opacity: 0, y: 18 }} duration={0.85} delay={Math.min(i, 4) * 0.08} style={{ width: 152, padding: left ? '0 0 0 4px' : '0 4px 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <Loop animate={{ y: [0, -4, 0], rotate: left ? [-2, 2, -2] : [2, -2, 2] }} transition={{ duration: 3.2 + (i % 3) * 0.4, delay: i * 0.3 }} style={{ width: 60, height: 60, marginBottom: 8, borderRadius: '50%', display: 'grid', placeItems: 'center', background: alpha(palette.bg, 0.96), border: `1.5px solid ${alpha(palette.primary, 0.25)}`, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)' }}>
                <EventIcon event={ev} />
              </Loop>
              <T s={section} p={`${at}.time`} display={formatTime(ev.time)} role="heading" size={15} style={{ ...caps, fontWeight: 700, color: palette.text, marginBottom: 4 }} />
              <T s={section} p={`${at}.name`} role="heading" size={11} multiline style={{ ...caps, color: palette.primary, marginBottom: 2 }} />
              <T s={section} p={`${at}.date`} display={d ? `${d.mon} ${d.day}, ${d.year}` : ''} role="heading" size={10} style={{ ...caps, color: palette.text, opacity: 0.9 }} />
              <T s={section} p={`${at}.venue`} role="heading" size={9} multiline style={{ ...caps, color: palette.deep, fontWeight: 700, marginTop: 2 }} />
              <T s={section} p={`${at}.note`} role="body" size={12} multiline style={{ color: palette.text, lineHeight: 1.6, marginTop: 6 }} />
            </Appear>
          )
        }}
      </CurveTimeline>
      <Down color={palette.primary} />
    </ArtSection>
  )
}

function Venue({ section }) {
  const { palette, pack } = useInvite()
  const link = venueLink(section.content)
  return (
    <ArtSection section={section} src={pack.art.venue} pad="40px 0 90px" style={{ background: palette.bg }}>
      <Title section={section} gap={40} />
      <Stagger gap={0.3} line={slow} style={{ ...column, width: '84%', maxWidth: 340 }}>
        <TextLine s={section} p="label" role="heading" size={12} multiline style={{ ...caps, letterSpacing: '0.24em', fontWeight: 700, color: palette.deep, marginBottom: 10, textShadow: 'none' }} />
        <TextLine s={section} p="name" role="heading" size={24} multiline style={{ fontWeight: 700, letterSpacing: '0.1em', lineHeight: 1.5, color: palette.primary, marginBottom: 10, textShadow: '0 1px 3px rgba(255,255,255,0.8)' }} />
        <TextLine s={section} p="address" role="body" size={17} multiline style={{ color: palette.leaf, fontWeight: 600, lineHeight: 1.75, textWrap: 'balance', maxWidth: 310, margin: '0 auto 25px', textShadow: '0 1px 2px rgba(255,255,255,0.7)' }} />
        {link ? (
          <Line style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ padding: 6, background: 'rgba(255,255,255,0.95)', borderRadius: 10, border: `1px solid ${alpha(palette.primary, 0.25)}`, boxShadow: '0 6px 20px rgba(0,0,0,0.1)' }}>
              <QRCode value={link} size={70} fgColor={palette.primary} bgColor={palette.bg} style={{ display: 'block', opacity: 0.9 }} />
            </div>
            <T s={section} p="scanText" role="heading" size={10} style={{ ...caps, fontWeight: 700, color: palette.primary, marginTop: 10 }} />
            <InviteLink href={link} style={{ display: 'inline-flex', marginTop: 16, padding: '10px 32px', borderRadius: 99, background: `linear-gradient(to right, ${palette.primary}, ${palette.deep})`, color: palette.onPrimary, boxShadow: `0 8px 15px ${alpha(palette.primary, 0.2)}` }}>
              <T s={section} p="buttonText" as="span" role="heading" size={12} style={{ ...caps, fontWeight: 700 }} />
            </InviteLink>
          </Line>
        ) : null}
      </Stagger>
      <Down color={palette.primary} />
    </ArtSection>
  )
}

function Calendar({ section }) {
  const { palette, pack, fonts } = useInvite()
  const month = useMonth(section)
  const { box, cell, hit, flight } = useArrow({ src: pack.art.arrow, colors: [palette.primary, palette.accent, palette.text, '#FFFFFF', '#FFD700', '#FF6B8A'] })
  return (
    <ArtSection section={section} src={pack.art.painted} position="center top" pad="48px 40px" style={{ background: palette.bg, justifyContent: 'center' }}>
      <div ref={box} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {flight}
      </div>
      <div style={{ ...column, marginTop: 20, padding: '40px 20px', borderRadius: 24, background: alpha(palette.surface, 0.93), backdropFilter: 'blur(8px)', border: `2px solid ${palette.primary}`, boxShadow: '0 8px 25px rgba(0,0,0,0.15)' }}>
        <Stagger line={slow} once style={{ ...column, marginBottom: 24 }}>
          <TextLine s={section} p="kicker" role="heading" size={11} style={{ ...caps, letterSpacing: '0.25em', color: palette.text, marginBottom: 4 }} />
          <TextLine s={section} p="title" role="heading" size={22} multiline style={{ ...caps, color: palette.primary }} />
        </Stagger>
        <Appear once from={{ opacity: 0, y: 24 }} duration={1} style={{ width: '100%', padding: 8 }}>
          {month ? (
            <>
              <T s={section} p="date#month" display={`${month.month} ${month.year}`} role="heading" size={12} style={{ ...caps, fontWeight: 700, color: palette.primary, marginBottom: 12 }} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, fontFamily: fonts.heading, fontWeight: 700, color: palette.text }}>
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, i) => (
                  <span key={`w${i}`} style={{ fontSize: 10, lineHeight: 1.5, letterSpacing: '0.2em', marginBottom: 4 }}>
                    {w}
                  </span>
                ))}
                {month.cells.map((day, i) => (
                  <span key={i} ref={day === month.target ? cell : null} style={{ position: 'relative', height: 32, display: 'grid', placeItems: 'center', fontSize: day === month.target ? 13 : 12, color: day === month.target ? palette.primary : undefined }}>
                    {day === month.target ? <DateHeart on={hit} color={palette.primary} /> : null}
                    <span style={{ position: 'relative' }}>{day}</span>
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div style={{ color: palette.text, fontSize: 13, padding: 20 }}>Pick the main date in the Hero section</div>
          )}
        </Appear>
      </div>
      <Down color={palette.primary} />
    </ArtSection>
  )
}

const Rsvp = ({ section }) => {
  const { palette } = useInvite()
  return <ClassicRsvp section={section} style={{ background: palette.bg }} look={{ body: 'sans', typed: palette.text, soft: alpha(palette.text, 0.85) }} />
}

function Countdown({ section }) {
  const { palette, pack } = useInvite()
  const left = useCountdown(section)
  return (
    <ArtSection section={section} src={pack.art.countdown} behind={<Petals />} style={{ justifyContent: 'center' }}>
      <Stagger once line={slow} style={{ ...column, marginTop: -vh(22) }}>
        <TextLine s={section} p="title" role="heading" size={15} multiline style={{ ...caps, letterSpacing: '0.22em', color: palette.primary, lineHeight: 1.35, maxWidth: 220, marginBottom: 28 }} />
        {left.done ? (
          <TextLine s={section} p="doneMessage" role="body" size={20} multiline style={{ color: palette.primary, fontWeight: 700, lineHeight: 1.4, padding: '0 30px' }} />
        ) : (
          <Line style={{ display: 'flex', justifyContent: 'center', gap: 24 }}>
            {[['days', 'DAYS'], ['hours', 'HOURS'], ['minutes', 'MINS'], ['seconds', 'SECS']].map(([unit, label]) => (
              <div key={unit} style={{ minWidth: 45 }}>
                <T s={section} p={`date#${unit}`} display={left[unit]} role="body" size={38} style={{ color: palette.primary, fontWeight: 700, lineHeight: 1, textShadow: GLOW }} />
                <T s={section} p={`date#${unit}Label`} display={label} role="heading" size={9} style={{ ...caps, letterSpacing: '0.15em', fontWeight: 700, color: palette.primary, marginTop: 10 }} />
              </div>
            ))}
          </Line>
        )}
      </Stagger>
    </ArtSection>
  )
}

export const KIT = { Title, sharedTitle: true, sectionStyle: { background: "#FAF3E4 url('/assets/templates/pinkblossom/PinkBlossom-light-background.webp') center / cover" } }

export const SECTIONS = { opener: Opener, hero: Hero, photos: Photos, welcome: Welcome, schedule: Schedule, venue: Venue, calendar: Calendar, rsvp: Rsvp, countdown: Countdown }

// Royal Heritage in the live editor. Every number here is the phone layout of the classic
// template (src/components/TemplateRoyalHeritage*.jsx), measured on a 390px wide screen.
import { QRCode } from 'react-qr-code'
import { useInvite } from '../../render/InviteContext.js'
import { EditableImage } from '../../render/editable.jsx'
import { alpha, formatTime } from '../../core/utils.js'
import { Appear, ArtSection, FallingPetals, InviteLink, Letters, Line, Loop, Stagger, T, TextLine } from '../shared/stage.jsx'
import { CurveTimeline, DateHeart, OpenerStars, Petal, Pin, useArrow, useMonth } from '../shared/parts.jsx'
import { eventIcon } from '../shared/packDefaults.js'
import { dateParts, useCountdown, venueLink, vh } from '../shared/screen.js'
import FilmOpener from '../shared/FilmOpener.jsx'
import ClassicRsvp from '../shared/ClassicRsvp.jsx'

const GLOW = '0 1px 2px rgba(255,255,255,0.4)'
const caps = { textTransform: 'uppercase', letterSpacing: '0.2em', fontWeight: 600, textShadow: GLOW }
const script = { lineHeight: 1.15, textShadow: GLOW }
const column = { position: 'relative', zIndex: 10, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }
const slow = { y: 30, duration: 1.2 }
const TILE = `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 20.5V18H0v-2h20v-2H0v-2h20v-2H0V8h20V6H0V4h20V2H0V0h22v20h18v2H22v18H20V20.5z' fill='%238a202a' fill-opacity='0.03' fill-rule='evenodd'/%3E%3C/svg%3E")`

const Petals = () => {
  const { palette } = useInvite()
  return (
    <FallingPetals count={14} shadow="drop-shadow(0 2px 4px rgba(138,32,42,0.3))">
      <Petal fill="#B22222" line={palette.primary} />
    </FallingPetals>
  )
}

/** Small capitals + title, as on the pages of this design. */
function Title({ section, subtitle = true, gap = 24 }) {
  const { palette } = useInvite()
  return (
    <Stagger gap={0.3} line={slow} style={{ ...column, marginBottom: gap }}>
      <TextLine s={section} p="kicker" role="heading" size={11} style={{ ...caps, color: palette.primary, marginBottom: 4 }} />
      <TextLine s={section} p="title" role="heading" size={24} multiline style={{ ...caps, color: palette.primary, marginBottom: 8, lineHeight: 1.5 }} />
      {subtitle ? <TextLine s={section} p="subtitle" role="body" size={16} multiline style={{ color: palette.text, lineHeight: 1.6, maxWidth: 300, margin: '0 auto', textShadow: GLOW }} /> : null}
    </Stagger>
  )
}

function Opener(props) {
  const { pack } = useInvite()
  const rule = <span style={{ width: 24, height: 0.8, background: '#4A3E20' }} />
  return (
    <FilmOpener {...props} film={pack.art.film} poster={pack.art.poster} background="#1A1412" videoStyle={{ transform: 'scale(1.04)' }}>
      <OpenerStars color="#F5D78E" size={10} />
      <Loop animate={{ opacity: [0.45, 1, 0.45], scale: [0.98, 1.02, 0.98] }} transition={{ duration: 1.8 }} style={{ position: 'absolute', top: vh(20), left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textAlign: 'center' }}>
        <T s={props.section} p="buttonText" role="heading" size={15} style={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.38em', color: '#4A3E20', textShadow: '0 0 16px rgba(235,190,90,0.8), 0 1px 1px rgba(255,255,255,0.9)', filter: 'drop-shadow(0 2px 8px rgba(74,62,32,0.35))' }} />
        <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: 0.9 }}>
          {rule}
          <span style={{ fontSize: 7, color: '#8A202A' }}>✦</span>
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
  const maroon = { ...caps, letterSpacing: '0.25em', color: palette.primary }
  const small = { ...caps, color: palette.text }
  const rule = <span style={{ height: 1, width: '90%', background: palette.text, opacity: 0.5 }} />
  const nameSize = (name) => 55 * Math.min(1, 10 / Math.max(1, String(name || '').length))
  const hashtag = c.hashtag || `#${c.name1 || ''}${c.name2 || ''}`.replace(/\s+/g, '')
  return (
    <ArtSection section={section} src={pack.art.hero} position="center" eager behind={<Petals />} pad={`${vh(8)}px 20px 0`} style={{ justifyContent: 'center' }}>
      <Stagger when={opened} gap={0.3} line={{ y: 20, duration: 1.2 }} style={column}>
        <TextLine s={section} p="kicker" role="heading" size={11} multiline style={{ ...maroon, maxWidth: 140, lineHeight: 1.62, margin: '-35px auto 35px' }} />
        <Letters when={opened} style={{ maxWidth: '100%', padding: '0 8px' }}>
          <T s={section} p="name1" role="script" size={nameSize(c.name1)} anim="letters" style={{ ...script, color: palette.primary }} />
        </Letters>
        <TextLine s={section} p="joiner" role="script" size={30} style={{ ...script, color: palette.primary, margin: '2px 0' }} />
        <Letters when={opened} delay={0.6} style={{ maxWidth: '100%', padding: '0 8px', marginBottom: 12 }}>
          <T s={section} p="name2" role="script" size={nameSize(c.name2)} anim="letters" style={{ ...script, color: palette.primary }} />
        </Letters>
        <TextLine s={section} p="tagline" role="heading" size={8.5} multiline style={{ ...small, letterSpacing: '0.18em', lineHeight: 1.5, maxWidth: 240, marginBottom: 15 }} />
        {d ? (
          <Line style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', maxWidth: 280, marginBottom: 15 }}>
            <T s={section} p="date#month" display={d.month} role="heading" size={11} style={{ ...maroon, fontWeight: 700 }} />
            <div style={{ display: 'flex', alignItems: 'center', width: '100%', margin: '8px 0' }}>
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                {rule}
                <T s={section} p="date#weekday" display={d.weekday} role="heading" size={8.5} style={{ ...small, letterSpacing: '0.15em' }} />
                {rule}
              </div>
              <T s={section} p="date#day" display={d.day} role="body" size={38} style={{ padding: '0 15px', fontWeight: 700, color: palette.primary, lineHeight: 1 }} />
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                {rule}
                <T s={section} p="time" display={formatTime(c.time)} role="heading" size={8.5} style={{ ...small, letterSpacing: '0.12em', whiteSpace: 'nowrap' }} />
                {rule}
              </div>
            </div>
            <T s={section} p="date#year" display={d.year} role="heading" size={11} style={{ ...maroon, fontWeight: 700 }} />
          </Line>
        ) : null}
        <Line style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingBottom: 10 }}>
          {c.place || c.address ? (
            <span style={{ marginBottom: 4 }}>
              <Pin size={12} color={palette.primary} />
            </span>
          ) : null}
          <T s={section} p="place" role="heading" size={10} style={{ ...caps, letterSpacing: '0.15em', fontWeight: 700, color: palette.primary, marginBottom: 2 }} />
          <T s={section} p="address" role="heading" size={8} multiline style={{ ...small, letterSpacing: '0.15em', lineHeight: 1.5, maxWidth: 240, opacity: 0.9 }} />
        </Line>
        <TextLine s={section} p="hashtag#auto" display={hashtag.length > 1 ? hashtag : ''} role="script" size={24} style={{ ...script, color: palette.primary }} />
      </Stagger>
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
    <ArtSection section={section} pad="0 0 80px" style={{ background: `${TILE} ${palette.cream}`, justifyContent: 'center' }}>
      <Stagger line={slow} style={{ ...column, paddingTop: 48, marginBottom: 30 }}>
        <TextLine s={section} p="title" role="heading" size={24} multiline style={{ ...caps, letterSpacing: '0.15em', color: palette.primary, lineHeight: 1.2 }} />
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
                  <div style={{ width: '100%', aspectRatio: '4 / 4.3', borderRadius: 2, overflow: 'hidden', background: '#E8DDD0' }}>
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
    </ArtSection>
  )
}

function Welcome({ section }) {
  const { palette, pack } = useInvite()
  return (
    <ArtSection section={section} src={pack.art.welcome} position="center" style={{ justifyContent: 'center' }}>
      <Stagger line={{ y: 20, duration: 1.2 }} style={{ ...column, marginBottom: 30 }}>
        <Line style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, maxWidth: '100%' }}>
          <T s={section} p="title" role="script" size={45} multiline style={{ ...script, color: palette.primary }} />
          <T s={section} p="mark" role="script" size={22.5} style={{ ...script, color: palette.primary, marginTop: 10 }} />
        </Line>
      </Stagger>
      <Letters effect="scatter" delay={0.4} step={110} style={{ ...column, maxWidth: 300, padding: '0 20px' }}>
        <T s={section} p="message" role="body" size={13} anim="words" multiline style={{ color: palette.text, lineHeight: 1.8, textShadow: GLOW, wordSpacing: 3 }} />
      </Letters>
      <Appear from={{ opacity: 0, y: 0 }} duration={1} delay={1.5} style={{ ...column, marginTop: 20 }}>
        <T s={section} p="signoff" role="script" size={32} multiline style={{ ...script, color: palette.primary, lineHeight: 1.2 }} />
      </Appear>
    </ArtSection>
  )
}

function Schedule({ section }) {
  const { palette, mode } = useInvite()
  const events = section.content.events || []
  if (!events.length && mode !== 'edit') return null
  const stops = [[0, palette.primary, 0.3], [0.5, palette.primary, 0.8], [1, palette.primary, 0.3]]
  return (
    <ArtSection section={section} minHeight={0} pad="56px 16px 48px" style={{ background: `${TILE} ${palette.cream}`, justifyContent: 'center' }}>
      <Title section={section} subtitle={false} gap={0} />
      <CurveTimeline id={section.id} events={events} row={150} stops={stops} dot={(y) => <circle key={y} cx="200" cy={y} r="3.5" fill={palette.primary} opacity="0.85" />} style={{ padding: '16px 0' }}>
        {(ev, i, left) => {
          const at = `events.${i}`
          const d = dateParts(ev.date)
          return (
            <Appear from={{ opacity: 0, y: 18 }} duration={0.85} delay={Math.min(i, 4) * 0.08} style={{ width: 142, padding: left ? '0 0 0 4px' : '0 4px 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <Loop animate={{ y: [0, -4, 0], rotate: left ? [-2, 2, -2] : [2, -2, 2] }} transition={{ duration: 3.2 + (i % 3) * 0.4, delay: i * 0.3 }} style={{ width: 48, height: 48, marginBottom: 4, padding: 8, borderRadius: '50%', background: 'rgba(250,245,235,0.95)', border: `1px solid ${alpha(palette.primary, 0.2)}`, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                <img src={eventIcon(ev, i)} alt="" style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain' }} />
              </Loop>
              <T s={section} p={`${at}.time`} display={formatTime(ev.time)} role="heading" size={15} style={{ ...caps, fontWeight: 700, color: palette.text, marginBottom: 4 }} />
              <T s={section} p={`${at}.name`} role="heading" size={11} multiline style={{ ...caps, color: palette.primary, marginBottom: 2 }} />
              <T s={section} p={`${at}.date`} display={d ? `${d.mon} ${d.day}, ${d.year}` : ''} role="heading" size={10} style={{ ...caps, color: palette.text, opacity: 0.9 }} />
              <T s={section} p={`${at}.venue`} role="body" size={12} multiline style={{ color: palette.text, fontWeight: 700, lineHeight: 1.4, marginTop: 4 }} />
              <T s={section} p={`${at}.note`} role="body" size={12} multiline style={{ color: palette.text, lineHeight: 1.5, marginTop: 6 }} />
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
    <ArtSection section={section} src={pack.art.venue} pad="40px 0 90px">
      <Title section={section} gap={40} />
      <Stagger gap={0.3} line={slow} style={{ ...column, width: '90%', maxWidth: 340 }}>
        <TextLine s={section} p="label" role="heading" size={13} style={{ ...caps, fontWeight: 700, color: palette.primary }} />
        <TextLine s={section} p="name" role="heading" size={14} multiline style={{ ...caps, color: palette.primary, lineHeight: 1.8, marginBottom: 4 }} />
        <TextLine s={section} p="address" role="body" size={15} multiline style={{ color: palette.text, lineHeight: 1.8, marginBottom: 25, textShadow: GLOW }} />
        {link ? (
          <Line style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ padding: 6, background: 'rgba(255,255,255,0.95)', borderRadius: 10, border: `1px solid ${alpha(palette.primary, 0.3)}`, boxShadow: '0 6px 20px rgba(0,0,0,0.1)' }}>
              <QRCode value={link} size={70} fgColor={palette.primary} bgColor={palette.bg} style={{ display: 'block', opacity: 0.9 }} />
            </div>
            <T s={section} p="scanText" role="heading" size={10} style={{ ...caps, fontWeight: 700, color: palette.primary, marginTop: 10 }} />
            <InviteLink href={link} style={{ display: 'inline-flex', marginTop: 16, padding: '10px 32px', borderRadius: 99, background: `linear-gradient(to right, ${palette.primary}, ${palette.deep})`, color: palette.onPrimary, boxShadow: `0 8px 15px ${alpha(palette.primary, 0.2)}` }}>
              <T s={section} p="buttonText" as="span" role="heading" size={12} style={{ ...caps, fontWeight: 700 }} />
            </InviteLink>
          </Line>
        ) : null}
      </Stagger>
    </ArtSection>
  )
}

function Calendar({ section }) {
  const { palette, pack, fonts } = useInvite()
  const month = useMonth(section)
  const { box, cell, hit, flight } = useArrow({ src: pack.art.arrow, colors: [palette.primary, '#D4AF37', palette.text, '#FFFFFF', '#FFD700', '#FF6B6B'] })
  return (
    <ArtSection section={section} src={pack.art.calendar} position="center top" pad="48px 20px" style={{ justifyContent: 'center' }}>
      <div ref={box} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {flight}
      </div>
      <div style={{ position: 'absolute', top: '18%', left: 0, right: 0, zIndex: 10 }}>
        <Stagger line={slow} once style={column}>
          <TextLine s={section} p="kicker" role="heading" size={11} style={{ ...caps, letterSpacing: '0.25em', color: palette.surface, marginBottom: 4 }} />
          <TextLine s={section} p="title" role="heading" size={22} style={{ ...caps, color: palette.surface, lineHeight: 1.5 }} />
        </Stagger>
      </div>
      <Appear once from={{ opacity: 0, y: 24 }} duration={1} style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 280, marginTop: vh(10), padding: 16, borderRadius: 16, background: palette.surface, border: `1px solid ${alpha(palette.primary, 0.15)}`, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', textAlign: 'center' }}>
        {month ? (
          <>
            <T s={section} p="date#month" display={`${month.month} ${month.year}`} role="heading" size={12} style={{ ...caps, fontWeight: 700, color: palette.primary, marginBottom: 12 }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, fontFamily: fonts.heading, fontWeight: 700, color: palette.text }}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, i) => (
                <span key={`w${i}`} style={{ fontSize: 10, marginBottom: 4 }}>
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
    </ArtSection>
  )
}

const Rsvp = ({ section }) => {
  const { palette } = useInvite()
  return <ClassicRsvp section={section} style={{ background: palette.bg }} look={{ ink: palette.ink, onInk: palette.gold, body: 'sans', card: '#F6EBD8', field: '#FAF3E5', picked: '#ffffff' }} />
}

function Countdown({ section }) {
  const { palette, pack } = useInvite()
  const left = useCountdown(section)
  return (
    <ArtSection section={section} src={pack.art.countdown} behind={<Petals />} style={{ justifyContent: 'center' }}>
      <Stagger once line={slow} style={{ ...column, marginTop: -vh(15) }}>
        <TextLine s={section} p="title" role="heading" size={20} multiline style={{ ...caps, letterSpacing: '0.25em', color: palette.primary, lineHeight: 1.4, maxWidth: 270, marginBottom: 35 }} />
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

export const KIT = {
  Title,
  sharedTitle: true,
  sectionStyle: { background: `${TILE} #F7E8D2` },
}

export const SECTIONS = { opener: Opener, hero: Hero, photos: Photos, welcome: Welcome, schedule: Schedule, venue: Venue, calendar: Calendar, rsvp: Rsvp, countdown: Countdown }

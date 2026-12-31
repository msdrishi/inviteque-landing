// Royal Heirloom in the live editor. Every number here is the phone layout of the classic
// template (src/templates/royal-heirloom/*.jsx) on a 390px wide screen.
import { motion } from 'framer-motion'
import { QRCode } from 'react-qr-code'
import { useInvite } from '../../render/InviteContext.js'
import { EditableImage } from '../../render/editable.jsx'
import { findSection, mainDate } from '../../core/document.js'
import { alpha, formatTime, MONTHS } from '../../core/utils.js'
import { Appear, ArtSection, FallingPetals, InviteLink, Letters, Line, Loop, Stagger, T, TextLine } from '../shared/stage.jsx'
import { CurveTimeline, OpenerStars, Petal, useMonth } from '../shared/parts.jsx'
import { eventIcon } from '../shared/packDefaults.js'
import { dateParts, useCountdown, venueLink, vh } from '../shared/screen.js'
import FilmOpener from '../shared/FilmOpener.jsx'
import ClassicRsvp from '../shared/ClassicRsvp.jsx'

const column = { position: 'relative', zIndex: 10, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }
const caps = { textTransform: 'uppercase', lineHeight: 1.5 }
const slow = { y: 25, duration: 1.8 }
const EDGE = '#CBB89D'
const RULE = '#D5C6AC'
const WAVES = `url("data:image/svg+xml,%3Csvg width='100' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 20 Q25 5, 50 20 T100 20M0 40 Q25 25, 50 40 T100 40' fill='none' stroke='%238C5329' stroke-width='1.5' stroke-opacity='0.12'/%3E%3C/svg%3E")`

const Petals = () => (
  <FallingPetals count={16} shadow="drop-shadow(0 1px 3px rgba(120,60,50,0.2))">
    <Petal fill="#C49388" line="#7E473D" light="#E8C5BE" />
  </FallingPetals>
)

const LotusRule = () => {
  const { palette } = useInvite()
  const c = palette.mid
  const side = (flip) => (
    <span style={{ flex: 1, display: 'flex', alignItems: 'center', transform: flip ? 'scaleX(-1)' : undefined }}>
      <span style={{ fontSize: 7, lineHeight: 1.5, color: c, opacity: 0.9 }}>✦</span>
      <span style={{ width: 6, height: 6, margin: '0 4px', borderRadius: '50%', background: c }} />
      <span style={{ flex: 1, height: 0.8, background: `linear-gradient(to left, transparent, ${alpha(palette.soft, 0.5)}, ${c})` }} />
    </span>
  )
  return (
    <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 8, width: 240, maxWidth: '100%', margin: '8px auto' }}>
      {side(true)}
      <svg viewBox="0 0 54 36" width="32" height="22" style={{ flex: 'none' }}>
        <g fill="#D9C2A7" fillOpacity="0.45" stroke="#7A4B24" strokeWidth="0.9">
          <path d="M27 31C18 29 9 22 7 13 13 15 20 21 27 31ZM27 31C36 29 45 22 47 13 41 15 34 21 27 31Z" />
        </g>
        <path d="M27 30C20 24 13 15 14 6 20 10 25 20 27 30ZM27 30C34 24 41 15 40 6 34 10 29 20 27 30Z" fill="#E8D5C0" fillOpacity="0.6" stroke="#683C1A" />
        <path d="M27 29C23 20 22 10 27 3 32 10 31 20 27 29Z" fill="#C99863" fillOpacity="0.85" stroke="#522C10" strokeWidth="1.1" />
        <path d="M21 31Q27 34 33 31" fill="none" stroke="#522C10" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
      {side(false)}
    </div>
  )
}

/** Small capitals, title, lotus, one line in italics: the heading of every page. */
function Title({ section, gap = 12, style }) {
  const { palette } = useInvite()
  return (
    <Appear from={{ opacity: 0, y: 18 }} duration={1.1} amount={0.25} style={{ ...column, padding: '0 16px', marginBottom: gap, ...style }}>
      <T s={section} p="kicker" role="heading" size={12.5} multiline style={{ ...caps, letterSpacing: '0.34em', fontWeight: 700, color: palette.soft, marginBottom: 2 }} />
      <Letters step={45} delay={0.08} style={{ maxWidth: '100%', marginBottom: 4 }}>
        <T s={section} p="title" role="accent" size={25} anim="letters" multiline style={{ letterSpacing: '0.05em', fontWeight: 700, lineHeight: 1.25, color: palette.primary }} />
      </Letters>
      <LotusRule />
      <T s={section} p="subtitle" role="body" size={17} multiline style={{ fontStyle: 'italic', lineHeight: 1.375, color: palette.text, maxWidth: 320, marginTop: 2 }} />
    </Appear>
  )
}

function Opener(props) {
  const { pack } = useInvite()
  const rule = <span style={{ width: 24, height: 0.8, background: '#965545' }} />
  return (
    <FilmOpener {...props} film={pack.art.film} poster={pack.art.poster} background="#1A1412" maxMs={6500}>
      <OpenerStars color="#F5D78E" size={10} />
      <Loop animate={{ opacity: [0.45, 1, 0.45], scale: [0.98, 1.02, 0.98] }} transition={{ duration: 1.8 }} style={{ position: 'absolute', top: vh(20), left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textAlign: 'center' }}>
        <T s={props.section} p="buttonText" role="heading" size={15} style={{ ...caps, fontWeight: 700, letterSpacing: '0.38em', color: '#5A2821', textShadow: '0 0 16px rgba(235,190,90,0.8), 0 1px 1px rgba(255,255,255,0.9)', filter: 'drop-shadow(0 2px 8px rgba(90,40,33,0.35))' }} />
        <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: 0.9 }}>
          {rule}
          <span style={{ fontSize: 7, color: '#A85B49' }}>✦</span>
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
  const small = { ...caps, color: palette.text }
  const size = (name) => 48 * Math.min(1, 10 / Math.max(1, String(name || '').length))
  const script = { lineHeight: 1.15, color: palette.primary, textShadow: '0 1px 1px rgba(255,255,255,0.6)', filter: 'drop-shadow(0 1px 2px rgba(80,40,15,0.25))' }
  const rule = <span style={{ height: 0.8, width: '100%', background: alpha(palette.soft, 0.7) }} />
  const wing = { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }
  const name = (p, delay) => (
    <Letters when={opened} step={150} delay={delay} style={{ maxWidth: '100%', padding: '0 8px' }}>
      <T s={section} p={p} role="script" size={size(c[p])} anim="letters" style={script} />
    </Letters>
  )
  return (
    <ArtSection section={section} src={pack.art.hero} position="center top" eager behind={<Petals />} pad="24px" style={{ background: palette.bg, justifyContent: 'center' }}>
      <Stagger when={opened} gap={0.3} delay={0.1} line={{ y: 15, duration: 2.6 }} style={column}>
        <TextLine s={section} p="kicker" role="heading" size={12} multiline style={{ ...small, letterSpacing: '0.36em', fontWeight: 600, lineHeight: '17px', marginBottom: 24 }} />
        {name('name1', 0.3)}
        <TextLine s={section} p="joiner" role="script" size={28} style={{ lineHeight: 1, color: palette.mid, filter: 'drop-shadow(0 1px 2px rgba(90,45,15,0.25))', margin: '4px 0 8px' }} />
        {name('name2', 1.2)}
        <TextLine s={section} p="tagline" role="heading" size={9.5} multiline style={{ ...small, letterSpacing: '0.22em', fontWeight: 500, lineHeight: 1.55, maxWidth: 280, margin: '12px auto 8px' }} />
        {d ? (
          <Line style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', maxWidth: 280, padding: '4px 0', marginBottom: 8 }}>
            <T s={section} p="date#month" display={d.month} role="heading" size={11} style={{ ...small, letterSpacing: '0.3em', fontWeight: 700 }} />
            <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: 8, margin: '4px 0' }}>
              <div style={wing}>
                {rule}
                <T s={section} p="date#weekday" display={d.weekday} role="heading" size={9} style={{ ...small, letterSpacing: '0.2em', fontWeight: 600 }} />
                {rule}
              </div>
              <T s={section} p="date#day" display={d.day} role="number" size={34} style={{ padding: '0 8px', fontWeight: 700, lineHeight: 1, color: palette.primary }} />
              <div style={wing}>
                {rule}
                <T s={section} p="time" display={formatTime(c.time)} role="heading" size={9} style={{ ...small, letterSpacing: '0.16em', fontWeight: 600, whiteSpace: 'nowrap' }} />
                {rule}
              </div>
            </div>
            <T s={section} p="date#year" display={d.year} role="heading" size={10} style={{ ...small, letterSpacing: '0.28em', fontWeight: 600 }} />
          </Line>
        ) : null}
        <TextLine s={section} p="address" role="heading" size={8.5} multiline style={{ ...small, letterSpacing: '0.2em', lineHeight: 1.45, opacity: 0.9, maxWidth: 270, margin: '0 auto 10px' }} />
        <TextLine s={section} p="saveText" role="script" size={26} style={{ lineHeight: 1.2, color: palette.mid }} />
      </Stagger>
    </ArtSection>
  )
}

const HEART = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
const HEARTS = Array.from({ length: 16 }, (_, i) => {
  const r = (n) => ((i * 7 + n * 5) % 16) / 16
  return { size: 14 + r(1) * 20, top: `${Math.floor(i / 4) * 25 + r(2) * 15}%`, left: `${(i % 4) * 25 + r(3) * 15}%`, turn: r(4) * 360, opacity: 0.08 + r(5) * 0.05 }
})
const TEAR = `0,0 100,0 ${Array.from({ length: 51 }, (_, i) => `${100 - i * 2},${i % 2 ? 5 : 0}`).join(' ')}`
const STEPS = ['-100%', '-83%', '-83%', '-66%', '-66%', '-49%', '-49%', '-32%', '-32%', '-15%', '-15%', '0%']
const PRINT = { duration: 3.8, ease: 'linear', times: [0, 0.08, 0.18, 0.26, 0.36, 0.44, 0.54, 0.62, 0.72, 0.8, 0.9, 1] }

/** The couple's story comes out of a little printer. */
function Welcome({ section }) {
  const { palette, mode, doc } = useInvite()
  const c = section.content
  const hero = findSection(doc, 'hero')?.content || {}
  const sign = c.signoff || [hero.name1, hero.name2].filter(Boolean).join(' & ')
  const still = mode === 'edit'
  const typed = { ...caps, letterSpacing: '0.1em', fontWeight: 700 }
  const dots = '2px dotted #C2B29D'
  const row = (left, right) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, width: '100%', padding: '0 4px', color: palette.soft }}>
      <T s={section} p={left} role="type" size={12} style={{ ...typed, lineHeight: 2, textAlign: 'left' }} />
      <T s={section} p={right} role="type" size={12} style={{ ...typed, lineHeight: 2, textAlign: 'right' }} />
    </div>
  )
  const backdrop = (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {HEARTS.map((h, i) => (
        <svg key={i} viewBox="0 0 24 24" width={h.size} height={h.size} fill={palette.primary} style={{ position: 'absolute', top: h.top, left: h.left, opacity: h.opacity, transform: `rotate(${h.turn}deg)` }}>
          <path d={HEART} />
        </svg>
      ))}
    </div>
  )
  return (
    <ArtSection section={section} behind={backdrop} pad="56px 24px 80px" style={{ background: palette.paper, borderTop: '1px solid #E6D6C0' }}>
      <Title section={section} gap={32} />
      <div style={{ ...column, zIndex: 9 }}>
        <div aria-hidden="true" style={{ position: 'relative', width: '100%', maxWidth: 350, padding: '12px 12px 8px', borderRadius: 6, background: `linear-gradient(to bottom, ${palette.soft}, ${palette.mid})`, borderTop: '1px solid #A87442', boxShadow: '0 6px 12px rgba(40,20,10,0.2)' }}>
          <div style={{ height: 14, borderRadius: 2, background: '#150A03', boxShadow: 'inset 0 5px 8px rgba(0,0,0,0.95)' }} />
        </div>
        <div aria-hidden="true" style={{ position: 'absolute', top: 12, width: 310, height: 12, zIndex: 30, background: 'linear-gradient(to bottom, rgba(10,5,2,0.9), transparent)' }} />
        <motion.div initial={still ? false : 'hidden'} whileInView={still ? undefined : 'visible'} viewport={{ once: false, amount: 0.1 }} style={{ position: 'relative', zIndex: 20, width: 310, minHeight: 400, marginTop: -22, clipPath: 'polygon(-30% 0%, 130% 0%, 130% 150%, -30% 150%)' }}>
          <motion.div variants={still ? undefined : { hidden: { y: '-100%' }, visible: { y: STEPS, transition: PRINT } }} style={{ filter: 'drop-shadow(0 12px 20px rgba(40,20,10,0.22))' }}>
            <div style={{ position: 'relative', background: palette.surface, border: 'solid #D8C7B0', borderWidth: '0 1px', padding: '40px 24px 16px', textAlign: 'center' }}>
              <span aria-hidden="true" style={{ position: 'absolute', top: 24, left: 0, right: 0, fontSize: 60, lineHeight: 1.5, opacity: 0.05, color: palette.primary }}>❦</span>
              <div style={{ borderBottom: dots, paddingBottom: 12, marginBottom: 20 }}>
                <T s={section} p="paperTitle" role="type" size={15} multiline style={{ ...typed, color: palette.primary }} />
              </div>
              <T s={section} p="message" role="body" size={18} multiline style={{ fontStyle: 'italic', lineHeight: 1.6, color: palette.text, marginBottom: 24 }} />
              <div aria-hidden="true" style={{ borderTop: dots, margin: '12px 0 20px' }} />
              {row('row1', 'row1b')}
              {row('row2', 'row2b')}
              <T s={section} p="signoff#auto" display={sign} role="script" size={30} multiline style={{ textAlign: 'right', lineHeight: 1.1, color: palette.soft, margin: '36px 0 10px', paddingRight: 4 }} />
            </div>
            <svg aria-hidden="true" viewBox="0 0 100 5" preserveAspectRatio="none" width="100%" height="12" style={{ display: 'block' }}>
              <polygon fill={palette.surface} points={TEAR} />
            </svg>
          </motion.div>
        </motion.div>
      </div>
    </ArtSection>
  )
}

const SPARKS = [[{ top: '18%', left: '12%' }, 10], [{ top: '22%', right: '14%' }, 12], [{ top: '46%', left: '8%' }, 8], [{ top: '50%', right: '10%' }, 11], [{ top: '72%', left: '15%' }, 9], [{ top: '78%', right: '16%' }, 10]]
const TILTS = [
  { turn: -5, width: 195, side: 'flex-start', paddingLeft: 4, from: { opacity: 0, x: -24, scale: 0.94 } },
  { turn: 6, width: 200, side: 'flex-end', paddingRight: 4, from: { opacity: 0, x: 24, scale: 0.94 } },
  { turn: -4, width: 195, side: 'flex-start', paddingLeft: 12, from: { opacity: 0, y: 28, scale: 0.94 } },
  { turn: 4, width: 200, side: 'flex-end', paddingRight: 8, from: { opacity: 0, x: 24, scale: 0.94 } },
]
const WHISPERS = [
  ['i love you • i love you • i love you • i love you • i love you • i love you • i love you', 24, { transform: 'rotate(-6deg)', paddingLeft: 8 }],
  ['forever & always • my whole heart • eternal devotion • soulmates', 24, { transform: 'rotate(3deg)', paddingRight: 8, textAlign: 'right' }],
  ['i love you • i love you • i love you • i love you • i love you', 22, { transform: 'rotate(-3deg)', paddingLeft: 16 }],
]

function Photos({ section }) {
  const { palette, pack, mode, demo, doc, fonts } = useInvite()
  const cards = (section.content.cards || []).map((card, i) => ({ ...card, i })).filter((c) => mode === 'edit' || demo || c.src)
  if (!cards.length && mode !== 'edit') return null
  const d = dateParts(mainDate(doc).date)
  const sparks = (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {SPARKS.map(([at, size], i) => (
        <Loop key={i} animate={{ opacity: [0, 0.9, 0], scale: [0.3, 1.25, 0.3], y: [0, -18, -32] }} transition={{ duration: 3.2, delay: ((i * 3) % 7) * 0.13 }} style={{ position: 'absolute', fontSize: size, color: '#D4AF37', opacity: 0, filter: 'drop-shadow(0 0 6px rgba(212,175,55,0.75))', ...at }}>
          ✦
        </Loop>
      ))}
    </div>
  )
  return (
    <ArtSection section={section} src={pack.art.photos} position="center" behind={sparks} pad="40px 16px" style={{ borderTop: '1px solid #C3A697', justifyContent: 'space-between' }}>
      <Title section={section} />
      <div style={{ position: 'relative', zIndex: 10, width: '100%', margin: 'auto 0', padding: '8px 12px' }}>
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '8px 4px' }}>
          {WHISPERS.map(([text, size, at]) => (
            <div key={text} style={{ fontFamily: fonts.hand || fonts.script, fontSize: size, lineHeight: 1.35, letterSpacing: '0.025em', color: palette.primary, ...at }}>
              {text}
            </div>
          ))}
        </div>
        {cards.map((card, n) => {
          const { turn, width, side, from, ...inset } = TILTS[n % 4]
          return (
            <div key={card.i} style={{ position: 'relative', zIndex: n + 1, display: 'flex', justifyContent: side, marginTop: n ? -40 : 0, ...inset }}>
              <Appear from={from} duration={1.4} delay={Math.min(n, 2) * 0.22}>
                <div style={{ width, transform: `rotate(${turn}deg)`, padding: '10px 10px 16px', borderRadius: 4, background: '#FAF6EE', border: '1px solid #E2D5C3', boxShadow: '0 16px 38px rgba(0,0,0,0.22)' }}>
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
                    <T s={section} p={`cards.${card.i}.caption`} role="body" size={14} multiline style={{ fontStyle: 'italic', fontWeight: 600, lineHeight: 1, color: palette.mid }} />
                    <T s={section} p={`cards.${card.i}.note`} role="heading" size={8} multiline style={{ letterSpacing: '0.1em', lineHeight: 1.5, color: palette.soft, marginTop: 2 }} />
                  </div>
                </div>
              </Appear>
            </div>
          )
        })}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, padding: '0 8px' }}>
          <T s={section} p="ending" role="hand" size={20} style={{ lineHeight: 1.5, color: palette.mid }} />
          <T s={section} p="cards#date" display={d ? `${d.day}.${d.mon}.${d.year}` : ''} role="heading" size={9} style={{ ...caps, letterSpacing: '0.24em', fontWeight: 700, color: palette.soft }} />
        </div>
      </div>
    </ArtSection>
  )
}

function Schedule({ section }) {
  const { palette, mode, doc } = useInvite()
  const events = section.content.events || []
  if (!events.length && mode !== 'edit') return null
  const stops = [[0, palette.band, 0.3], [0.2, palette.mid, 0.85], [0.5, palette.band, 0.95], [0.8, palette.mid, 0.85], [1, palette.band, 0.3]]
  return (
    <ArtSection section={section} pad="56px 16px 64px" style={{ background: palette.paper, borderTop: '1px solid #E8D9C5', justifyContent: 'space-between' }}>
      <Title section={section} />
      <CurveTimeline id={section.id} events={events} row={150} stops={stops} dot={(y) => <circle key={y} cx="200" cy={y} r="3.5" fill={palette.mid} opacity="0.85" />} style={{ padding: '16px 0' }}>
        {(ev, i, left) => {
          const at = `events.${i}`
          const d = dateParts(ev.date || mainDate(doc).date) // without a date of its own: the wedding day
          return (
            <Appear from={{ opacity: 0, y: 18 }} duration={0.85} delay={Math.min(i, 4) * 0.08} style={{ width: 142, padding: left ? '0 0 0 4px' : '0 4px 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <Loop animate={{ y: [0, -4, 0], rotate: left ? [-2, 2, -2] : [2, -2, 2] }} transition={{ duration: 3.2 + (i % 3) * 0.4, delay: i * 0.3 }} style={{ width: 48, height: 48, marginBottom: 4, padding: 8, borderRadius: '50%', background: 'rgba(250,245,235,0.95)', border: `1px solid ${EDGE}`, boxShadow: '0 4px 12px rgba(70,35,15,0.15)' }}>
                <img src={eventIcon(ev, i)} alt="" style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain' }} />
              </Loop>
              <T s={section} p={`${at}.time`} display={formatTime(ev.time)} role="heading" size={15} style={{ letterSpacing: '0.06em', fontWeight: 700, lineHeight: 1, color: palette.primary, marginBottom: 4 }} />
              <T s={section} p={`${at}.name`} role="heading" size={11.5} multiline style={{ textTransform: 'uppercase', letterSpacing: '0.14em', fontWeight: 600, lineHeight: 1.375, color: palette.mid, marginBottom: 2 }} />
              <T s={section} p={`${at}.date`} display={d ? `${d.mon} ${d.day}, ${d.year}` : ''} role="heading" size={10} style={{ ...caps, letterSpacing: '0.12em', fontWeight: 600, color: palette.soft, opacity: 0.9 }} />
              <T s={section} p={`${at}.venue`} role="body" size={12} multiline style={{ fontWeight: 600, lineHeight: 1.3, color: palette.primary, marginTop: 4 }} />
              <T s={section} p={`${at}.note`} role="body" size={12} multiline style={{ fontStyle: 'italic', lineHeight: 1.25, color: palette.primary, opacity: 0.8, padding: '0 8px', marginTop: 6 }} />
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
    <ArtSection section={section} src={pack.art.venue} behind={<Petals />} pad="52px 24px 172px" style={{ background: '#F4EDE2', borderTop: `1px solid ${RULE}` }}>
      <Title section={section} />
      <Stagger gap={0.3} line={slow} style={{ ...column, maxWidth: 340, margin: '8px auto 0' }}>
        <TextLine s={section} p="label" role="heading" size={13} multiline style={{ ...caps, letterSpacing: '0.26em', fontWeight: 700, color: palette.soft }} />
        <TextLine s={section} p="name" role="accent" size={24} multiline style={{ fontWeight: 700, lineHeight: 1.5, color: palette.primary, margin: '4px 0 6px' }} />
        <Line style={{ width: 96, margin: '4px 0' }}>
          <div aria-hidden="true" style={{ height: 0.8, background: alpha(palette.soft, 0.5) }} />
        </Line>
        <TextLine s={section} p="address" role="heading" size={13} multiline style={{ ...caps, letterSpacing: '0.05em', fontWeight: 500, lineHeight: 1.625, color: palette.mid, maxWidth: 280, margin: '4px auto 0' }} />
        {link ? (
          <>
            <Line style={{ marginTop: 10 }}>
              <div style={{ padding: 6, borderRadius: 10, background: 'rgba(255,255,255,0.95)', border: `1px solid ${alpha(EDGE, 0.7)}`, boxShadow: '0 6px 20px rgba(70,35,15,0.15)' }}>
                <QRCode value={link} size={70} fgColor={palette.primary} bgColor={palette.bg} style={{ display: 'block', opacity: 0.9 }} />
              </div>
            </Line>
            <TextLine s={section} p="scanText" role="heading" size={10} multiline style={{ ...caps, letterSpacing: '0.3em', fontWeight: 700, color: palette.soft, marginTop: 3 }} />
            <Line style={{ marginTop: 13 }}>
              <InviteLink href={link} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 32px', borderRadius: 99, background: `linear-gradient(to right, ${palette.band}, ${palette.deep})`, color: '#FDEBD0', boxShadow: '0 8px 15px rgba(90,50,20,0.2)' }}>
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 11 22 2 13 21 11 13Z" />
                </svg>
                <T s={section} p="buttonText" as="span" role="heading" size={12} style={{ ...caps, letterSpacing: '0.25em', fontWeight: 700 }} />
              </InviteLink>
            </Line>
          </>
        ) : null}
      </Stagger>
    </ArtSection>
  )
}

/** The month as rows of seven, with the last and first days of the months around it. */
function monthGrid({ month, year, cells }) {
  const blanks = cells.findIndex(Boolean)
  const before = new Date(Number(year), MONTHS.indexOf(month), 0).getDate()
  const days = cells.map((day, i) => (day ? { day, on: true } : { day: before - blanks + 1 + i }))
  const total = days.length > 35 ? 42 : 35
  return [...days, ...Array.from({ length: total - days.length }, (_, i) => ({ day: i + 1 }))]
}

function Calendar({ section }) {
  const { palette, pack, fonts } = useInvite()
  const month = useMonth(section)
  const weekday = month ? dateParts(`${month.year}-${String(MONTHS.indexOf(month.month) + 1).padStart(2, '0')}-${String(month.target).padStart(2, '0')}`).weekday : ''
  const plane = (
    <div aria-hidden="true" style={{ position: 'absolute', inset: '0 0 20%', overflow: 'hidden', pointerEvents: 'none', zIndex: 40 }}>
      <Loop animate={{ x: [-240, 390], y: [vh(60), vh(10)] }} transition={{ duration: 20, ease: 'linear' }} style={{ position: 'absolute', top: 0, left: 0, width: 240, x: -240, filter: 'drop-shadow(0 4px 10px rgba(70,35,15,0.3))' }}>
        <img src={pack.art.plane} alt="" style={{ display: 'block', width: '100%', transform: 'rotate(-12deg)' }} />
      </Loop>
    </div>
  )
  return (
    <ArtSection section={section} pad="56px 20px 48px" style={{ background: `${WAVES} ${palette.paper}`, borderTop: '1px solid #E8D9C5', justifyContent: 'center' }}>
      {plane}
      <Title section={section} gap={44} />
      <Appear from={{ opacity: 0, y: 24 }} duration={1} style={{ ...column, margin: 'auto 0', padding: 24, borderRadius: 22, background: alpha(palette.surface, 0.95), border: `1px solid ${EDGE}`, boxShadow: '0 20px 50px rgba(90,50,20,0.12)' }}>
        {month ? (
          <>
            <T s={section} p="date#line" display={`${weekday}, ${month.month} ${month.target}, ${month.year}`} role="heading" size={11} style={{ ...caps, letterSpacing: '0.28em', fontWeight: 700, color: palette.soft }} />
            <T s={section} p="address" role="heading" size={9.5} multiline style={{ ...caps, letterSpacing: '0.1em', color: palette.text, marginTop: 2 }} />
            <div style={{ width: '100%', height: 0.8, background: RULE, margin: '16px 0' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, width: '100%', fontFamily: fonts.heading, fontSize: 12, fontWeight: 700, letterSpacing: '0.05em', lineHeight: 1.5, color: palette.mid, marginBottom: 8 }}>
              {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((w) => (
                <span key={w}>{w}</span>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, width: '100%', fontFamily: fonts.number || fonts.heading, fontSize: 16, lineHeight: 1 }}>
              {monthGrid(month).map(({ day, on }, i) => (
                <span key={i} style={{ height: 36, display: 'grid', placeItems: 'center', fontWeight: on ? 600 : 400, color: on ? palette.primary : alpha('#C5B49D', 0.6) }}>
                  {on && day === month.target ? (
                    <Loop as="span" animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 2.2 }} style={{ position: 'relative', width: 32, height: 32, display: 'grid', placeItems: 'center', borderRadius: '50%', fontSize: 17, fontWeight: 700, background: palette.band, color: palette.light, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                      {day}
                      <span aria-hidden="true" style={{ position: 'absolute', top: -6, right: -4, fontSize: 13, color: '#A64B2A' }}>♥</span>
                    </Loop>
                  ) : (
                    day
                  )}
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', borderTop: `1px solid ${RULE}`, marginTop: 16, paddingTop: 12 }}>
              <T s={section} p="date#month" display={month.month} role="heading" size={12} style={{ ...caps, letterSpacing: '0.24em', fontWeight: 700, color: palette.soft }} />
              <span aria-hidden="true" style={{ fontSize: 12, color: palette.accent }}>✦</span>
              <T s={section} p="date#year" display={month.year} role="heading" size={12} style={{ ...caps, letterSpacing: '0.24em', fontWeight: 700, color: palette.soft }} />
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
  return <ClassicRsvp section={section} style={{ background: palette.bg }} look={{ body: 'sans', card: palette.paper, field: '#FAF3E5', picked: '#ffffff', label: palette.soft }} />
}

const UNITS = [['days', 'DAYS'], ['hours', 'HOURS'], ['minutes', 'MINUTES'], ['seconds', 'SECONDS']]

function Countdown({ section }) {
  const { palette, pack } = useInvite()
  const left = useCountdown(section)
  return (
    <ArtSection section={section} src={pack.art.countdown} artStyle={{ opacity: 0.9 }} behind={<Petals />} pad="32px 24px 64px" style={{ background: palette.bg, borderTop: `1px solid ${RULE}` }}>
      <Title section={section} />
      <Appear from={{ opacity: 0, y: 18 }} duration={1.2} amount={0.25} style={{ ...column, flexDirection: 'row', justifyContent: 'center', gap: 12, margin: '8px 0 16px' }}>
        {left.done ? (
          <T s={section} p="doneMessage" role="body" size={26} multiline style={{ fontStyle: 'italic', lineHeight: 1.3, color: palette.primary }} />
        ) : (
          UNITS.map(([unit, label]) => (
            <div key={unit}>
              <T s={section} p={`date#${unit}`} display={left[unit]} role="body" size={38} style={{ fontStyle: 'italic', fontWeight: 300, letterSpacing: '-0.025em', lineHeight: 1, color: palette.primary, textShadow: '0 1px 2px rgba(255,255,255,0.7)' }} />
              <T s={section} p={`date#${unit}Label`} display={label} role="heading" size={9.5} style={{ ...caps, letterSpacing: '0.2em', fontWeight: 700, color: palette.mid, marginTop: 4 }} />
            </div>
          ))
        )}
      </Appear>
    </ArtSection>
  )
}

export const KIT = { Title, sharedTitle: true, sectionStyle: { background: '#F6EBD8' } }

export const SECTIONS = { opener: Opener, hero: Hero, welcome: Welcome, photos: Photos, schedule: Schedule, venue: Venue, calendar: Calendar, rsvp: Rsvp, countdown: Countdown }

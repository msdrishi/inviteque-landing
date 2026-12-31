// Midnight Waltz in the live editor. Every number here is the phone layout of the classic
// template (src/pages/TemplateMidnightWaltz.jsx) on a 390px wide screen.
import { QRCode } from 'react-qr-code'
import { useInvite } from '../../render/InviteContext.js'
import { alpha } from '../../core/utils.js'
import { ArtSection, FallingPetals, InviteLink, Line, Loop, ScrollHint, Stagger, T, TextLine } from '../shared/stage.jsx'
import { OpenerStars, Pin } from '../shared/parts.jsx'
import { dateParts, timeLine, venueLink, vh } from '../shared/screen.js'
import { column, Leaf, LineSchedule, PhotoStack, PlainCountdown } from '../shared/garden.jsx'
import FilmOpener from '../shared/FilmOpener.jsx'
import ClassicRsvp from '../shared/ClassicRsvp.jsx'

const slow = { y: 10, duration: 2.2 }

const Lotus = ({ color, wide = false, style }) => {
  const rule = <span style={{ width: wide ? 30 : 26, height: 0.75, background: color, opacity: 0.55 }} />
  return (
    <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: wide ? 8 : 7, ...style }}>
      {rule}
      <svg viewBox="0 0 32 18" width={wide ? 40 : 32} height={wide ? 20 : 18} fill={color} style={{ display: 'block' }}>
        <path d="M16 16S8 9 5 4C8 6 12 8 16 8S24 6 27 4C24 9 16 16 16 16Z" opacity="0.65" />
        <path d="M16 16S11 10 10 6C12.5 8 14.5 9 16 9S19.5 8 22 6C21 10 16 16 16 16Z" opacity="0.4" />
        <circle cx="16" cy="6" r="1.8" opacity="0.55" />
      </svg>
      {rule}
    </div>
  )
}

/** Handwritten line, lotus, capitals: the heading of every page. */
function Heading({ section, top = 'kicker', main = 'title', size = 22, gap = 12, style }) {
  const { palette } = useInvite()
  return (
    <>
      <TextLine s={section} p={top} role="script" size={20} multiline style={{ lineHeight: 1, color: palette.primary, marginBottom: 6 }} />
      <Line style={{ margin: `4px 0 ${gap}px` }}>
        <Lotus color={palette.accent} />
      </Line>
      <TextLine s={section} p={main} role="heading" size={size} multiline style={{ textTransform: 'uppercase', letterSpacing: '0.08em', lineHeight: 1.1, color: palette.soft, ...style }} />
    </>
  )
}

function Opener(props) {
  const { pack, palette } = useInvite()
  const ink = '#4A3E20'
  const rule = <span style={{ width: 24, height: 0.8, background: ink }} />
  return (
    <FilmOpener {...props} film={pack.art.film} poster={pack.art.poster} background="#1A0A12" videoStyle={{ transform: 'scale(1.04)' }}>
      <OpenerStars color={palette.accent} size={10} />
      <Loop animate={{ opacity: [0.45, 1, 0.45], scale: [0.98, 1.02, 0.98] }} transition={{ duration: 1.8 }} style={{ position: 'absolute', top: vh(20), left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textAlign: 'center' }}>
        <T s={props.section} p="buttonText" role="small" size={15} style={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.38em', lineHeight: 1.5, color: ink, textShadow: '0 0 16px rgba(176,144,96,0.6), 0 1px 1px rgba(255,255,255,0.9)', filter: 'drop-shadow(0 2px 8px rgba(176,144,96,0.25))' }} />
        <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: 0.9 }}>
          {rule}
          <span style={{ fontSize: 7, color: ink }}>✦</span>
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
  const ink = palette.primary
  const size = (name) => 40 * Math.min(1, 10 / Math.max(1, String(name || '').length))
  const name = { textTransform: 'uppercase', letterSpacing: '0.06em', lineHeight: 1, color: ink, padding: '0 20px' }
  const bar = <span aria-hidden="true" style={{ fontFamily: 'serif', fontSize: 17.6, color: palette.soft, opacity: 0.6 }}>|</span>
  const address = { textTransform: 'uppercase', letterSpacing: '0.14em', fontWeight: 600, lineHeight: 1.45, color: ink, opacity: 0.95, maxWidth: 308, margin: '0 auto' }
  return (
    <ArtSection
      section={section}
      src={pack.art.hero}
      position="center top"
      eager
      artStyle={{ transform: 'scale(1.12)' }}
      behind={<FallingPetals src={pack.art.petal} count={22} shadow="drop-shadow(0 2px 4px rgba(120,40,40,0.12))" />}
      pad={`${vh(38)}px 24px 20px`}
      style={{ background: palette.surface }}
    >
      <Stagger when={opened} line={slow} style={{ ...column, zIndex: 20 }}>
        <Line style={{ marginBottom: 5 }}>
          <svg viewBox="0 0 32 36" width="22" height="24.6" fill="none" stroke={palette.accent} strokeWidth="1.1" strokeLinecap="round" aria-hidden="true" style={{ display: 'block' }}>
            <path d="M16 28V34" opacity="0.7" />
            <path d="M16 2C10 8 8 14 8 18 8 23 11.5 26 16 26S24 23 24 18C24 14 22 8 16 2Z" fill={alpha(palette.accent, 0.1)} opacity="0.8" />
            <path d="M11 18Q16 10 21 18" strokeWidth="0.9" opacity="0.55" />
            <g fill={palette.accent} stroke="none" opacity="0.7">
              <circle cx="16" cy="2" r="1.8" />
              <circle cx="16" cy="34" r="1.6" />
            </g>
          </svg>
        </Line>
        <TextLine s={section} p="kicker" role="script" size={15} multiline style={{ lineHeight: 1, color: ink, opacity: 0.9, marginBottom: 5 }} />
        <TextLine s={section} p="name1" role="heading" size={size(c.name1)} style={name} />
        <TextLine s={section} p="joiner" role="script" size={20.8} style={{ textTransform: 'lowercase', lineHeight: 1, color: ink, margin: '-2px 0' }} />
        <TextLine s={section} p="name2" role="heading" size={size(c.name2)} style={name} />
        <TextLine s={section} p="tagline" role="body" size={10} multiline style={{ textTransform: 'uppercase', letterSpacing: '0.3em', lineHeight: 1.5, color: palette.soft, opacity: 0.85, margin: '6px 0 5px' }} />
        <Line style={{ marginBottom: 6 }}>
          <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 7, width: 100 }}>
            <span style={{ flex: 1, height: 0.75, background: palette.soft, opacity: 0.6 }} />
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: palette.soft, opacity: 0.75 }} />
            <span style={{ flex: 1, height: 0.75, background: palette.soft, opacity: 0.6 }} />
          </div>
        </Line>
        {d ? (
          <>
            <Line style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, lineHeight: 1, marginBottom: 8 }}>
              <T s={section} p="date#month" display={d.mon} role="heading" size={18.4} style={{ textTransform: 'uppercase', letterSpacing: '0.06em', lineHeight: 1, color: ink }} />
              {bar}
              <T s={section} p="date#day" display={d.day} role="heading" size={32} style={{ letterSpacing: '0.04em', lineHeight: 1, color: ink }} />
              {bar}
              <T s={section} p="date#year" display={d.year} role="heading" size={18.4} style={{ letterSpacing: '0.04em', lineHeight: 1, color: ink }} />
            </Line>
            <TextLine s={section} p="date#weekday" display={d.weekday} role="heading" size={14} style={{ textTransform: 'uppercase', letterSpacing: '0.14em', lineHeight: 1.5, color: ink, margin: '3px 0 1px' }} />
          </>
        ) : null}
        <TextLine s={section} p="time" display={timeLine(c)} role="heading" size={13} style={{ letterSpacing: '0.1em', lineHeight: 1.5, color: ink, margin: '1px 0 8px' }} />
        {c.place || c.address ? (
          <Line style={{ marginBottom: 5, opacity: 0.8 }}>
            <Pin size={14} color={palette.soft} />
          </Line>
        ) : null}
        <TextLine s={section} p="place" role="body" size={12} multiline style={address} />
        <TextLine s={section} p="address" role="body" size={12} multiline style={address} />
      </Stagger>
      <ScrollHint s={section} color={ink} role="body" size={8} bottom={22} style={{ letterSpacing: '0.28em', fontWeight: 600, opacity: 0.55 }} />
    </ArtSection>
  )
}

const Photos = ({ section }) => {
  const { palette } = useInvite()
  return (
    <PhotoStack
      section={section}
      look={{
        tilts: [-5, 4, -3],
        width: 312,
        paper: palette.surface,
        radius: 6,
        photo: 196,
        text: 'accent',
        line: '#B58A3C',
        ink: palette.deep,
        frames: [[8, 'rgba(181,138,60,0.45)']],
        shadow: 'rgba(70,50,25,0.15)',
        spring: { stiffness: 90, damping: 24, mass: 0.25 },
        veil: 0,
        leaf: 0,
        speed: 0.85,
      }}
    >
      <Stagger line={slow} style={column}>
        <Heading section={section} gap={8} />
      </Stagger>
    </PhotoStack>
  )
}

function Welcome({ section }) {
  const { palette, pack } = useInvite()
  const title = { textTransform: 'uppercase', letterSpacing: '0.04em', lineHeight: 1.1, color: palette.soft }
  return (
    <ArtSection section={section} src={pack.art.welcome} position="center" pad={`${vh(15)}px 23px ${vh(10)}px`} style={{ justifyContent: 'center' }}>
      <Stagger line={slow} style={{ position: 'relative', zIndex: 10, width: 281, alignSelf: 'flex-start', textAlign: 'left' }}>
        <TextLine s={section} p="kicker" role="script" size={20} multiline style={{ textAlign: 'left', lineHeight: 1, color: palette.primary, marginBottom: 6 }} />
        <TextLine s={section} p="title" role="heading" size={20} multiline style={{ ...title, textAlign: 'left', marginBottom: 2 }} />
        <TextLine s={section} p="title2" role="heading" size={20} multiline style={{ ...title, textAlign: 'left', marginBottom: 10 }} />
        <Line style={{ width: 44, height: 0.75, marginBottom: 12 }}>
          <div aria-hidden="true" style={{ height: 0.75, background: palette.accent, opacity: 0.55 }} />
        </Line>
        <TextLine s={section} p="message" role="body" size={14.8} multiline style={{ textAlign: 'left', fontWeight: 600, lineHeight: 1.45, color: palette.primary, opacity: 0.9 }} />
        <Line style={{ marginTop: 14 }}>
          <Lotus color="#B58A3C" wide style={{ justifyContent: 'flex-start' }} />
        </Line>
      </Stagger>
    </ArtSection>
  )
}

function Venue({ section }) {
  const { palette, pack } = useInvite()
  const ink = palette.primary
  const gold = palette.accent
  const link = venueLink(section.content)
  const body = { fontWeight: 600, lineHeight: 1.45, color: ink }
  return (
    <ArtSection section={section} src={pack.art.venue} position="center" pad={`${vh(12)}px 24px ${vh(8)}px`} style={{ background: palette.surface }}>
      <Stagger line={slow} style={column}>
        <Heading section={section} top="title" main="name" size={22} gap={14} style={{ letterSpacing: '0.04em', lineHeight: 1.15 }} />
        <TextLine s={section} p="address" role="body" size={14.8} multiline style={{ ...body, opacity: 0.9, margin: '10px 0 20px' }} />
        {link ? (
          <>
            <Line style={{ marginBottom: 8 }}>
              <div style={{ padding: 6, borderRadius: 4, background: palette.surface, border: `0.75px solid ${alpha(gold, 0.35)}`, boxShadow: '0 2px 12px rgba(63,73,48,0.07)' }}>
                <QRCode value={link} size={77} fgColor={palette.deep} bgColor={palette.surface} style={{ display: 'block' }} />
              </div>
            </Line>
            <TextLine s={section} p="scanText" role="body" size={10} multiline style={{ textTransform: 'uppercase', letterSpacing: '0.2em', fontWeight: 600, lineHeight: 1.5, color: gold, opacity: 0.85, marginBottom: 22 }} />
            <Line>
              <InviteLink href={link} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 20px', borderRadius: 4, border: `1px solid ${gold}`, background: alpha(palette.surface, 0.85), boxShadow: `0 4px 15px ${alpha(gold, 0.12)}` }}>
                <Pin size={14} color={ink} />
                <T s={section} p="buttonText" as="span" role="body" size={11} style={{ textTransform: 'uppercase', letterSpacing: '0.22em', fontWeight: 600, lineHeight: 1.5, color: ink }} />
              </InviteLink>
            </Line>
          </>
        ) : null}
      </Stagger>
    </ArtSection>
  )
}

const Schedule = ({ section }) => {
  const { palette, pack } = useInvite()
  return (
    <LineSchedule section={section} src={pack.art.photos} veil="transparent" text="sans" ink={palette.gold} badgeBg={palette.deep} badgeInk="#ffffff" paper={palette.surface} dot={palette.gold}>
      <Heading section={section} />
    </LineSchedule>
  )
}

const Rsvp = ({ section }) => {
  const { palette } = useInvite()
  return <ClassicRsvp section={section} style={{ background: palette.surface }} look={{ head: 'small', body: 'sans', line: '#A39A86' }} />
}

const Countdown = ({ section }) => {
  const { palette } = useInvite()
  return <PlainCountdown section={section} top={vh(92 * 0.55)} fall={Leaf} ink={palette.deep} soft={palette.moss} plain line="#7B0F1A" />
}

function Title({ section }) {
  const { palette } = useInvite()
  return (
    <Stagger line={slow} style={{ ...column, marginBottom: 24 }}>
      <TextLine s={section} p="title" role="heading" size={22} multiline style={{ textTransform: 'uppercase', letterSpacing: '0.08em', lineHeight: 1.2, color: palette.soft }} />
      <Line style={{ margin: '6px 0 8px' }}>
        <Lotus color={palette.accent} />
      </Line>
      <TextLine s={section} p="subtitle" role="body" size={15} multiline style={{ fontWeight: 600, lineHeight: 1.45, color: palette.primary, maxWidth: 300, margin: '0 auto' }} />
    </Stagger>
  )
}

export const KIT = { Title, sharedTitle: true, sectionStyle: { background: "url('/assets/templates/midnight-waltz/photo-bg-mobile.webp') center / cover" } }

export const SECTIONS = { opener: Opener, hero: Hero, photos: Photos, welcome: Welcome, venue: Venue, schedule: Schedule, rsvp: Rsvp, countdown: Countdown }

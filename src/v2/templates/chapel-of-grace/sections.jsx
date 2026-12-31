// Section designs of the Chapel of Grace skin. Same content fields and editing as
// every other template; only the look and the entrances differ.
import { QRCode } from 'react-qr-code'
import { useInvite } from '../../render/InviteContext.js'
import { EditableImage, EditableText } from '../../render/editable.jsx'
import { googleCalendarLink, useNow } from '../../render/sections/Dates.jsx'
import { Rsvp as BaseRsvp } from '../../render/sections/RsvpFooter.jsx'
import { mainDate } from '../../core/document.js'
import { alpha, formatDateLong, formatTime, parseDate, parseDateTime, MONTHS, WEEKDAYS, safeUrl } from '../../core/utils.js'
import GateOpener from './Opener.jsx'
import { EventDrawing, RingsFlourish } from './drawings.jsx'
import { Art, ArtSection, Dash, Enter, Petals, Title } from './parts.jsx'
import { caps, paper, pill, print } from './style.js'

const HEART = 'M16 29C6 21 1 15 1 9c0-5 4-8 8-8 3 0 5.500 2 7 4.500C17.500 3 20 1 23 1c4 0 8 3 8 8 0 6-5 12-15 20z'

const nameSize = (...names) => {
  const longest = Math.max(...names.map((n) => (n || '').length))
  return longest > 12 ? 34 : longest > 9 ? 42 : 56
}

function Hero({ section }) {
  const { palette, opened, doc } = useInvite()
  const c = section.content
  const id = section.id
  const size = nameSize(c.name1, c.name2)
  const when = [formatDateLong(c.date), c.time ? `at ${formatTime(c.time)}` : ''].filter(Boolean).join(', ')
  // Text fitting shrinks a long name to this width, so it stays between the painted lilies.
  const name = { color: palette.primary, lineHeight: 1.05, '--step': '90ms', ...(doc.fit ? { maxWidth: 226, margin: '0 auto' } : null) }
  const line = { ...caps, color: palette.text, lineHeight: 1.6 }
  return (
    <ArtSection section={section} pad="88px 52px 200px">
      <Enter effect="ink" when={opened} delay={0.1}>
        <EditableText sectionId={id} path="kicker" role="body" size={12.5} anim="words" style={{ ...line, maxWidth: 210, margin: '0 auto 16px' }} />
      </Enter>
      <Enter effect="ink" when={opened} delay={0.6}>
        <EditableText sectionId={id} path="name1" role="script" size={size} anim="letters" style={name} />
      </Enter>
      <Enter effect="bloom" when={opened} delay={1.1} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, margin: '2px 0' }}>
        <Dash color={palette.primary} />
        <EditableText sectionId={id} path="joiner" role="script" size={32} style={{ color: palette.primary, lineHeight: 1.1 }} />
        <Dash color={palette.primary} flip />
      </Enter>
      <Enter effect="ink" when={opened} delay={1.3}>
        <EditableText sectionId={id} path="name2" role="script" size={size} anim="letters" style={name} />
      </Enter>
      <Enter effect="up" when={opened} delay={1.9} style={{ marginTop: 16 }}>
        <EditableText sectionId={id} path="date" display={when} role="body" size={13} style={{ ...line, maxWidth: 220, margin: '0 auto' }} />
        <EditableText sectionId={id} path="city" role="body" size={13} style={line} />
      </Enter>
      <Enter effect="bloom" when={opened} delay={2.3} style={{ margin: '12px 0 10px' }}>
        <RingsFlourish />
      </Enter>
      <Enter effect="ink" when={opened} delay={2.7}>
        <EditableText sectionId={id} path="tagline" role="body" size={12.5} anim="words" multiline style={{ ...line, maxWidth: 230, margin: '0 auto' }} />
      </Enter>
      {opened ? <Petals /> : null}
    </ArtSection>
  )
}

function Empty({ label }) {
  const { palette } = useInvite()
  return (
    <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', alignContent: 'center', gap: 8, background: 'linear-gradient(160deg, #dbe9fa, #fbe6ea)' }}>
      <svg width="38" height="34" viewBox="0 0 38 34" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 9h8l3-5h10l3 5h8v22H3z" />
        <circle cx="19" cy="19" r="6.5" />
      </svg>
      {label ? <span style={{ ...caps, fontFamily: 'var(--v2-body)', fontSize: 10, color: palette.primary }}>{label}</span> : null}
    </div>
  )
}

/** A thread down the middle with a heart per moment: year on one side, words on the other. */
function Story({ section }) {
  const { palette, mode } = useInvite()
  const id = section.id
  const items = section.content.items || []
  return (
    <ArtSection section={section} pad="112px 24px 330px">
      <Title section={section} gap={30} />
      <div style={{ position: 'relative' }}>
        <div aria-hidden="true" style={{ position: 'absolute', left: '50%', top: 4, bottom: 4, borderLeft: `1.5px dashed ${alpha(palette.accent, 0.7)}` }} />
        {items.map((item, i) => {
          if (mode !== 'edit' && !item.heading && !item.text && !item.year) return null
          const right = i % 2 === 1
          const half = (textRight) => ({ flex: '1 1 0', minWidth: 0, textAlign: textRight ? 'right' : 'left' })
          return (
            <div key={i} style={{ display: 'flex', flexDirection: right ? 'row' : 'row-reverse', alignItems: 'center', marginBottom: i === items.length - 1 ? 0 : 34 }}>
              <Enter effect={right ? 'left' : 'right'} style={half(right)}>
                <EditableText sectionId={id} path={`items.${i}.year`} role="script" size={34} style={{ color: palette.rose, lineHeight: 1.1 }} />
              </Enter>
              <Enter effect="bloom" delay={0.15} style={{ flex: '0 0 40px', position: 'relative' }}>
                <div style={{ width: 28, height: 28, margin: '0 auto', display: 'grid', placeItems: 'center', borderRadius: 99, background: palette.bg, boxShadow: `0 0 0 1.5px ${palette.accent}` }}>
                  <svg width="13" height="12" viewBox="0 0 32 30" aria-hidden="true">
                    <path d={HEART} fill={palette.rose} />
                  </svg>
                </div>
              </Enter>
              <Enter effect="ink" delay={0.25} style={half(!right)}>
                <EditableText sectionId={id} path={`items.${i}.heading`} role="script" size={21} anim="letters" style={{ color: palette.primary, lineHeight: 1.2, marginBottom: 6, '--step': '28ms' }} />
                <EditableText sectionId={id} path={`items.${i}.text`} role="body" size={15} anim="words" multiline style={{ color: palette.text, lineHeight: 1.5, fontWeight: 500, '--step': '35ms' }} />
              </Enter>
            </div>
          )
        })}
      </div>
    </ArtSection>
  )
}

/** Photos dealt onto the table like printed cards. */
function Photos({ section }) {
  const { palette, mode, demo } = useInvite()
  const showEmpty = mode === 'edit' || demo
  const cards = (section.content.cards || []).map((card, i) => ({ ...card, i })).filter((c) => showEmpty || c.src)
  if (!showEmpty && !cards.length) return null
  const tape = { position: 'absolute', zIndex: 2, top: -11, left: '50%', width: 74, height: 22, marginLeft: -37, transform: 'rotate(-2deg)', background: 'repeating-linear-gradient(90deg, rgba(95,135,188,.75) 0 7px, rgba(255,255,255,.85) 7px 14px)', boxShadow: '0 1px 3px rgba(0,0,0,.1)' }
  return (
    <ArtSection section={section} pad="132px 0 104px">
      <div style={{ padding: '0 24px' }}>
        <Title section={section} gap={12} />
      </div>
      <div className="v2-hscroll" style={{ display: 'flex', gap: 20, overflowX: 'auto', scrollSnapType: 'x mandatory', padding: '16px 75px 34px' }}>
        {cards.map((card, n) => (
          <Enter key={card.i} effect="deal" delay={n === 0 ? 0.1 : 0.25} style={{ flex: '0 0 240px', scrollSnapAlign: 'center' }}>
            <div style={{ position: 'relative', background: '#fffefb', padding: '11px 11px 0', borderRadius: 3, boxShadow: `0 16px 34px ${alpha(palette.deep, 0.24)}`, transform: `rotate(${n % 2 ? 1.8 : -1.8}deg)` }}>
              <span aria-hidden="true" style={tape} />
              <div style={{ width: '100%', aspectRatio: '4 / 5', overflow: 'hidden' }}>
                <EditableImage sectionId={section.id} path={`cards.${card.i}.src`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} placeholder={<Empty label="Your photo" />} />
              </div>
              <EditableText sectionId={section.id} path={`cards.${card.i}.caption`} role="script" size={20} style={{ color: palette.primary, padding: '11px 4px 15px', minHeight: 30 }} />
            </div>
          </Enter>
        ))}
      </div>
    </ArtSection>
  )
}

function Welcome({ section }) {
  const { palette } = useInvite()
  return (
    <ArtSection section={section} pad="140px 42px 150px">
      <Title section={section} subtitle={false} size={46} />
      <Enter effect="ink" delay={0.4}>
        <EditableText sectionId={section.id} path="message" role="body" size={14} anim="words" multiline maxLength={600} style={{ ...caps, letterSpacing: '0.1em', color: palette.text, lineHeight: 1.9, '--step': '60ms' }} />
      </Enter>
      <Enter effect="bloom" delay={0.3} style={{ marginTop: 26 }}>
        <svg width="22" height="20" viewBox="0 0 32 30" aria-hidden="true" style={{ display: 'block', margin: '0 auto' }}>
          <path d={HEART} fill={palette.primary} />
        </svg>
        <EditableText sectionId={section.id} path="signoff" role="script" size={26} anim="letters" style={{ color: palette.primary, marginTop: 8 }} />
      </Enter>
    </ArtSection>
  )
}

function Venue({ section }) {
  const { palette, mode } = useInvite()
  const c = section.content
  const id = section.id
  const place = `${c.name || ''} ${c.address || ''}`.trim()
  const link = safeUrl(c.mapLink) || (c.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}` : null)
  return (
    <ArtSection section={section} pad="112px 40px 262px">
      <Title section={section} subtitle={false} />
      <Enter effect="up">
        <EditableText sectionId={id} path="name" role="script" size={26} anim="letters" style={{ color: palette.primary, lineHeight: 1.2 }} />
        <EditableText sectionId={id} path="address" role="body" size={13} anim="words" multiline style={{ ...caps, color: palette.text, marginTop: 10, lineHeight: 1.7 }} />
      </Enter>
      {c.photo ? (
        <Enter effect="unfold" style={{ ...print(palette), height: 190, marginTop: 22 }}>
          <EditableImage sectionId={id} path="photo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </Enter>
      ) : null}
      {c.showMap !== 'no' && place ? (
        <Enter effect="unfold" style={{ ...print(palette), height: 182, marginTop: 22 }}>
          <iframe title="Map" src={`https://maps.google.com/maps?q=${encodeURIComponent(place)}&z=14&output=embed`} style={{ width: '100%', height: '100%', border: 0, display: 'block', pointerEvents: mode === 'edit' ? 'none' : 'auto' }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </Enter>
      ) : null}
      {link ? (
        <>
          <Enter effect="bloom" style={{ marginTop: 24 }}>
            <div style={{ display: 'inline-block', padding: 9, background: '#fff', border: `1.5px solid ${palette.primary}` }}>
              <QRCode value={link} size={100} fgColor={palette.deep} bgColor="#ffffff" style={{ display: 'block' }} />
            </div>
            <div style={{ ...caps, fontFamily: 'var(--v2-body)', fontSize: 11, color: palette.text, marginTop: 8 }}>Scan to navigate</div>
          </Enter>
          <Enter effect="up" style={{ marginTop: 18 }}>
            <a href={mode === 'edit' ? undefined : link} target="_blank" rel="noopener noreferrer" style={pill(palette)}>
              Get directions
            </a>
          </Enter>
        </>
      ) : null}
      <Enter effect="ink" style={{ marginTop: 18 }}>
        <EditableText sectionId={id} path="note" role="body" size={12.5} anim="words" style={{ ...caps, color: palette.text, lineHeight: 1.6 }} />
      </Enter>
    </ArtSection>
  )
}

/**
 * The programme panel of the card: a sheet of paper on the blue stripes, one drawing per event.
 * Arrangements: zigzag (picture and words swap sides), centre, list (pictures on the left).
 */
function Schedule({ section }) {
  const { palette, mode } = useInvite()
  const id = section.id
  const events = section.content.events || []
  const centred = section.variant === 'centre'
  const shown = events.map((ev, i) => ({ ev, i })).filter(({ ev }) => mode === 'edit' || ev.name || ev.date || ev.venue)
  return (
    <ArtSection section={section} pad="54px 30px 58px">
      <div style={{ ...paper(palette), padding: '40px 20px 34px' }}>
        <Title section={section} size={36} gap={26} />
        {shown.map(({ ev, i }, n) => {
          const d = parseDate(ev.date)
          const newDay = d && ev.date !== shown[n - 1]?.ev.date
          const flip = section.variant === 'zigzag' && n % 2 === 0 // words left, picture right
          const textAlign = centred ? 'center' : flip ? 'right' : 'left'
          const title = (
            <>
              <EditableText sectionId={id} path={`events.${i}.name`} role="body" size={14.5} anim="words" style={{ ...caps, color: palette.primary, fontWeight: 700, lineHeight: 1.35 }} />
              <EditableText sectionId={id} path={`events.${i}.time`} display={formatTime(ev.time)} role="script" size={21} anim="letters" style={{ color: palette.primary, marginTop: 2 }} />
            </>
          )
          const details = (
            <>
              <EditableText sectionId={id} path={`events.${i}.venue`} role="body" size={14.5} style={{ color: palette.text, fontWeight: 500, marginTop: 2 }} />
              <EditableText sectionId={id} path={`events.${i}.dress`} role="body" size={13.5} style={{ color: palette.rose, fontWeight: 600, marginTop: 2 }} />
              <EditableText sectionId={id} path={`events.${i}.note`} role="body" size={13.5} style={{ color: palette.muted, marginTop: 2 }} />
            </>
          )
          return (
            <div key={i} style={{ marginTop: n ? 26 : 0 }}>
              {newDay ? (
                <div style={{ ...caps, display: 'inline-block', fontFamily: 'var(--v2-body)', fontSize: 11.5, color: palette.primary, background: alpha(palette.accent, 0.2), padding: '4px 14px', borderRadius: 99, marginBottom: 16 }}>
                  {WEEKDAYS[d.getDay()]}, {d.getDate()} {MONTHS[d.getMonth()]}
                </div>
              ) : null}
              {centred ? (
                <>
                  <Enter effect={n % 2 ? 'right' : 'left'}>{title}</Enter>
                  <Enter effect="bloom" delay={0.15} style={{ margin: '8px 0 6px' }}>
                    <EventDrawing name={ev.name} />
                  </Enter>
                  <Enter effect="up">{details}</Enter>
                </>
              ) : (
                <div style={{ display: 'flex', flexDirection: flip ? 'row-reverse' : 'row', alignItems: 'center', gap: 18 }}>
                  <Enter effect="bloom" delay={0.15} style={{ flex: '0 0 100px' }}>
                    <EventDrawing name={ev.name} size={96} />
                  </Enter>
                  <Enter effect={flip ? 'left' : 'right'} style={{ flex: 1, minWidth: 0, textAlign }}>
                    {title}
                    {details}
                  </Enter>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </ArtSection>
  )
}

function Calendar({ section }) {
  const { palette, doc, mode } = useInvite()
  const main = mainDate(doc)
  const dateStr = section.content.date || main.date
  const d = parseDate(dateStr)
  const hero = doc.sections.find((s) => s.type === 'hero')?.content || {}
  const venue = doc.sections.find((s) => s.type === 'venue' && !s.hidden)?.content || {}
  const blanks = d ? new Date(d.getFullYear(), d.getMonth(), 1).getDay() : 0
  const days = d ? new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() : 0
  const cells = [...Array(blanks).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const link = d ? googleCalendarLink(`${hero.name1 || ''} & ${hero.name2 || ''} Wedding`, dateStr, section.content.date ? '' : main.time, venue.name || hero.city) : null
  return (
    <ArtSection section={section} pad="136px 40px 140px">
      <Title section={section} subtitle={false} gap={20} />
      {d ? (
        <Enter effect="up">
          <div style={{ fontFamily: 'var(--v2-script)', fontSize: 24, color: palette.primary }}>
            {MONTHS[d.getMonth()]} {d.getFullYear()}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginTop: 12, fontFamily: 'var(--v2-body)' }}>
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, i) => (
              <div key={i} style={{ fontSize: 13, fontWeight: 700, color: palette.primary, paddingBottom: 6 }}>
                {w}
              </div>
            ))}
            {cells.map((day, i) => {
              const it = day === d.getDate()
              return (
                <div key={i} style={{ position: 'relative', height: 36, display: 'grid', placeItems: 'center', fontSize: it ? 19 : 16, fontWeight: it ? 700 : 500, color: it ? palette.rose : palette.text }}>
                  {it ? (
                    <svg className="cg-ring" width="54" height="46" viewBox="0 0 54 46" style={{ position: 'absolute', left: '50%', top: '50%', margin: '-23px 0 0 -27px' }} aria-hidden="true">
                      <path pathLength="1" d="M34 5C15-1 4 11 5 24s17 19 29 15 18-18 11-27S22 3 12 12" fill="none" stroke={palette.rose} strokeWidth="2.4" strokeLinecap="round" />
                    </svg>
                  ) : null}
                  <span>{day || ''}</span>
                </div>
              )
            })}
          </div>
        </Enter>
      ) : (
        <div style={{ color: palette.text, fontSize: 14 }}>Pick the main date in the Hero section</div>
      )}
      <Enter effect="ink" style={{ marginTop: 18 }}>
        <EditableText sectionId={section.id} path="note" role="body" size={12.5} anim="words" style={{ ...caps, color: palette.text, lineHeight: 1.6 }} />
      </Enter>
      {link ? (
        <Enter effect="up" style={{ marginTop: 16 }}>
          <a href={mode === 'edit' ? undefined : link} target="_blank" rel="noopener noreferrer" style={pill(palette, false)}>
            Add to calendar
          </a>
        </Enter>
      ) : null}
    </ArtSection>
  )
}

function Countdown({ section }) {
  const { palette, doc } = useInvite()
  const main = mainDate(doc)
  const c = section.content
  const target = c.date ? parseDateTime(c.date, c.time) : parseDateTime(main.date, main.time)
  const now = useNow(Boolean(target))
  const diff = target ? Math.max(0, target.getTime() - now) : 0
  const parts = [
    ['Days', Math.floor(diff / 86400000)],
    ['Hours', Math.floor(diff / 3600000) % 24],
    ['Minutes', Math.floor(diff / 60000) % 60],
    ['Seconds', Math.floor(diff / 1000) % 60],
  ]
  return (
    <ArtSection section={section} pad="76px 26px 400px">
      <Title section={section} subtitle={false} gap={28} />
      {!target ? (
        <div style={{ color: palette.text, fontSize: 14 }}>Pick the main date in the Hero section</div>
      ) : diff === 0 ? (
        <EditableText sectionId={section.id} path="doneMessage" role="script" size={24} style={{ color: palette.primary, lineHeight: 1.4 }} />
      ) : (
        <Enter effect="up" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)' }}>
          {parts.map(([label, value], i) => (
            <div key={label} style={{ borderLeft: i ? `1px solid ${alpha(palette.accent, 0.5)}` : 0 }}>
              <div style={{ fontFamily: 'var(--v2-script)', fontSize: 40, lineHeight: 1.1, color: palette.primary }}>
                <span key={value} className="cg-tick">
                  {String(value).padStart(2, '0')}
                </span>
              </div>
              <div style={{ ...caps, letterSpacing: '0.08em', fontFamily: 'var(--v2-body)', fontSize: 11, color: palette.text, marginTop: 6 }}>{label}</div>
            </div>
          ))}
        </Enter>
      )}
      <Petals />
    </ArtSection>
  )
}

/** Same RSVP form and replies as every template, on the hydrangea background. */
function Rsvp({ section }) {
  const { palette } = useInvite()
  return (
    <BaseRsvp
      section={section}
      frameStyle={{ minHeight: 693, padding: '132px 26px 112px', overflow: 'hidden' }}
      art={<Art name="rsvp" />}
      title={
        <div className="cg-body" style={{ textAlign: 'center' }}>
          <Title section={section} gap={20} />
        </div>
      }
      cardStyle={{ ...paper(palette), border: 0, padding: '28px 22px', position: 'relative', zIndex: 1 }}
    />
  )
}

function Note({ section }) {
  const { palette } = useInvite()
  return (
    <ArtSection section={section} art="none" minHeight={0} pad="64px 40px">
      <Title section={section} subtitle={false} size={32} />
      <Enter effect="ink" delay={0.2}>
        <EditableText sectionId={section.id} path="text" role="body" size={16} anim="words" multiline maxLength={800} style={{ color: palette.text, lineHeight: 1.7, fontWeight: 500, '--step': '35ms' }} />
      </Enter>
    </ArtSection>
  )
}

/** Lent to the shared sections (families, FAQs, gifts…) so their titles match this design. */
export const KIT = { Title }

export const SECTIONS = {
  opener: GateOpener,
  hero: Hero,
  story: Story,
  photos: Photos,
  welcome: Welcome,
  venue: Venue,
  schedule: Schedule,
  calendar: Calendar,
  countdown: Countdown,
  rsvp: Rsvp,
  note: Note,
}

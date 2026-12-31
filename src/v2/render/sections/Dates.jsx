import { useEffect, useState } from 'react'
import { useInvite } from '../InviteContext.js'
import { EditableText, Reveal, SectionFrame } from '../editable.jsx'
import { Heart, Mandala } from '../ornaments.jsx'
import { SectionTitle, sectionPad } from './common.jsx'
import { inviteNames, mainDate } from '../../core/document.js'
import { alpha, parseDate, parseDateTime, MONTHS } from '../../core/utils.js'

export function googleCalendarLink(title, date, time, place) {
  const start = parseDateTime(date, time || '10:00')
  if (!start) return null
  const end = new Date(start.getTime() + 4 * 3600 * 1000)
  const fmt = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`
  const params = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${fmt(start)}/${fmt(end)}`, location: place || '' })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function Calendar({ section }) {
  const { palette, doc, mode, pack } = useInvite()
  const main = mainDate(doc)
  const dateStr = section.content.date || main.date
  const d = parseDate(dateStr)
  const hero = doc.sections.find((s) => s.type === 'hero')?.content || {}
  const venue = doc.sections.find((s) => s.type === 'venue' && !s.hidden)?.content || {}

  const cells = []
  if (d) {
    const first = new Date(d.getFullYear(), d.getMonth(), 1).getDay()
    const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
    for (let i = 0; i < first; i++) cells.push(null)
    for (let i = 1; i <= days; i++) cells.push(i)
  }
  const link = d ? googleCalendarLink(`${inviteNames(hero, pack)}${pack?.occasion === '' ? '' : ' Wedding'}`, dateStr, section.content.date ? '' : main.time, venue.name || hero.city) : null

  return (
    <SectionFrame section={section} style={sectionPad}>
      <SectionTitle section={section} subtitlePath={null} />
      <Reveal style={{ background: palette.surface, borderRadius: 18, padding: '26px 18px 24px', border: `1px solid ${alpha(palette.accent, 0.35)}`, boxShadow: `0 20px 50px ${alpha(palette.deep, 0.08)}`, textAlign: 'center' }}>
        {d ? (
          <>
            <div style={{ fontFamily: 'var(--v2-heading)', fontSize: 20, letterSpacing: '0.24em', textTransform: 'uppercase', color: palette.primary }}>
              {MONTHS[d.getMonth()]} {d.getFullYear()}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginTop: 18, fontFamily: 'var(--v2-heading)' }}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, i) => (
                <div key={`w${i}`} style={{ fontSize: 11, color: palette.muted, letterSpacing: '0.1em', paddingBottom: 6 }}>
                  {w}
                </div>
              ))}
              {cells.map((day, i) => (
                <div key={i} style={{ position: 'relative', height: 38, display: 'grid', placeItems: 'center', fontSize: 15, color: day === d.getDate() ? palette.onPrimary : palette.text }}>
                  {day === d.getDate() ? <Heart color={palette.primary} size={40} style={{ position: 'absolute' }} /> : null}
                  <span style={{ position: 'relative', fontWeight: day === d.getDate() ? 700 : 400 }}>{day || ''}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div style={{ color: palette.muted, fontSize: 13, padding: 20 }}>Pick the main date in the Hero section</div>
        )}
        <EditableText sectionId={section.id} path="note" role="body" size={13} style={{ color: palette.muted, marginTop: 16, fontStyle: 'italic' }} />
        {link ? (
          <a
            href={mode === 'edit' ? undefined : link}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-block', marginTop: 16, padding: '10px 22px', borderRadius: 99, border: `1px solid ${palette.primary}`, color: palette.primary, fontFamily: 'var(--v2-heading)', fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase', textDecoration: 'none' }}
          >
            Add to Calendar
          </a>
        ) : null}
      </Reveal>
    </SectionFrame>
  )
}

export function useNow(active) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [active])
  return now
}

export function Countdown({ section }) {
  const { palette, doc } = useInvite()
  const main = mainDate(doc)
  const target = section.content.date ? parseDateTime(section.content.date, section.content.time) : parseDateTime(main.date, main.time)
  const now = useNow(Boolean(target))
  const diff = target ? Math.max(0, target.getTime() - now) : 0
  const parts = [
    ['Days', Math.floor(diff / 86400000)],
    ['Hours', Math.floor(diff / 3600000) % 24],
    ['Minutes', Math.floor(diff / 60000) % 60],
    ['Seconds', Math.floor(diff / 1000) % 60],
  ]
  const done = target && diff === 0
  return (
    <SectionFrame section={section} style={{ ...sectionPad, background: `linear-gradient(160deg, ${palette.deep}, ${palette.band})`, overflow: 'hidden', textAlign: 'center' }}>
      <Mandala size={380} color={alpha(palette.accent, 0.25)} style={{ position: 'absolute', right: -150, top: -120 }} className="v2-spin-slow" />
      <Mandala size={300} color={alpha(palette.accent, 0.18)} style={{ position: 'absolute', left: -140, bottom: -120 }} className="v2-spin-slow" />
      <Reveal style={{ position: 'relative' }}>
        <EditableText sectionId={section.id} path="title" role="script" size={42} style={{ color: palette.light, lineHeight: 1.15 }} placeholder="Title" />
        {!target ? (
          <div style={{ color: palette.light, opacity: 0.8, fontSize: 13, marginTop: 20 }}>Pick the main date in the Hero section</div>
        ) : done ? (
          <EditableText sectionId={section.id} path="doneMessage" role="heading" size={18} style={{ color: palette.light, marginTop: 24 }} />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginTop: 28 }}>
            {parts.map(([label, value]) => (
              <div key={label} style={{ border: `1px solid ${alpha(palette.accent, 0.6)}`, borderRadius: 14, padding: '16px 4px 12px', background: alpha('#ffffff', 0.06), backdropFilter: 'blur(4px)' }}>
                <div style={{ fontFamily: 'var(--v2-heading)', fontSize: 30, color: palette.light, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{String(value).padStart(2, '0')}</div>
                <div style={{ fontSize: 9.5, letterSpacing: '0.2em', textTransform: 'uppercase', color: palette.light, opacity: 0.75, marginTop: 8, fontFamily: 'var(--v2-body)' }}>{label}</div>
              </div>
            ))}
          </div>
        )}
      </Reveal>
    </SectionFrame>
  )
}

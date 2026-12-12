import { QRCode } from 'react-qr-code'
import { useInvite } from '../InviteContext.js'
import { EditableImage, EditableText, Reveal, SectionFrame } from '../editable.jsx'
import { CornerFlourish } from '../ornaments.jsx'
import { SectionTitle, sectionPad } from './common.jsx'
import { alpha, formatDateShort, formatTime, parseDate, MONTHS, safeUrl } from '../../core/utils.js'

export function Welcome({ section }) {
  const { palette } = useInvite()
  return (
    <SectionFrame section={section} style={sectionPad}>
      <Reveal
        style={{
          position: 'relative',
          background: palette.surface,
          padding: '54px 30px 46px',
          textAlign: 'center',
          boxShadow: `0 0 0 1px ${alpha(palette.accent, 0.6)}, 0 0 0 7px ${palette.surface}, 0 0 0 8px ${alpha(palette.accent, 0.35)}, 0 24px 50px ${alpha(palette.deep, 0.1)}`,
        }}
      >
        <CornerFlourish color={palette.accent} style={{ position: 'absolute', top: 8, left: 8 }} />
        <CornerFlourish color={palette.accent} rotate={90} style={{ position: 'absolute', top: 8, right: 8 }} />
        <CornerFlourish color={palette.accent} rotate={270} style={{ position: 'absolute', bottom: 8, left: 8 }} />
        <CornerFlourish color={palette.accent} rotate={180} style={{ position: 'absolute', bottom: 8, right: 8 }} />
        <EditableText sectionId={section.id} path="title" role="script" size={48} style={{ color: palette.primary, lineHeight: 1.1 }} placeholder="Title" />
        <div style={{ width: 40, height: 1, background: palette.accent, margin: '14px auto 20px' }} />
        <EditableText sectionId={section.id} path="message" role="body" size={14.5} multiline style={{ color: palette.text, lineHeight: 1.9 }} placeholder="Your message to guests" maxLength={600} />
        <EditableText sectionId={section.id} path="signoff" role="heading" size={15} style={{ color: palette.primary, marginTop: 22, fontStyle: 'italic' }} />
      </Reveal>
    </SectionFrame>
  )
}

export function Venue({ section }) {
  const { palette, mode } = useInvite()
  const c = section.content
  const link = safeUrl(c.mapLink) || (c.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.name || ''} ${c.address}`)}` : null)
  const showMap = c.showMap !== 'no' && (c.address || c.name)
  return (
    <SectionFrame section={section} style={sectionPad}>
      <SectionTitle section={section} subtitlePath={null} />
      <Reveal style={{ background: palette.surface, borderRadius: 18, overflow: 'hidden', boxShadow: `0 20px 50px ${alpha(palette.deep, 0.12)}`, border: `1px solid ${alpha(palette.accent, 0.35)}` }}>
        {c.photo ? (
          <div style={{ height: 180, overflow: 'hidden' }}>
            <EditableImage sectionId={section.id} path="photo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        ) : null}
        <div style={{ padding: '24px 22px 26px', textAlign: 'center' }}>
          <EditableText sectionId={section.id} path="name" role="heading" size={22} style={{ color: palette.primary, fontWeight: 600 }} placeholder="Venue name" />
          <EditableText sectionId={section.id} path="address" role="body" size={13.5} multiline style={{ color: palette.text, opacity: 0.85, marginTop: 8, lineHeight: 1.7 }} placeholder="Address" />
          {showMap ? (
            <div style={{ marginTop: 18, borderRadius: 12, overflow: 'hidden', height: 170, border: `1px solid ${alpha(palette.accent, 0.3)}` }}>
              <iframe
                title="Map"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(`${c.name || ''} ${c.address || ''}`.trim())}&z=14&output=embed`}
                style={{ width: '100%', height: '100%', border: 0, pointerEvents: mode === 'edit' ? 'none' : 'auto' }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          ) : null}
          {link ? (
            <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ padding: 10, background: '#ffffff', borderRadius: 14, border: `1px solid ${alpha(palette.accent, 0.45)}`, boxShadow: `0 8px 22px ${alpha(palette.deep, 0.12)}` }}>
                {/* Always dark on white so every phone camera can read it, whatever the palette. */}
                <QRCode value={link} size={104} fgColor={palette.deep} bgColor="#ffffff" style={{ display: 'block' }} />
              </div>
              <span style={{ marginTop: 10, fontFamily: 'var(--v2-heading)', fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: palette.muted }}>Scan to navigate</span>
            </div>
          ) : null}
          {link ? (
            <a
              href={mode === 'edit' ? undefined : link}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 20, padding: '12px 26px', borderRadius: 99, background: palette.primary, color: palette.onPrimary, fontFamily: 'var(--v2-heading)', fontSize: 13, letterSpacing: '0.14em', textTransform: 'uppercase', textDecoration: 'none' }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              Get Directions
            </a>
          ) : null}
          <EditableText sectionId={section.id} path="note" role="body" size={12} style={{ color: palette.muted, marginTop: 14, fontStyle: 'italic' }} />
        </div>
      </Reveal>
    </SectionFrame>
  )
}

export function Schedule({ section }) {
  const { palette, mode } = useInvite()
  const events = section.content.events || []
  return (
    <SectionFrame section={section} style={sectionPad}>
      <SectionTitle section={section} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {events.map((ev, i) => {
          if (mode !== 'edit' && !ev.name && !ev.date && !ev.venue) return null
          const d = parseDate(ev.date)
          return (
            <Reveal
              key={i}
              delay={0.05 * i}
              style={{ display: 'flex', alignItems: 'stretch', background: palette.surface, borderRadius: 16, overflow: 'hidden', border: `1px solid ${alpha(palette.accent, 0.35)}`, boxShadow: `0 12px 30px ${alpha(palette.deep, 0.07)}` }}
            >
              <div style={{ flex: '0 0 82px', background: palette.primary, color: palette.onPrimary, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '14px 6px', fontFamily: 'var(--v2-heading)' }}>
                {d ? (
                  <>
                    <span style={{ fontSize: 32, lineHeight: 1 }}>{d.getDate()}</span>
                    <span style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 4 }}>{MONTHS[d.getMonth()].slice(0, 3)}</span>
                    <span style={{ fontSize: 10, opacity: 0.75, marginTop: 2 }}>{d.getFullYear()}</span>
                  </>
                ) : (
                  <span style={{ fontSize: 11, opacity: 0.8 }}>Date</span>
                )}
              </div>
              <div style={{ flex: 1, padding: '16px 18px', textAlign: 'left' }}>
                <EditableText sectionId={section.id} path={`events.${i}.name`} role="heading" size={20} style={{ color: palette.primary, fontWeight: 600 }} placeholder="Event name" />
                <EditableText
                  sectionId={section.id}
                  path={`events.${i}.time`}
                  display={[ev.time ? formatTime(ev.time) : '', d ? formatDateShort(ev.date) : ''].filter(Boolean).join(' · ')}
                  role="body"
                  size={12.5}
                  style={{ color: palette.muted, marginTop: 4, letterSpacing: '0.04em' }}
                  placeholder="Time"
                />
                <EditableText sectionId={section.id} path={`events.${i}.venue`} role="body" size={13} style={{ color: palette.text, marginTop: 6 }} placeholder="Venue" />
                {ev.dress && (
                  <div style={{ marginTop: 10 }}>
                    <EditableText
                      sectionId={section.id}
                      path={`events.${i}.dress`}
                      as="span"
                      role="body"
                      size={11}
                      style={{ padding: '4px 10px', borderRadius: 99, background: alpha(palette.accent, 0.16), color: palette.text, letterSpacing: '0.04em' }}
                      placeholder="Dress code"
                    />
                  </div>
                )}
                <EditableText sectionId={section.id} path={`events.${i}.note`} role="body" size={12} style={{ color: palette.muted, marginTop: 8, fontStyle: 'italic' }} placeholder="Note (optional)" />
              </div>
            </Reveal>
          )
        })}
      </div>
    </SectionFrame>
  )
}

export function Note({ section }) {
  const { palette } = useInvite()
  return (
    <SectionFrame section={section} style={{ ...sectionPad, paddingTop: 56, paddingBottom: 56, textAlign: 'center' }}>
      <Reveal>
        <EditableText sectionId={section.id} path="title" role="heading" size={24} style={{ color: palette.primary, fontWeight: 600, letterSpacing: '0.04em' }} placeholder="Title" />
        <div style={{ width: 40, height: 1, background: palette.accent, margin: '14px auto 18px' }} />
        <EditableText sectionId={section.id} path="text" role="body" size={14.5} multiline style={{ color: palette.text, lineHeight: 1.85 }} placeholder="Write anything here" maxLength={800} />
      </Reveal>
    </SectionFrame>
  )
}

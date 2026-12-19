import { useInvite } from '../InviteContext.js'
import { EditableText, SectionFrame } from '../editable.jsx'
import { ArchFrame, LotusDivider, Mandala } from '../ornaments.jsx'
import { alpha, formatDateLong, formatTime, parseDate, MONTHS, WEEKDAYS } from '../../core/utils.js'
import { motion } from 'framer-motion'

function Float({ children, delay = 0 }) {
  const { mode, opened } = useInvite()
  if (mode === 'edit') return children
  // Waits for the opening to finish, so guests see the names arrive.
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }} transition={{ duration: 1, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  )
}

function ArchHero({ section }) {
  const { palette } = useInvite()
  const c = section.content
  const id = section.id
  return (
    <div style={{ position: 'relative', minHeight: 760, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '56px 22px', overflow: 'hidden' }}>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 80% 55% at 50% 38%, ${alpha(palette.accent, 0.16)}, transparent 70%)`,
        }}
      />
      <Mandala size={420} color={alpha(palette.accent, 0.22)} style={{ position: 'absolute', top: -150, left: 'calc(50% - 210px)' }} className="v2-spin-slow" />
      <div style={{ position: 'relative', width: '100%', maxWidth: 360, minHeight: 600, padding: '120px 22px 60px', textAlign: 'center', color: palette.text }}>
        <ArchFrame color={palette.accent} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
        <div style={{ position: 'relative' }}>
          <Float delay={0.1}>
            <EditableText sectionId={id} path="kicker" role="heading" size={12} style={{ letterSpacing: '0.32em', textTransform: 'uppercase', color: palette.muted }} />
          </Float>
          <Float delay={0.3}>
            <EditableText sectionId={id} path="name1" role="script" size={66} style={{ color: palette.primary, lineHeight: 1.05, marginTop: 26 }} placeholder="Name" />
          </Float>
          <Float delay={0.5}>
            <EditableText sectionId={id} path="joiner" role="heading" size={28} style={{ color: palette.accent, fontStyle: 'italic', margin: '2px 0' }} />
          </Float>
          <Float delay={0.7}>
            <EditableText sectionId={id} path="name2" role="script" size={66} style={{ color: palette.primary, lineHeight: 1.05 }} placeholder="Name" />
          </Float>
          <Float delay={0.9}>
            <LotusDivider color={palette.accent} width={190} style={{ display: 'block', margin: '22px auto 18px' }} />
            <EditableText sectionId={id} path="date" display={formatDateLong(c.date)} role="heading" size={15} style={{ letterSpacing: '0.18em', textTransform: 'uppercase', color: palette.text, fontWeight: 600 }} placeholder="Pick a date" />
            <EditableText sectionId={id} path="time" display={c.time ? `at ${formatTime(c.time)}` : ''} role="body" size={13} style={{ color: palette.muted, marginTop: 6 }} placeholder="Time" />
            <EditableText sectionId={id} path="city" role="heading" size={15} style={{ color: palette.primary, marginTop: 6, fontStyle: 'italic' }} />
            <EditableText sectionId={id} path="tagline" role="body" size={13} multiline style={{ color: palette.muted, marginTop: 22, lineHeight: 1.7, fontStyle: 'italic' }} />
          </Float>
        </div>
      </div>
    </div>
  )
}

function ClassicHero({ section }) {
  const { palette } = useInvite()
  const c = section.content
  const id = section.id
  const d = parseDate(c.date)
  const initials = [c.name1, c.name2].map((n) => (n || '').trim().charAt(0).toUpperCase()).filter(Boolean)
  return (
    <div style={{ position: 'relative', minHeight: 760, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 24px', textAlign: 'center', overflow: 'hidden' }}>
      <div style={{ position: 'relative', width: 230, height: 230, display: 'grid', placeItems: 'center' }}>
        <Mandala size={230} color={alpha(palette.accent, 0.75)} style={{ position: 'absolute', inset: 0 }} className="v2-spin-slow" />
        <div style={{ width: 118, height: 118, borderRadius: '50%', background: palette.surface, boxShadow: `0 0 0 1px ${palette.accent}, 0 0 0 6px ${alpha(palette.accent, 0.15)}`, display: 'grid', placeItems: 'center', position: 'relative' }}>
          <span style={{ fontFamily: 'var(--v2-script)', fontSize: 46, color: palette.primary, lineHeight: 1 }}>{initials.join('')}</span>
        </div>
      </div>
      <Float delay={0.2}>
        <EditableText sectionId={id} path="kicker" role="heading" size={12} style={{ letterSpacing: '0.32em', textTransform: 'uppercase', color: palette.muted, marginTop: 34 }} />
      </Float>
      <Float delay={0.4}>
        <div style={{ marginTop: 16 }}>
          <EditableText sectionId={id} path="name1" role="script" size={58} style={{ color: palette.primary, lineHeight: 1.1 }} placeholder="Name" />
          <EditableText sectionId={id} path="joiner" role="heading" size={22} style={{ color: palette.accent, fontStyle: 'italic' }} />
          <EditableText sectionId={id} path="name2" role="script" size={58} style={{ color: palette.primary, lineHeight: 1.1 }} placeholder="Name" />
        </div>
      </Float>
      <Float delay={0.7}>
        {d ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 26, color: palette.text, fontFamily: 'var(--v2-heading)' }}>
            <span style={{ borderTop: `1px solid ${palette.accent}`, borderBottom: `1px solid ${palette.accent}`, padding: '6px 10px', letterSpacing: '0.2em', fontSize: 12, textTransform: 'uppercase' }}>{WEEKDAYS[d.getDay()].slice(0, 3)}</span>
            <span style={{ fontSize: 44, color: palette.primary, lineHeight: 1 }}>{d.getDate()}</span>
            <span style={{ borderTop: `1px solid ${palette.accent}`, borderBottom: `1px solid ${palette.accent}`, padding: '6px 10px', letterSpacing: '0.2em', fontSize: 12, textTransform: 'uppercase' }}>
              {MONTHS[d.getMonth()].slice(0, 3)} {d.getFullYear()}
            </span>
          </div>
        ) : null}
        <EditableText sectionId={id} path="time" display={c.time ? formatTime(c.time) : ''} role="body" size={13} style={{ color: palette.muted, marginTop: 12 }} placeholder="Time" />
        <EditableText sectionId={id} path="city" role="heading" size={15} style={{ color: palette.primary, marginTop: 4, fontStyle: 'italic' }} />
        <EditableText sectionId={id} path="tagline" role="body" size={13} multiline style={{ color: palette.muted, marginTop: 20, lineHeight: 1.7, fontStyle: 'italic', maxWidth: 300 }} />
      </Float>
    </div>
  )
}

export default function Hero({ section }) {
  return <SectionFrame section={section}>{section.variant === 'classic' ? <ClassicHero section={section} /> : <ArchHero section={section} />}</SectionFrame>
}

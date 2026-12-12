import { useInvite } from '../InviteContext.js'
import { EditableImage, EditableText, Reveal, SectionFrame } from '../editable.jsx'
import { Mandala } from '../ornaments.jsx'
import { SectionTitle, sectionPad } from './common.jsx'
import { alpha } from '../../core/utils.js'

function PhotoPlaceholder({ label, round = false }) {
  const { palette } = useInvite()
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: round ? '50%' : 0,
        background: `linear-gradient(145deg, ${alpha(palette.accent, 0.28)}, ${alpha(palette.primary, 0.22)})`,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <Mandala size={round ? 90 : 150} color={alpha(palette.light, 0.7)} />
      {label ? (
        <span style={{ position: 'absolute', bottom: 10, left: 0, right: 0, textAlign: 'center', fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: palette.light, fontFamily: 'var(--v2-heading)' }}>{label}</span>
      ) : null}
    </div>
  )
}

export function Story({ section }) {
  const { palette, mode } = useInvite()
  const items = section.content.items || []
  return (
    <SectionFrame section={section} style={sectionPad}>
      <SectionTitle section={section} />
      <div style={{ position: 'relative', paddingLeft: 4 }}>
        <div aria-hidden="true" style={{ position: 'absolute', left: 46, top: 10, bottom: 10, width: 1, background: `linear-gradient(${alpha(palette.accent, 0)}, ${palette.accent}, ${alpha(palette.accent, 0)})` }} />
        {items.map((item, i) => {
          const hasPhoto = Boolean(item.photo)
          if (mode !== 'edit' && !item.heading && !item.text && !hasPhoto) return null
          return (
            <Reveal key={i} delay={0.05 * i} style={{ display: 'flex', gap: 18, marginBottom: 34, position: 'relative' }}>
              <div style={{ flex: '0 0 84px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 84, height: 84, borderRadius: '50%', padding: 3, background: palette.surface, boxShadow: `0 0 0 1px ${palette.accent}`, overflow: 'hidden' }}>
                  <EditableImage
                    sectionId={section.id}
                    path={`items.${i}.photo`}
                    style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', objectFit: 'cover' }}
                    alwaysPlaceholder
                    placeholder={<PhotoPlaceholder round />}
                  />
                </div>
                <EditableText
                  sectionId={section.id}
                  path={`items.${i}.year`}
                  role="heading"
                  size={12}
                  style={{ marginTop: 10, padding: '3px 12px', borderRadius: 99, background: palette.primary, color: palette.onPrimary, letterSpacing: '0.12em' }}
                  placeholder="Year"
                />
              </div>
              <div style={{ flex: 1, paddingTop: 8 }}>
                <EditableText sectionId={section.id} path={`items.${i}.heading`} role="heading" size={21} style={{ color: palette.primary, fontWeight: 600 }} placeholder="Heading" />
                <EditableText sectionId={section.id} path={`items.${i}.text`} role="body" size={13.5} multiline style={{ color: palette.text, lineHeight: 1.75, marginTop: 6, opacity: 0.88 }} placeholder="Tell this part of your story" />
              </div>
            </Reveal>
          )
        })}
      </div>
    </SectionFrame>
  )
}

export function Photos({ section }) {
  const { palette, mode, demo } = useInvite()
  const showEmpty = mode === 'edit' || demo
  const cards = (section.content.cards || []).map((card, i) => ({ ...card, i })).filter((c) => showEmpty || c.src)
  if (!showEmpty && cards.length === 0) return null
  return (
    <SectionFrame section={section} style={{ ...sectionPad, paddingLeft: 0, paddingRight: 0 }}>
      <div style={{ padding: '0 24px' }}>
        <SectionTitle section={section} />
      </div>
      <div className="v2-hscroll" style={{ display: 'flex', gap: 18, overflowX: 'auto', scrollSnapType: 'x mandatory', padding: '10px 48px 30px' }}>
        {cards.map((card, n) => (
          <Reveal key={card.i} delay={0.06 * n} style={{ flex: '0 0 230px', scrollSnapAlign: 'center' }}>
            <div
              style={{
                background: '#fffdf9',
                padding: '12px 12px 0',
                boxShadow: `0 18px 40px ${alpha(palette.deep, 0.18)}, 0 2px 6px ${alpha(palette.deep, 0.08)}`,
                transform: `rotate(${n % 2 ? 2.2 : -2.2}deg)`,
              }}
            >
              <div style={{ width: '100%', aspectRatio: '4 / 5', overflow: 'hidden' }}>
                <EditableImage sectionId={section.id} path={`cards.${card.i}.src`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} placeholder={<PhotoPlaceholder label="Your photo" />} />
              </div>
              <EditableText sectionId={section.id} path={`cards.${card.i}.caption`} role="script" size={24} style={{ textAlign: 'center', color: '#3a2a24', padding: '10px 4px 14px', minHeight: 30 }} placeholder="Caption" />
            </div>
          </Reveal>
        ))}
      </div>
    </SectionFrame>
  )
}

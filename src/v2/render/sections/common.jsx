import { useInvite } from '../InviteContext.js'
import { EditableText, Reveal } from '../editable.jsx'
import { LotusDivider } from '../ornaments.jsx'

/** Script title + lotus divider + subtitle, used by most sections. */
export function SectionTitle({ section, titlePath = 'title', subtitlePath = 'subtitle', light = false }) {
  const { palette, kit } = useInvite()
  if (kit?.sharedTitle && !light) return <kit.Title section={section} subtitle={Boolean(subtitlePath)} />
  return (
    <Reveal style={{ textAlign: 'center', marginBottom: 28 }}>
      <EditableText
        sectionId={section.id}
        path={titlePath}
        role="script"
        size={46}
        style={{ color: light ? palette.light : palette.primary, lineHeight: 1.15 }}
        placeholder="Title"
      />
      <LotusDivider color={palette.accent} width={170} style={{ margin: '10px auto 8px', display: 'block' }} />
      {subtitlePath && (
        <EditableText
          sectionId={section.id}
          path={subtitlePath}
          role="body"
          size={13}
          style={{ color: light ? palette.light : palette.muted, letterSpacing: '0.04em', fontStyle: 'italic', maxWidth: 300, margin: '0 auto', opacity: light ? 0.85 : 1 }}
          placeholder="Subtitle"
        />
      )}
    </Reveal>
  )
}

export const sectionPad = { padding: '72px 24px' }

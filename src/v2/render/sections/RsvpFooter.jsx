import { useInvite } from '../InviteContext.js'
import { EditableText, Reveal, SectionFrame } from '../editable.jsx'
import { SectionTitle, sectionPad } from './common.jsx'
import { useRsvpForm } from '../useRsvpForm.js'
import { alpha, formatDateLong } from '../../core/utils.js'
import InvitequeFooter from '../../../components/Footer.jsx'

/** The RSVP form. Hides itself when RSVP is not active (see useRsvpForm.js). */
export function Rsvp({ section, frameStyle = sectionPad, art = null, title = null, cardStyle = null }) {
  const { palette } = useInvite()
  const { mode, enabled, events, name, setName, attending, setAttending, count, setCount, picked, toggleEvent, message, setMessage, status, error, submit } = useRsvpForm()
  if (!enabled) return null

  const input = {
    width: '100%',
    padding: '12px 14px',
    borderRadius: 12,
    border: `1px solid ${alpha(palette.accent, 0.5)}`,
    background: palette.bg,
    color: palette.text,
    fontFamily: 'var(--v2-body)',
    fontSize: 14,
    outline: 'none',
  }
  const choice = (on) => ({
    flex: 1,
    padding: '11px 8px',
    borderRadius: 12,
    border: `1px solid ${on ? palette.primary : alpha(palette.accent, 0.5)}`,
    background: on ? palette.primary : 'transparent',
    color: on ? palette.onPrimary : palette.text,
    fontFamily: 'var(--v2-heading)',
    fontSize: 13,
    cursor: 'pointer',
  })

  return (
    <SectionFrame section={section} style={frameStyle}>
      {art}
      {title || <SectionTitle section={section} />}
      <Reveal style={{ background: palette.surface, borderRadius: 20, padding: '26px 20px', border: `1px solid ${alpha(palette.accent, 0.35)}`, boxShadow: `0 20px 50px ${alpha(palette.deep, 0.1)}`, ...cardStyle }}>
        {status === 'done' ? (
          <div style={{ textAlign: 'center', padding: '24px 4px' }}>
            <div style={{ fontFamily: 'var(--v2-script)', fontSize: 40, color: palette.primary }}>Thank you!</div>
            <p style={{ color: palette.text, fontSize: 14, marginTop: 10, lineHeight: 1.7 }}>{attending === 'yes' ? 'We cannot wait to celebrate with you.' : 'You will be missed. Thank you for letting us know.'}</p>
          </div>
        ) : (
          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14, pointerEvents: mode === 'edit' ? 'none' : 'auto' }}>
            <input style={input} placeholder="Your full name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" style={choice(attending === 'yes')} onClick={() => setAttending('yes')}>
                Joyfully accept
              </button>
              <button type="button" style={choice(attending === 'no')} onClick={() => setAttending('no')}>
                Regretfully decline
              </button>
            </div>
            {attending === 'yes' && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: palette.text, fontSize: 14 }}>
                  <span>Number of guests</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button type="button" style={{ ...choice(false), flex: 'none', width: 36, padding: '6px 0' }} onClick={() => setCount((c) => Math.max(1, c - 1))}>
                      −
                    </button>
                    <b style={{ minWidth: 18, textAlign: 'center' }}>{count}</b>
                    <button type="button" style={{ ...choice(false), flex: 'none', width: 36, padding: '6px 0' }} onClick={() => setCount((c) => Math.min(20, c + 1))}>
                      +
                    </button>
                  </span>
                </div>
                {events.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {events.map((ev) => {
                      const on = picked.includes(ev.name)
                      return (
                        <button
                          type="button"
                          key={ev.name}
                          onClick={() => toggleEvent(ev.name)}
                          style={{ ...choice(on), flex: 'none', padding: '8px 14px', borderRadius: 99, fontSize: 12 }}
                        >
                          {on ? '✓ ' : ''}
                          {ev.name}
                        </button>
                      )
                    })}
                  </div>
                )}
              </>
            )}
            <textarea style={{ ...input, minHeight: 80, resize: 'vertical' }} placeholder="A message for the couple (optional)" value={message} maxLength={500} onChange={(e) => setMessage(e.target.value)} />
            {error ? <div style={{ color: '#b42318', fontSize: 13 }}>{error}</div> : null}
            <button type="submit" disabled={status === 'sending'} style={{ ...choice(true), padding: '14px', letterSpacing: '0.14em', textTransform: 'uppercase', fontSize: 13 }}>
              {status === 'sending' ? 'Sending…' : 'Send RSVP'}
            </button>
          </form>
        )}
        <EditableText
          sectionId={section.id}
          path="deadline"
          display={section.content.deadline ? `Kindly reply by ${formatDateLong(section.content.deadline)}` : ''}
          role="body"
          size={12}
          style={{ textAlign: 'center', color: palette.muted, marginTop: 14, fontStyle: 'italic' }}
          placeholder="Reply-by date"
        />
      </Reveal>
    </SectionFrame>
  )
}

/**
 * Mandatory on every invite and not part of the editable document.
 * This is the same Inviteque footer (logo, socials, website) every other template uses.
 */
export function Footer() {
  const { palette, mode } = useInvite()
  return (
    <div data-v2-footer style={{ pointerEvents: mode === 'edit' ? 'none' : 'auto' }}>
      <InvitequeFooter data={{ id: 'footer' }} theme={palette.footerTheme} />
    </div>
  )
}

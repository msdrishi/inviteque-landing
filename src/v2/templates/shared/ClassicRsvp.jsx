// The RSVP card of the classic templates (components/InviteQRSVP.jsx) for V2 designs:
// same look, but the colours and fonts follow the invite and the heading can be edited.
import { useInvite } from '../../render/InviteContext.js'
import { useRsvpForm } from '../../render/useRsvpForm.js'
import { fontFor } from '../../core/fonts.js'
import { alpha, formatDateLong, formatTime } from '../../core/utils.js'
import { Appear, ArtSection, T } from './stage.jsx'

/**
 * look: { head, body } font roles, { ink, onInk, card, field, tone, picked, line, soft, typed } colours,
 *       `tiny` size of the smallest texts, `edge` width of the card's border (all optional)
 */
export default function ClassicRsvp({ section, src, position = 'center', look = {}, style, behind }) {
  const { palette: colours, fonts } = useInvite()
  const palette = { ...colours, primary: look.ink || colours.primary, onPrimary: look.onInk || colours.onPrimary }
  const f = useRsvpForm({ allEvents: true })
  if (!f.enabled) return null

  const { head = 'heading', body = 'body', card = palette.surface, field = '#ffffff', tone = field, picked = tone, tiny = 10, label: labels = palette.primary, line = palette.primary, soft = alpha(palette.primary, 0.75), radius = 32, typed = palette.primary, edge = 1 } = look
  const headFont = fontFor(fonts, head)
  const bodyFont = fontFor(fonts, body)
  const border = `1px solid ${alpha(line, 0.35)}`
  const label = { display: 'block', fontFamily: headFont, fontSize: 11, lineHeight: '16.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: labels, marginBottom: 6 }
  const input = { width: '100%', padding: '12px 16px', borderRadius: 12, border, background: field, color: typed, fontFamily: bodyFont, fontSize: 12, lineHeight: '16px', fontWeight: 500, outline: 'none' }
  const button = { fontFamily: headFont, fontWeight: 700, textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.15s' }
  const choice = (on) => ({ ...button, display: 'flex', alignItems: 'center', gap: 6, padding: '12px 10px', borderRadius: 16, fontSize: 11, lineHeight: '16.5px', letterSpacing: '0.05em', border: on ? `1px solid ${palette.primary}` : border, background: on ? palette.primary : tone, color: on ? palette.onPrimary : alpha(palette.primary, 0.85) })
  const step = { ...button, width: 48, height: 44, borderRadius: 16, border: `1px solid ${alpha(line, 0.5)}`, background: 'transparent', color: palette.primary, fontSize: 16 }
  const red = <span style={{ color: '#fb7185' }}>*</span>

  return (
    <ArtSection section={section} src={src} position={position} behind={behind} pad="64px 16px" style={{ justifyContent: 'center', ...style }}>
      <Appear once from={{ opacity: 0, y: 30 }} duration={0.7} style={{ position: 'relative', zIndex: 10, width: '100%', borderRadius: radius, padding: 24, background: card, border: `${edge}px solid ${alpha(line, 0.35)}`, boxShadow: `0 18px 44px ${alpha(palette.primary, 0.08)}` }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <T s={section} p="kicker" role={head} size={11} style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.25em', color: soft, marginBottom: 8, lineHeight: 1.5 }} />
          <T s={section} p="title" role={head} size={24} multiline style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', lineHeight: 1.375, color: palette.primary, marginBottom: 8 }} />
          <T s={section} p="subtitle" role={body} size={12} multiline style={{ maxWidth: 320, margin: '0 auto 12px', lineHeight: 1.625, color: soft }} />
          <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: 0.6 }}>
            <span style={{ width: 48, height: 1, background: alpha(line, 0.5) }} />
            <span style={{ fontSize: 12, color: palette.primary }}>♥</span>
            <span style={{ width: 48, height: 1, background: alpha(line, 0.5) }} />
          </div>
        </div>

        {f.status === 'done' ? (
          <div role="status" style={{ textAlign: 'center', padding: '24px 8px' }}>
            <div style={{ fontSize: 36 }}>🎉</div>
            <div style={{ fontFamily: headFont, fontSize: 20, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: palette.primary, margin: '14px 0 6px' }}>{f.attending === 'yes' ? 'You’re on the list!' : 'Response recorded'}</div>
            <p style={{ margin: 0, fontFamily: bodyFont, fontSize: 13, lineHeight: 1.6, color: soft }}>
              {f.attending === 'yes' ? `Thank you, ${f.name}! We are thrilled to celebrate with you${f.count > 1 ? ` (${f.count} guests)` : ''}.` : `Thank you for letting us know, ${f.name}. You will be warmly remembered!`}
            </p>
          </div>
        ) : (
          <form onSubmit={f.submit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16, pointerEvents: f.mode === 'edit' ? 'none' : 'auto' }}>
            {f.error ? <div role="alert" style={{ padding: 12, borderRadius: 12, background: '#fff1f2', border: '1px solid #fecdd3', color: '#be123c', fontSize: 12, textAlign: 'center' }}>{f.error}</div> : null}
            <label style={{ display: 'block' }}>
              <span style={label}>Your full name {red}</span>
              <input style={input} value={f.name} maxLength={80} placeholder="Enter your name" onChange={(e) => f.setName(e.target.value)} />
            </label>
            <div>
              <span style={label}>Will you be attending? {red}</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button type="button" aria-pressed={f.attending === 'yes'} style={choice(f.attending === 'yes')} onClick={() => f.setAttending('yes')}>
                  <span>✦</span>
                  <span style={{ flex: 1 }}>Joyfully accept</span>
                </button>
                <button type="button" aria-pressed={f.attending === 'no'} style={choice(f.attending === 'no')} onClick={() => f.setAttending('no')}>
                  <span>—</span>
                  <span style={{ flex: 1 }}>Regretfully decline</span>
                </button>
              </div>
            </div>
            {f.attending === 'yes' ? (
              <>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={label}>Total guests attending</span>
                    <span style={{ fontFamily: bodyFont, fontSize: tiny, fontWeight: 700, textTransform: 'uppercase', color: soft }}>{f.count === 1 ? '1 guest (just you)' : `${f.count} guests (you + ${f.count - 1})`}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button type="button" aria-label="One guest fewer" style={step} onClick={() => f.setCount((n) => Math.max(1, n - 1))}>
                      -
                    </button>
                    <div style={{ ...input, flex: 1, textAlign: 'center', borderRadius: 16, fontFamily: headFont, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {f.count} {f.count === 1 ? 'guest' : 'guests'}
                    </div>
                    <button type="button" aria-label="One more guest" style={step} onClick={() => f.setCount((n) => Math.min(10, n + 1))}>
                      +
                    </button>
                  </div>
                  <p style={{ margin: '6px 0 0', fontFamily: bodyFont, fontSize: tiny, fontStyle: 'italic', textAlign: 'center', color: '#8a8a8a' }}>* Includes yourself and any accompanying family / plus-one</p>
                </div>
                {f.events.length ? (
                  <div>
                    <span style={label}>Select events you will attend</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {f.events.map((ev, i) => {
                        const on = f.picked.includes(ev.name)
                        return (
                          <button type="button" key={i} aria-pressed={on} onClick={() => f.toggleEvent(ev.name)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', textAlign: 'left', padding: 14, borderRadius: 16, cursor: 'pointer', border: `1px solid ${on ? palette.primary : alpha(line, 0.35)}`, background: on ? picked : field }}>
                            <span>
                              <span style={{ display: 'block', fontFamily: headFont, fontSize: 12, lineHeight: '16px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: palette.primary }}>{ev.name}</span>
                              {ev.time ? <span style={{ display: 'block', fontFamily: bodyFont, fontSize: tiny, lineHeight: '15px', marginTop: 2, color: '#8a8a8a' }}>{formatTime(ev.time)}</span> : null}
                            </span>
                            <span aria-hidden="true" style={{ width: 20, height: 20, flex: 'none', borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 10, fontWeight: 700, background: on ? palette.primary : 'transparent', color: on ? palette.onPrimary : 'transparent', border: `1px solid ${on ? palette.primary : alpha(line, 0.5)}` }}>
                              ✓
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ) : null}
              </>
            ) : null}
            <label style={{ display: 'block' }}>
              <span style={label}>Leave a wish or note (optional)</span>
              <textarea rows={2} style={{ ...input, borderRadius: 16, resize: 'none', display: 'block' }} value={f.message} maxLength={500} placeholder="Share a warm wish or special dietary requirement..." onChange={(e) => f.setMessage(e.target.value)} />
            </label>
            <button type="submit" disabled={f.status === 'sending'} style={{ ...button, marginTop: 8, width: '100%', padding: 16, border: 0, borderRadius: 99, fontSize: 12, lineHeight: '16px', letterSpacing: '0.1em', background: palette.primary, color: palette.onPrimary, boxShadow: `0 10px 20px ${alpha(palette.primary, 0.25)}`, opacity: f.status === 'sending' ? 0.7 : 1 }}>
              {f.status === 'sending' ? 'Submitting RSVP...' : 'Submit RSVP →'}
            </button>
          </form>
        )}
        <T s={section} p="deadline" display={section.content.deadline ? `Kindly reply by ${formatDateLong(section.content.deadline)}` : ''} role={body} size={12} style={{ textAlign: 'center', marginTop: 14, fontStyle: 'italic', color: soft }} />
      </Appear>
    </ArtSection>
  )
}

// More sections guests expect on a wedding invite: scratch-to-reveal date,
// families, video, live stream, gifts, travel, FAQs, photo sharing and contacts.
//
// They follow the palette and fonts of whichever template they are in. A template
// skin can hand in its own title design through `kit.Title` (see InviteRenderer).
import { useEffect, useRef, useState } from 'react'
import { useInvite } from '../InviteContext.js'
import { EditableImage, EditableText, Reveal, SectionFrame } from '../editable.jsx'
import { Heart } from '../ornaments.jsx'
import { SectionTitle, sectionPad } from './common.jsx'
import { mainDate } from '../../core/document.js'
import { alpha, formatDateLong, parseDate, safeUrl, MONTHS, WEEKDAYS } from '../../core/utils.js'

// ---------------------------------------------------------------------------
// Shared bits
// ---------------------------------------------------------------------------

function Heading({ section, subtitle = true }) {
  const { kit } = useInvite()
  const hasSub = subtitle && typeof section.content.subtitle === 'string'
  if (kit?.Title) {
    return (
      <div style={{ textAlign: 'center' }}>
        <kit.Title section={section} subtitle={hasSub} gap={22} />
      </div>
    )
  }
  return <SectionTitle section={section} subtitlePath={hasSub ? 'subtitle' : null} />
}

const card = (palette) => ({
  background: palette.surface,
  borderRadius: 18,
  border: `1px solid ${alpha(palette.accent, 0.35)}`,
  boxShadow: `0 16px 40px ${alpha(palette.deep, 0.09)}`,
})

const button = (palette, solid = true) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  padding: '11px 22px',
  borderRadius: 99,
  background: solid ? palette.primary : 'transparent',
  color: solid ? palette.onPrimary : palette.primary,
  border: `1px solid ${palette.primary}`,
  fontFamily: 'var(--v2-heading)',
  fontSize: 12,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  textDecoration: 'none',
  cursor: 'pointer',
})

/** A link that does nothing inside the editor, so clicks there only select. */
function LinkButton({ href, children, solid = true, style }) {
  const { palette, mode } = useInvite()
  const url = href && /^(https?:|tel:|upi:)/.test(href) ? href : null
  if (!url && mode !== 'edit') return null
  return (
    <a href={mode === 'edit' ? undefined : url} target={url?.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" style={{ ...button(palette, solid), opacity: url ? 1 : 0.5, ...style }}>
      {children}
    </a>
  )
}

const label = (palette) => ({ fontFamily: 'var(--v2-heading)', fontSize: 10.5, letterSpacing: '0.2em', textTransform: 'uppercase', color: palette.muted })

/** Shown only in the editor, where an empty field would otherwise leave a gap. */
function EditorHint({ children }) {
  const { mode, palette } = useInvite()
  if (mode !== 'edit') return null
  return <div style={{ marginTop: 10, padding: '10px 12px', borderRadius: 10, background: alpha(palette.accent, 0.12), color: palette.muted, fontSize: 12, fontStyle: 'italic' }}>{children}</div>
}

// ---------------------------------------------------------------------------
// Scratch & Reveal
// ---------------------------------------------------------------------------

const SCRATCH_W = 300
const SCRATCH_H = 190
const DONE_AT = 0.5 // share of the foil that must be scratched off

function ScratchFoil({ hint, onDone }) {
  const { palette, fonts } = useInvite()
  const canvasRef = useRef(null)
  const drawing = useRef(false)
  const last = useRef(null)
  const strokes = useRef(0)

  useEffect(() => {
    const c = canvasRef.current
    const g = c.getContext('2d')
    const w = c.width
    const h = c.height
    const grad = g.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, '#B8892E')
    grad.addColorStop(0.35, '#F3D98B')
    grad.addColorStop(0.55, '#C99A3D')
    grad.addColorStop(0.8, '#F6E2A4')
    grad.addColorStop(1, '#A87B25')
    g.fillStyle = grad
    g.fillRect(0, 0, w, h)
    // glitter
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(255,255,255,${(0.15 + ((i * 37) % 50) / 100).toFixed(2)})`
      g.fillRect((i * 97) % w, (i * 53 + (i % 7) * 11) % h, 2, 2)
    }
    g.fillStyle = alpha(palette.deep, 0.85)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `600 ${Math.round(h * 0.13)}px ${fonts.heading}`
    g.fillText((hint || 'Scratch here').toUpperCase(), w / 2, h / 2)
    g.font = `${Math.round(h * 0.2)}px serif`
    g.fillText('✦', w / 2, h / 2 - h * 0.2)
  }, [hint, palette.deep, fonts.heading])

  const point = (e) => {
    const c = canvasRef.current
    const r = c.getBoundingClientRect()
    return { x: ((e.clientX - r.left) * c.width) / r.width, y: ((e.clientY - r.top) * c.height) / r.height }
  }

  const scratch = (p) => {
    const g = canvasRef.current.getContext('2d')
    g.globalCompositeOperation = 'destination-out'
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.lineWidth = 46
    g.beginPath()
    const from = last.current || p
    g.moveTo(from.x, from.y)
    g.lineTo(p.x + 0.1, p.y)
    g.stroke()
    last.current = p
    strokes.current += 1
    if (strokes.current % 8 === 0) checkDone()
  }

  const checkDone = () => {
    const c = canvasRef.current
    const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    let clear = 0
    let total = 0
    for (let i = 3; i < data.length; i += 4 * 16) {
      total += 1
      if (data[i] < 40) clear += 1
    }
    if (clear / total >= DONE_AT) onDone()
  }

  return (
    <canvas
      ref={canvasRef}
      width={SCRATCH_W * 2}
      height={SCRATCH_H * 2}
      className="v2-scratch-foil"
      onPointerDown={(e) => {
        drawing.current = true
        last.current = null
        try {
          e.currentTarget.setPointerCapture(e.pointerId)
        } catch {
          /* ignore */
        }
        scratch(point(e))
      }}
      onPointerMove={(e) => drawing.current && scratch(point(e))}
      onPointerUp={() => {
        drawing.current = false
        checkDone()
      }}
      onPointerCancel={() => (drawing.current = false)}
    />
  )
}

export function ScratchReveal({ section }) {
  const { palette, doc, mode } = useInvite()
  const c = section.content
  const dateStr = c.date || mainDate(doc).date
  const d = parseDate(dateStr)
  const [done, setDone] = useState(false)
  const edit = mode === 'edit'
  return (
    <SectionFrame section={section} style={{ ...sectionPad, textAlign: 'center' }}>
      <Heading section={section} />
      <Reveal style={{ position: 'relative', width: SCRATCH_W, height: SCRATCH_H, margin: '0 auto' }}>
        <div style={{ ...card(palette), position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          {d ? (
            <>
              <span style={label(palette)}>{WEEKDAYS[d.getDay()]}</span>
              <span style={{ fontFamily: 'var(--v2-heading)', fontSize: 58, lineHeight: 1.05, color: palette.primary, fontWeight: 600 }}>{d.getDate()}</span>
              <span style={{ fontFamily: 'var(--v2-heading)', fontSize: 16, letterSpacing: '0.24em', textTransform: 'uppercase', color: palette.primary }}>
                {MONTHS[d.getMonth()]} {d.getFullYear()}
              </span>
            </>
          ) : (
            <span style={{ color: palette.muted, fontSize: 13 }}>Pick the main date in the Hero section</span>
          )}
          <EditableText sectionId={section.id} path="message" role="script" size={24} style={{ color: palette.accent, marginTop: 6 }} />
        </div>
        {!edit && !done ? <ScratchFoil hint={c.hint} onDone={() => setDone(true)} /> : null}
        {!edit && done ? (
          <div className="v2-scratch-burst" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, i) => (
              <span key={i} style={{ '--a': `${(i * 360) / 14}deg`, '--r': `${110 + (i % 3) * 26}px`, animationDelay: `${(i % 4) * 0.04}s` }}>
                <Heart color={i % 2 ? palette.accent : palette.primary} size={14} />
              </span>
            ))}
          </div>
        ) : null}
      </Reveal>
      {edit ? (
        <div style={{ marginTop: 12 }}>
          <span style={{ display: 'inline-block', padding: '5px 12px', borderRadius: 99, background: alpha(palette.accent, 0.16), color: palette.muted, fontSize: 11.5 }}>
            Guests see a gold card here and scratch it to reveal this
          </span>
        </div>
      ) : null}
      {d && !edit && !done ? <span className="v2-sr-only">{formatDateLong(dateStr)}</span> : null}
    </SectionFrame>
  )
}

// ---------------------------------------------------------------------------
// Our Families
// ---------------------------------------------------------------------------

export function Family({ section }) {
  const { palette, mode } = useInvite()
  const c = section.content
  const side = (n) => (
    <Reveal delay={n === 1 ? 0 : 0.1} style={{ ...card(palette), padding: '26px 22px', textAlign: 'center' }}>
      {c[`side${n}Photo`] || mode === 'edit' ? (
        <div style={{ width: 96, height: 96, margin: '0 auto 14px', borderRadius: '50%', overflow: 'hidden', boxShadow: `0 0 0 3px ${palette.surface}, 0 0 0 4px ${alpha(palette.accent, 0.6)}` }}>
          <EditableImage sectionId={section.id} path={`side${n}Photo`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} placeholder={<div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', background: alpha(palette.accent, 0.12), fontSize: 28 }}>👪</div>} />
        </div>
      ) : null}
      <EditableText sectionId={section.id} path={`side${n}Title`} role="heading" size={18} style={{ color: palette.primary, fontWeight: 600 }} />
      <EditableText sectionId={section.id} path={`side${n}Text`} role="body" size={14} multiline style={{ color: palette.text, marginTop: 8, lineHeight: 1.7 }} />
    </Reveal>
  )
  return (
    <SectionFrame section={section} style={sectionPad}>
      <Heading section={section} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {side(1)}
        <div style={{ textAlign: 'center', fontFamily: 'var(--v2-script)', fontSize: 34, color: palette.accent, lineHeight: 1 }}>&amp;</div>
        {side(2)}
      </div>
    </SectionFrame>
  )
}

// ---------------------------------------------------------------------------
// Video
// ---------------------------------------------------------------------------

function youtubeId(input) {
  const url = safeUrl(input)
  if (!url) return null
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\.|^m\./, '')
    let id = null
    if (host === 'youtu.be') id = u.pathname.slice(1)
    else if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) id = u.searchParams.get('v') || u.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1]
    return id && /^[\w-]{6,15}$/.test(id) ? id : null
  } catch {
    return null
  }
}

export function Video({ section }) {
  const { palette, mode } = useInvite()
  const id = youtubeId(section.content.url)
  if (!id && mode !== 'edit') return null
  return (
    <SectionFrame section={section} style={sectionPad}>
      <Heading section={section} />
      <Reveal style={{ ...card(palette), overflow: 'hidden', padding: 6 }}>
        <div style={{ position: 'relative', aspectRatio: '16 / 9', borderRadius: 13, overflow: 'hidden', background: palette.deep }}>
          {id ? (
            <iframe
              title={section.content.title || 'Video'}
              src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1`}
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              loading="lazy"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, pointerEvents: mode === 'edit' ? 'none' : 'auto' }}
            />
          ) : (
            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: palette.light, fontSize: 13, padding: 20, textAlign: 'center' }}>Paste a YouTube link in the panel to show your video here</div>
          )}
        </div>
      </Reveal>
    </SectionFrame>
  )
}

// ---------------------------------------------------------------------------
// Live stream
// ---------------------------------------------------------------------------

export function LiveStream({ section }) {
  const { palette } = useInvite()
  const c = section.content
  return (
    <SectionFrame section={section} style={{ ...sectionPad, textAlign: 'center' }}>
      <Heading section={section} />
      <Reveal style={{ ...card(palette), padding: '28px 24px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 12px', borderRadius: 99, background: alpha('#D93A3A', 0.12), color: '#B42323', fontFamily: 'var(--v2-heading)', fontSize: 11, letterSpacing: '0.2em' }}>
          <span className="v2-live-dot" /> LIVE
        </div>
        <EditableText sectionId={section.id} path="text" role="body" size={14} multiline style={{ color: palette.text, marginTop: 16, lineHeight: 1.75 }} />
        <EditableText sectionId={section.id} path="when" role="heading" size={15} style={{ color: palette.primary, marginTop: 12, fontWeight: 600 }} />
        <div style={{ marginTop: 20 }}>
          <LinkButton href={safeUrl(c.url)}>▶ {c.buttonText || 'Watch live'}</LinkButton>
        </div>
        {!safeUrl(c.url) ? <EditorHint>Add the stream link in the panel. Guests see the button once it is there.</EditorHint> : null}
      </Reveal>
    </SectionFrame>
  )
}

// ---------------------------------------------------------------------------
// Gifts & Blessings
// ---------------------------------------------------------------------------

export function Registry({ section }) {
  const { palette, mode } = useInvite()
  const c = section.content
  const [copied, setCopied] = useState(false)
  const upi = (c.upiId || '').trim()
  const validUpi = /^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upi)
  const payLink = validUpi ? `upi://pay?${new URLSearchParams({ pa: upi, pn: c.upiName || '', cu: 'INR' }).toString()}` : null
  const links = (c.items || []).filter((x) => x && (x.label || x.url))

  const copy = async () => {
    if (mode === 'edit' || !upi) return
    try {
      await navigator.clipboard.writeText(upi)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard blocked: the ID is on screen to copy by hand */
    }
  }

  return (
    <SectionFrame section={section} style={{ ...sectionPad, textAlign: 'center' }}>
      <Heading section={section} subtitle={false} />
      <Reveal style={{ ...card(palette), padding: '28px 22px' }}>
        <div style={{ fontSize: 34, lineHeight: 1 }} aria-hidden="true">
          🎁
        </div>
        <EditableText sectionId={section.id} path="message" role="body" size={14} multiline style={{ color: palette.text, marginTop: 14, lineHeight: 1.75 }} />
        {upi ? (
          <div style={{ marginTop: 22, padding: '16px 14px', borderRadius: 14, background: alpha(palette.accent, 0.1), border: `1px dashed ${alpha(palette.accent, 0.6)}` }}>
            <div style={label(palette)}>Shagun via UPI</div>
            <EditableText sectionId={section.id} path="upiId" role="heading" size={17} style={{ color: palette.primary, fontWeight: 600, marginTop: 6, wordBreak: 'break-all' }} />
            <EditableText sectionId={section.id} path="upiName" role="body" size={12.5} style={{ color: palette.muted, marginTop: 2 }} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 14, flexWrap: 'wrap' }}>
              <button type="button" onClick={copy} style={button(palette, false)}>
                {copied ? 'Copied ✓' : 'Copy UPI ID'}
              </button>
              {payLink ? <LinkButton href={payLink}>Pay with UPI</LinkButton> : null}
            </div>
          </div>
        ) : (
          <EditorHint>Add a UPI ID in the panel if you would like to receive shagun.</EditorHint>
        )}
        {links.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 22, alignItems: 'center' }}>
            {(c.items || []).map((item, i) =>
              item && (item.label || item.url) ? (
                <LinkButton key={i} href={safeUrl(item.url)} solid={false} style={{ minWidth: 220 }}>
                  {item.label || 'Open link'}
                </LinkButton>
              ) : null
            )}
          </div>
        ) : null}
      </Reveal>
    </SectionFrame>
  )
}

// ---------------------------------------------------------------------------
// Travel & Stay
// ---------------------------------------------------------------------------

export function Travel({ section }) {
  const { palette, mode } = useInvite()
  const items = section.content.items || []
  return (
    <SectionFrame section={section} style={sectionPad}>
      <Heading section={section} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {items.map((it, i) => {
          if (!it || (mode !== 'edit' && !it.name && !it.details)) return null
          const link = safeUrl(it.link)
          return (
            <Reveal key={i} delay={0.05 * i} style={{ ...card(palette), padding: '20px 20px 18px', textAlign: 'left' }}>
              {it.kind ? <EditableText sectionId={section.id} path={`items.${i}.kind`} as="span" role="heading" size={10.5} style={{ ...label(palette), padding: '4px 10px', borderRadius: 99, background: alpha(palette.accent, 0.16), color: palette.text }} /> : null}
              <EditableText sectionId={section.id} path={`items.${i}.name`} role="heading" size={19} style={{ color: palette.primary, fontWeight: 600, marginTop: it.kind ? 10 : 0 }} />
              <EditableText sectionId={section.id} path={`items.${i}.details`} role="body" size={13.5} multiline style={{ color: palette.text, marginTop: 6, lineHeight: 1.65 }} />
              {link ? (
                <div style={{ marginTop: 14 }}>
                  <LinkButton href={link} solid={false} style={{ padding: '8px 16px', fontSize: 11 }}>
                    Open link ↗
                  </LinkButton>
                </div>
              ) : null}
            </Reveal>
          )
        })}
      </div>
    </SectionFrame>
  )
}

// ---------------------------------------------------------------------------
// FAQs
// ---------------------------------------------------------------------------

export function Faq({ section }) {
  const { palette, mode } = useInvite()
  const [open, setOpen] = useState(0)
  const items = section.content.items || []
  const edit = mode === 'edit'
  return (
    <SectionFrame section={section} style={sectionPad}>
      <Heading section={section} subtitle={false} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map((it, i) => {
          if (!it || (!edit && !it.q)) return null
          const isOpen = edit || open === i
          return (
            <Reveal key={i} delay={0.04 * i} style={{ ...card(palette), overflow: 'hidden', textAlign: 'left' }}>
              <div
                role="button"
                tabIndex={edit ? -1 : 0}
                aria-expanded={isOpen}
                onClick={() => !edit && setOpen(isOpen ? -1 : i)}
                onKeyDown={(e) => !edit && (e.key === 'Enter' || e.key === ' ') && setOpen(isOpen ? -1 : i)}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 18px', cursor: edit ? 'default' : 'pointer' }}
              >
                <EditableText sectionId={section.id} path={`items.${i}.q`} role="heading" size={15.5} style={{ flex: 1, color: palette.primary, fontWeight: 600 }} />
                <span aria-hidden="true" style={{ color: palette.accent, fontSize: 20, lineHeight: 1, transform: isOpen ? 'rotate(45deg)' : 'none', transition: 'transform 0.25s ease' }}>
                  +
                </span>
              </div>
              {isOpen ? (
                <div style={{ padding: '0 18px 16px' }}>
                  <EditableText sectionId={section.id} path={`items.${i}.a`} role="body" size={13.5} multiline style={{ color: palette.text, lineHeight: 1.7 }} />
                </div>
              ) : null}
            </Reveal>
          )
        })}
      </div>
    </SectionFrame>
  )
}

// ---------------------------------------------------------------------------
// Share the Moments
// ---------------------------------------------------------------------------

export function Hashtag({ section }) {
  const { palette } = useInvite()
  const c = section.content
  const upload = safeUrl(c.uploadUrl)
  const insta = safeUrl(c.instagramUrl)
  return (
    <SectionFrame section={section} style={{ ...sectionPad, textAlign: 'center' }}>
      <Heading section={section} subtitle={false} />
      <Reveal style={{ ...card(palette), padding: '30px 22px', background: `linear-gradient(160deg, ${palette.surface}, ${alpha(palette.accent, 0.14)})` }}>
        <div style={{ fontSize: 30, lineHeight: 1 }} aria-hidden="true">
          📸
        </div>
        <EditableText sectionId={section.id} path="hashtag" role="heading" size={26} style={{ color: palette.primary, fontWeight: 700, marginTop: 12, wordBreak: 'break-word' }} />
        <EditableText sectionId={section.id} path="text" role="body" size={14} multiline style={{ color: palette.text, marginTop: 10, lineHeight: 1.7 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', marginTop: 20 }}>
          {upload ? <LinkButton href={upload}>Upload your photos</LinkButton> : null}
          {insta ? (
            <LinkButton href={insta} solid={false}>
              Follow on Instagram
            </LinkButton>
          ) : null}
        </div>
        {!upload && !insta ? <EditorHint>Add a photo upload link or Instagram link in the panel to show buttons here.</EditorHint> : null}
      </Reveal>
    </SectionFrame>
  )
}

// ---------------------------------------------------------------------------
// Contact
// ---------------------------------------------------------------------------

const digits = (phone) => String(phone || '').replace(/[^\d]/g, '')

export function Contact({ section }) {
  const { palette, mode } = useInvite()
  const items = section.content.items || []
  return (
    <SectionFrame section={section} style={sectionPad}>
      <Heading section={section} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.map((it, i) => {
          if (!it || (mode !== 'edit' && !it.name)) return null
          const num = digits(it.phone)
          // Indian numbers without a country code get +91, the usual case for our customers.
          const intl = num.length === 10 ? `91${num}` : num
          return (
            <Reveal key={i} delay={0.05 * i} style={{ ...card(palette), padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left' }}>
              <div style={{ flex: 'none', width: 46, height: 46, borderRadius: '50%', display: 'grid', placeItems: 'center', background: palette.primary, color: palette.onPrimary, fontFamily: 'var(--v2-heading)', fontSize: 18 }}>
                {(it.name || '?').trim().charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <EditableText sectionId={section.id} path={`items.${i}.name`} role="heading" size={16.5} style={{ color: palette.primary, fontWeight: 600 }} />
                <EditableText sectionId={section.id} path={`items.${i}.role`} role="body" size={12} style={{ color: palette.muted, marginTop: 2 }} />
                <EditableText sectionId={section.id} path={`items.${i}.phone`} role="body" size={12.5} style={{ color: palette.text, marginTop: 2 }} />
              </div>
              {num.length >= 8 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <LinkButton href={`tel:+${intl}`} style={{ padding: '7px 12px', fontSize: 10.5 }}>
                    Call
                  </LinkButton>
                  <LinkButton href={`https://wa.me/${intl}`} solid={false} style={{ padding: '7px 12px', fontSize: 10.5 }}>
                    WhatsApp
                  </LinkButton>
                </div>
              ) : null}
            </Reveal>
          )
        })}
      </div>
      {items.every((it) => digits(it?.phone).length < 8) ? <EditorHint>Add a phone number to show Call and WhatsApp buttons.</EditorHint> : null}
    </SectionFrame>
  )
}

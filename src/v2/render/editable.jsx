// The building blocks that make every section editable "Figma style":
//  - EditableText:  click to select, drag to move, click again to type in place (touch: see useDragSelect.js)
//  - EditableImage: click to choose a photo
//  - FreeLayers:    extra text boxes the customer added anywhere in a section
//  - SectionFrame:  wraps a section, selectable, hosts the free layers
//  - Reveal:        scroll-in animation for guests (off while editing)
//
// Outside the editor all of these render plain, fast markup.

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useInvite } from './InviteContext.js'
import { clamp, getPath, safeImage } from '../core/utils.js'
import { fontFor } from '../core/fonts.js'
import { setContent, setTextStyle, updateLayer } from '../core/document.js'
import { SECTION_TYPES } from '../core/sectionRegistry.js'
import { useDragSelect, useTapSelect } from './useDragSelect.js'
import { useFitText } from './useFitText.js'
import { MOVE_HANDLE } from './textGeometry.js'

/**
 * Text split into spans that fade in one after another (guests only, never in the editor).
 * The spans stay plain inline text, so wrapping is identical to the unsplit text.
 */
function Glyphs({ text, by }) {
  const bits = by === 'letters' ? Array.from(text) : text.split(/(\s+)/)
  return bits.map((bit, i) => (bit.trim() ? <span key={i} className="v2-glyph" style={{ '--i': by === 'letters' ? i : i / 2 }}>{bit}</span> : bit))
}

export function resolveTextStyle(ctx, { role = 'body', size = 16, st = {} }) {
  const font = st.font || role
  const roleScale = font === 'script' ? ctx.fonts.scriptScale || 1 : font === 'body' ? ctx.fonts.bodyScale || 1 : 1
  const out = {
    fontFamily: fontFor(ctx.fonts, font),
    fontSize: Math.round(size * roleScale * (st.scale || 1) * 10) / 10,
  }
  if (st.align) out.textAlign = st.align
  if (st.color && ctx.palette[st.color]) out.color = ctx.palette[st.color]
  return out
}

/** Moves the selected text on touch screens, where dragging the text itself would fight with scrolling. */
function MoveHandle(handlers) {
  return (
    <span className={MOVE_HANDLE} aria-hidden="true" title="Drag to move" {...handlers}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" />
      </svg>
    </span>
  )
}

function placeCaretAtEnd(el) {
  const range = document.createRange()
  range.selectNodeContents(el)
  range.collapse(false)
  const sel = window.getSelection()
  sel.removeAllRanges()
  sel.addRange(range)
}

/** The in-place typing surface (remounted when editing starts so React never fights the DOM). */
function InlineEditor({ Tag, initial, style, className, multiline, maxLength, onDone }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.textContent = initial
    el.focus()
    placeCaretAtEnd(el)
  }, [initial])

  const finish = (save) => {
    const el = ref.current
    if (!el) return
    // innerText follows CSS capitals; store what was typed, not how the template shows it.
    el.style.textTransform = 'none'
    let text = el.innerText.replace(/\u00a0/g, ' ')
    if (!multiline) text = text.replace(/\s*\n\s*/g, ' ')
    text = text.replace(/\n{3,}/g, '\n\n').trimEnd()
    onDone(save ? text.slice(0, maxLength || 2000) : null)
  }

  return (
    <Tag
      ref={ref}
      className={`${className || ''} v2-editable is-editing`}
      style={style}
      contentEditable
      suppressContentEditableWarning
      spellCheck
      onPointerDown={(e) => e.stopPropagation()}
      onBlur={() => finish(true)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          finish(false)
        } else if (e.key === 'Enter' && (!multiline || e.ctrlKey || e.metaKey)) {
          e.preventDefault()
          e.currentTarget.blur()
        }
      }}
      onPaste={(e) => {
        e.preventDefault()
        const text = e.clipboardData.getData('text/plain')
        document.execCommand('insertText', false, multiline ? text : text.replace(/\n/g, ' '))
      }}
    />
  )
}

/**
 * Any text in a section.
 *  path:     where the text lives in section.content (e.g. "name1", "events.2.name")
 *  role:     default font role ('script' | 'heading' | 'body')
 *  size:     base font size in px
 *  display:  optional formatted value (dates); such texts are moved/styled in place
 *            but their value is changed in the side panel.
 *            One value shown in pieces uses "date#day", "date#month"...: each piece is styled on its
 *            own and all of them are changed in the "date" field.
 */
export function EditableText({ sectionId, path, as: Tag = 'div', role = 'body', size = 16, style, className = '', multiline = false, display, maxLength, anim }) {
  const ctx = useInvite()
  const section = ctx.doc.sections.find((s) => s.id === sectionId)
  const raw = getPath(section?.content, path)
  const value = raw == null ? '' : String(raw)
  const st = section?.styles?.[path] || {}
  const isEdit = ctx.mode === 'edit' && ctx.editor
  const [editing, setEditing] = useState(false)
  const [drag, setDrag] = useState(null)

  const selection = ctx.editor?.selection
  const selected = Boolean(isEdit && selection?.kind === 'text' && selection.sectionId === sectionId && selection.key === path)
  const editableInline = display === undefined

  useEffect(() => {
    if (!selected && editing) setEditing(false)
  }, [selected, editing])

  // "Edit" button in the toolbar asks the selected text to start typing.
  const editRequest = ctx.editor?.editRequest
  useEffect(() => {
    if (selected && editableInline && editRequest) setEditing(true)
  }, [editRequest]) // eslint-disable-line react-hooks/exhaustive-deps

  const handlers = useDragSelect({
    selected,
    scale: ctx.editor?.scale || 1,
    onSelect: () => ctx.editor.select({ sectionId, kind: 'text', key: path }),
    onDrag: (mx, my) => setDrag({ dx: (st.dx || 0) + mx, dy: (st.dy || 0) + my }),
    onDrop: (mx, my) => {
      setDrag(null)
      ctx.editor.update((d) => setTextStyle(d, sectionId, path, { dx: Math.round((st.dx || 0) + mx), dy: Math.round((st.dy || 0) + my) }))
    },
    onCancel: () => setDrag(null),
    onTapSelected: () => (editableInline ? setEditing(true) : ctx.editor.focusField?.(sectionId, path.split('#')[0])),
  })

  const shown = display !== undefined ? display : value
  const fit = Boolean(ctx.doc.fit)
  const typography = resolveTextStyle(ctx, { role, size, st })
  const textRef = useRef(null)
  // Paragraphs keep their size and break an overlong word; single lines (names, titles) shrink.
  const fittedSize = useFitText(textRef, { enabled: fit && !multiline && !st.hidden && !editing, size: typography.fontSize, font: typography.fontFamily, text: String(shown) })

  if (st.hidden) return null
  // Empty texts take no space in the editor either, so it matches the published invite exactly.
  if (!editing && !String(shown).trim()) return null

  const dx = drag ? drag.dx : st.dx || 0
  const dy = drag ? drag.dy : st.dy || 0
  const computed = {
    whiteSpace: multiline ? 'pre-line' : undefined,
    ...style,
    ...typography,
  }
  if (fit) {
    computed.overflowWrap = 'break-word'
    computed.minWidth ??= 0
    computed.maxWidth ??= '100%'
    if (fittedSize) computed.fontSize = fittedSize
  }
  if (Tag === 'span') computed.display = 'inline-block'
  if (dx || dy) computed.transform = `translate(${dx}px, ${dy}px) ${style?.transform || ''}`

  if (!isEdit) {
    return (
      <Tag ref={textRef} className={className} style={computed}>
        {anim ? <Glyphs text={String(shown)} by={anim} /> : shown}
      </Tag>
    )
  }

  if (editing) {
    return (
      <InlineEditor
        key="editing"
        Tag={Tag}
        initial={value}
        style={computed}
        className={className}
        multiline={multiline}
        maxLength={maxLength}
        onDone={(text) => {
          setEditing(false)
          if (text !== null && text !== value) ctx.editor.update((d) => setContent(d, sectionId, path, text), `text:${sectionId}:${path}`)
        }}
      />
    )
  }

  return (
    <Tag
      ref={textRef}
      data-fitted={fittedSize ? '' : undefined}
      className={`${className} v2-editable${selected ? ' is-selected' : ''}${drag ? ' is-dragging' : ''}`}
      style={computed}
      title={selected ? (editableInline ? 'Click to type · drag to move' : 'Drag to move · change in the panel') : 'Click to select'}
      {...handlers.text}
    >
      {shown}
      {selected && <MoveHandle {...handlers.handle} />}
    </Tag>
  )
}

/** A photo slot. In the editor a click opens the file picker. */
export function EditableImage({ sectionId, path, className, style, placeholder, alwaysPlaceholder = false, alt = '' }) {
  const ctx = useInvite()
  const section = ctx.doc.sections.find((s) => s.id === sectionId)
  const src = safeImage(getPath(section?.content, path))
  const isEdit = ctx.mode === 'edit' && ctx.editor

  if (!isEdit) {
    if (src) return <img src={src} alt={alt} className={className} style={style} loading="lazy" decoding="async" draggable={false} />
    return alwaysPlaceholder || ctx.demo ? placeholder || null : null
  }
  return (
    <div
      className={`v2-image-slot ${className || ''}`}
      style={{ ...style, position: 'relative' }}
      role="button"
      title="Click to choose a photo"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={() => {
        // Not on pointer down: a swipe that starts on a photo must scroll, not open the photo picker.
        ctx.editor.select({ sectionId })
        ctx.editor.pickImage(sectionId, path)
      }}
    >
      {src ? <img src={src} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} draggable={false} /> : placeholder}
      <span className="v2-image-badge">{src ? 'Change photo' : 'Add photo'}</span>
    </div>
  )
}

function FreeLayer({ section, layer }) {
  const ctx = useInvite()
  const isEdit = ctx.mode === 'edit' && ctx.editor
  const [editing, setEditing] = useState(false)
  const [drag, setDrag] = useState(null)
  const layerRef = useRef(null)
  const selection = ctx.editor?.selection
  const selected = Boolean(isEdit && selection?.kind === 'layer' && selection.key === layer.id)

  useEffect(() => {
    if (!selected && editing) setEditing(false)
  }, [selected, editing])

  const editRequest = ctx.editor?.editRequest
  useEffect(() => {
    if (selected && editRequest) setEditing(true)
  }, [editRequest]) // eslint-disable-line react-hooks/exhaustive-deps

  // Position is stored in % of the section, so convert with the section's own size.
  const moved = (mx, my) => {
    const box = layerRef.current.offsetParent
    return { x: layer.x + (mx / box.offsetWidth) * 100, y: layer.y + (my / box.offsetHeight) * 100 }
  }
  const handlers = useDragSelect({
    selected,
    onSelect: () => ctx.editor.select({ sectionId: section.id, kind: 'layer', key: layer.id }),
    scale: ctx.editor?.scale || 1,
    onDrag: (mx, my) => setDrag(moved(mx, my)),
    onDrop: (mx, my) => {
      const { x, y } = moved(mx, my)
      setDrag(null)
      ctx.editor.update((d) => updateLayer(d, section.id, layer.id, { x: Math.round(clamp(x, 2, 98) * 10) / 10, y: Math.round(clamp(y, 1, 99) * 10) / 10 }))
    },
    onCancel: () => setDrag(null),
    onTapSelected: () => setEditing(true),
  })

  if (layer.hidden) return null
  const x = drag ? drag.x : layer.x
  const y = drag ? drag.y : layer.y
  const style = {
    position: 'absolute',
    left: `${x}%`,
    top: `${y}%`,
    transform: 'translate(-50%, -50%)',
    maxWidth: '86%',
    width: 'max-content',
    textAlign: layer.align || 'center',
    color: ctx.palette.text,
    lineHeight: 1.35,
    whiteSpace: 'pre-line',
    zIndex: 5,
    ...resolveTextStyle(ctx, { role: layer.font || 'heading', size: 20, st: layer }),
    ...(ctx.doc.fit ? { overflowWrap: 'break-word' } : null),
  }

  if (!isEdit) return layer.text?.trim() ? <div style={style}>{layer.text}</div> : null

  if (editing) {
    return (
      <InlineEditor
        Tag="div"
        initial={layer.text}
        style={style}
        multiline
        maxLength={400}
        onDone={(text) => {
          setEditing(false)
          if (text !== null && text !== layer.text) ctx.editor.update((d) => updateLayer(d, section.id, layer.id, { text }))
        }}
      />
    )
  }

  return (
    <div
      className={`v2-editable v2-layer${selected ? ' is-selected' : ''}${drag ? ' is-dragging' : ''}`}
      ref={layerRef}
      style={style}
      {...handlers.text}
    >
      {layer.text?.trim() ? layer.text : <span className="v2-placeholder">Your text</span>}
      {selected && <MoveHandle {...handlers.handle} />}
    </div>
  )
}

export function FreeLayers({ section }) {
  if (!section.layers?.length) return null
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 6 }}>
      {section.layers.map((layer) => (
        <div key={layer.id} style={{ pointerEvents: 'auto' }}>
          <FreeLayer section={section} layer={layer} />
        </div>
      ))}
    </div>
  )
}

export function SectionFrame({ section, children, style, className = '' }) {
  const ctx = useInvite()
  const isEdit = ctx.mode === 'edit' && ctx.editor
  const selected = isEdit && ctx.editor.selection?.sectionId === section.id
  const def = SECTION_TYPES[section.type]
  const tap = useTapSelect(() => ctx.editor.select({ sectionId: section.id }))

  if (!isEdit) {
    return (
      <section className={className} style={{ position: 'relative', ...ctx.kit?.sectionStyle, ...style }} data-v2-section={section.type}>
        {children}
        <FreeLayers section={section} />
      </section>
    )
  }

  return (
    <section
      className={`${className} v2-frame${selected ? ' is-selected' : ''}${section.hidden ? ' is-hidden' : ''}`}
      style={{ position: 'relative', ...ctx.kit?.sectionStyle, ...style }}
      data-v2-section-id={section.id}
      {...tap}
    >
      <span className="v2-frame-label">
        {def?.icon} {def?.label}
        {section.hidden ? ' · hidden' : ''}
      </span>
      {children}
      <FreeLayers section={section} />
    </section>
  )
}

export function Reveal({ children, delay = 0, y = 24, style, className }) {
  const ctx = useInvite()
  if (ctx.mode === 'edit') {
    return (
      <div style={style} className={className}>
        {children}
      </div>
    )
  }
  return (
    <motion.div
      style={style}
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

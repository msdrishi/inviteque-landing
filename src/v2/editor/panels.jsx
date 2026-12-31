// Left-side panels of the editor. Everything here is generated from the
// section registry and the template pack, so new sections / templates need no
// new panel code.

import { useEffect, useState } from 'react'
import { getFields, getVariants, SECTION_TYPES, ADDABLE_TYPES } from '../core/sectionRegistry.js'
import { FONT_PAIRS } from '../core/fonts.js'
import { MUSIC_LIBRARY, isTrackAvailable, playTrack, stopMusic } from '../core/music.js'
import {
  addSection,
  canAdd,
  duplicateSection,
  moveSection,
  removeSection,
  reorderList,
  setContent,
  setTextStyle,
  setVariant,
  toggleHidden,
  canHide,
  inviteNames,
} from '../core/document.js'
import { getPath, safeImage, uid } from '../core/utils.js'
import { pageBackground } from '../render/InviteRenderer.jsx'
import { askConfirm } from './dialogs.js'

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-base text-slate-800 sm:text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'

function sectionSummary(section, pack) {
  const c = section.content || {}
  if (section.type === 'hero') return inviteNames(c, pack)
  if (section.type === 'opener') return getVariants('opener', pack).find((v) => v.id === section.variant)?.label
  if (section.type === 'venue') return c.name
  if (section.type === 'schedule') return `${(c.events || []).length} events`
  if (section.type === 'photos') return `${(c.cards || []).filter((x) => x.src).length} photos`
  return c.title
}

// ---------------------------------------------------------------------------
// Sections list
// ---------------------------------------------------------------------------

export function SectionsPanel({ doc, pack, selection, update, select, onOpen, scrollTo }) {
  const [dragId, setDragId] = useState(null)
  const [overIndex, setOverIndex] = useState(null)
  const [adding, setAdding] = useState(false)

  return (
    <div className="flex flex-col gap-2 p-4">
      <p className="mb-1 text-xs leading-relaxed text-slate-500">Click a section to edit it. Use ↑ ↓ to change the order, or drag ⋮⋮ with a mouse. {canHide('opener', pack) ? 'Hero is' : 'Tap-to-open and Hero are'} always part of the invite.</p>
      {doc.sections.map((s, index) => {
        const def = SECTION_TYPES[s.type]
        const active = selection?.sectionId === s.id
        return (
          <div
            key={s.id}
            draggable={!def.locked}
            onDragStart={(e) => {
              setDragId(s.id)
              e.dataTransfer.effectAllowed = 'move'
            }}
            onDragEnd={() => {
              setDragId(null)
              setOverIndex(null)
            }}
            onDragOver={(e) => {
              if (!dragId) return
              e.preventDefault()
              setOverIndex(index)
            }}
            onDrop={(e) => {
              e.preventDefault()
              if (dragId) update((d) => moveSection(d, dragId, index))
              setDragId(null)
              setOverIndex(null)
            }}
            className={[
              'group flex items-center gap-2 rounded-xl border bg-white px-2 py-2 transition',
              active ? 'border-indigo-500 ring-2 ring-indigo-100' : 'border-slate-200 hover:border-slate-300',
              overIndex === index && dragId && dragId !== s.id ? 'border-t-4 border-t-indigo-500' : '',
              dragId === s.id ? 'opacity-40' : '',
              s.hidden ? 'bg-slate-50' : '',
            ].join(' ')}
          >
            <span className={['w-5 flex-none select-none text-center text-slate-300', def.locked ? '' : 'hidden sm:inline', def.locked ? '' : 'cursor-grab hover:text-slate-500'].join(' ')} title={def.locked ? 'Fixed position' : 'Drag to reorder'}>
              {def.locked ? '🔒' : '⋮⋮'}
            </span>
            <button
              type="button"
              className="flex min-w-0 flex-1 items-center gap-2 text-left"
              onClick={() => {
                select({ sectionId: s.id })
                scrollTo(s.id)
                onOpen(s.id)
              }}
            >
              <span className="text-lg">{def.icon}</span>
              <span className="min-w-0">
                <span className={['block text-sm font-semibold', s.hidden ? 'text-slate-400 line-through' : 'text-slate-800'].join(' ')}>{def.label}</span>
                <span className="block truncate text-[11px] text-slate-400">{sectionSummary(s, pack) || def.description}</span>
              </span>
            </button>
            {def.locked && canHide(s.type, pack) ? (
              <IconBtn title={s.hidden ? 'Show on invite' : 'Hide from invite'} onClick={() => update((d) => toggleHidden(d, s.id, pack))}>
                {s.hidden ? '🙈' : '👁'}
              </IconBtn>
            ) : null}
            {!def.locked && (
              <span className="flex flex-none items-center sm:gap-0.5">
                <IconBtn title={`Move ${def.label} up`} disabled={index <= 2} onClick={() => update((d) => moveSection(d, s.id, index - 1))}>
                  ↑
                </IconBtn>
                <IconBtn title={`Move ${def.label} down`} disabled={index === doc.sections.length - 1} onClick={() => update((d) => moveSection(d, s.id, index + 1))}>
                  ↓
                </IconBtn>
                <IconBtn title={s.hidden ? 'Show on invite' : 'Hide from invite'} onClick={() => update((d) => toggleHidden(d, s.id, pack))}>
                  {s.hidden ? '🙈' : '👁'}
                </IconBtn>
                {canAdd(doc, s.type) && (
                  <IconBtn title="Duplicate" onClick={() => update((d) => duplicateSection(d, s.id))}>
                    ⧉
                  </IconBtn>
                )}
                <IconBtn
                  title="Remove section"
                  danger
                  onClick={async () => {
                    const ok = await askConfirm({ title: `Remove ${def.label}?`, message: 'This section will be taken off your invite. You can bring it back with Undo.', confirmText: 'Remove', danger: true })
                    if (ok) update((d) => removeSection(d, s.id), null, null)
                  }}
                >
                  ✕
                </IconBtn>
              </span>
            )}
          </div>
        )
      })}

      {adding ? (
        <div className="mt-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-800">Add a section</span>
            <button type="button" className="text-xs font-semibold text-slate-500 hover:text-slate-800" onClick={() => setAdding(false)}>
              Close
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {ADDABLE_TYPES.map((type) => {
              const def = SECTION_TYPES[type]
              const ok = canAdd(doc, type)
              return (
                <button
                  key={type}
                  type="button"
                  disabled={!ok}
                  onClick={() => {
                    const newId = uid(type)
                    update((d) => addSection(d, type, pack, selection?.sectionId, newId).doc)
                    setAdding(false)
                    setTimeout(() => {
                      if (newId) {
                        select({ sectionId: newId })
                        scrollTo(newId)
                        onOpen(newId)
                      }
                    }, 50)
                  }}
                  className={['rounded-xl border p-2.5 text-left transition', ok ? 'border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40' : 'cursor-not-allowed border-slate-100 opacity-40'].join(' ')}
                >
                  <span className="text-lg">{def.icon}</span>
                  <span className="block text-xs font-bold text-slate-800">{def.label}</span>
                  <span className="block text-[10.5px] leading-snug text-slate-500">{ok ? `${def.description}${type === 'rsvp' && !pack.rsvpIncluded ? ' Paid add-on (+₹500).' : ''}` : 'Limit reached'}</span>
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setAdding(true)} className="mt-2 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
          + Add section
        </button>
      )}
    </div>
  )
}

function IconBtn({ children, title, onClick, danger, disabled }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={['grid h-10 w-8 place-items-center rounded-lg text-xs transition disabled:opacity-25 sm:h-7 sm:w-7', danger ? 'text-slate-400 hover:bg-red-50 hover:text-red-600' : 'text-slate-500 hover:bg-slate-100'].join(' ')}
    >
      {children}
    </button>
  )
}

// ---------------------------------------------------------------------------
// Content form for one section
// ---------------------------------------------------------------------------

function HiddenPill({ section, path, update }) {
  if (!section.styles?.[path]?.hidden) return null
  return (
    <button
      type="button"
      className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 hover:bg-amber-200"
      onClick={() => update((d) => setTextStyle(d, section.id, path, { hidden: undefined }))}
      title="This text is removed from the invite. Click to show it again."
    >
      Removed · show again
    </button>
  )
}

function Field({ field, section, path, update, pickImage }) {
  const value = getPath(section.content, path) ?? ''
  const id = `v2-field-${section.id}-${path}`
  const set = (v) => update((d) => setContent(d, section.id, path, v), `field:${section.id}:${path}`)
  const label = (
    <label htmlFor={id} className="mb-1 flex items-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
      {field.label}
      <HiddenPill section={section} path={path} update={update} />
      {field.max && typeof value === 'string' && value.length > field.max * 0.8 ? (
        <span className="ml-auto font-medium normal-case tracking-normal text-slate-400">
          {value.length}/{field.max}
        </span>
      ) : null}
    </label>
  )

  if (field.type === 'image') {
    const src = safeImage(value)
    return (
      <div>
        {label}
        <div className="flex items-center gap-3">
          <div className="grid h-16 w-16 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-xl">{src ? <img src={src} alt="" className="h-full w-full object-cover" /> : '🖼'}</div>
          <button type="button" id={id} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50" onClick={() => pickImage(section.id, path)}>
            {src ? 'Change' : 'Choose photo'}
          </button>
          {src ? (
            <button type="button" className="text-xs font-semibold text-red-600 hover:underline" onClick={() => set('')}>
              Remove
            </button>
          ) : null}
        </div>
      </div>
    )
  }
  if (field.type === 'textarea') {
    return (
      <div>
        {label}
        <textarea id={id} className={`${inputCls} min-h-[84px] resize-y`} value={value} maxLength={field.max} placeholder={field.placeholder} onChange={(e) => set(e.target.value)} />
      </div>
    )
  }
  if (field.type === 'select') {
    return (
      <div>
        {label}
        <select id={id} className={inputCls} value={value || field.options[0].value} onChange={(e) => set(e.target.value)}>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    )
  }
  const type = field.type === 'date' ? 'date' : field.type === 'time' ? 'time' : field.type === 'url' ? 'url' : 'text'
  return (
    <div>
      {label}
      <input id={id} type={type} className={inputCls} value={value} maxLength={field.max} placeholder={field.placeholder} list={field.suggestions ? `${id}-list` : undefined} onChange={(e) => set(e.target.value)} />
      {field.suggestions ? (
        <datalist id={`${id}-list`}>
          {field.suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      ) : null}
      {field.help ? <p className="mt-1 text-[11px] text-slate-400">{field.help}</p> : null}
    </div>
  )
}

function ListField({ field, hidden, section, update, pickImage }) {
  const items = getPath(section.content, field.key) || []
  const [open, setOpen] = useState(0)
  const setItems = (next) => update((d) => setContent(d, section.id, field.key, next))
  const move = (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= items.length) return
    const order = items.map((_, x) => x)
    ;[order[i], order[j]] = [order[j], order[i]]
    update((d) => reorderList(d, section.id, field.key, order))
    setOpen(j)
  }
  return (
    <div>
      <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
        {field.label} <span className="font-medium normal-case text-slate-400">({items.length}/{field.maxItems})</span>
      </div>
      <div className="flex flex-col gap-2">
        {items.map((item, i) => (
          <div key={i} className="rounded-xl border border-slate-200 bg-slate-50/60">
            <div className="flex items-center gap-1 px-3 py-2">
              <button type="button" className="min-w-0 flex-1 truncate text-left text-sm font-semibold text-slate-700" onClick={() => setOpen(open === i ? -1 : i)}>
                {open === i ? '▾' : '▸'} {item.name || item.heading || item.caption || `${field.itemLabel} ${i + 1}`}
              </button>
              <IconBtn title="Move up" onClick={() => move(i, -1)}>
                ↑
              </IconBtn>
              <IconBtn title="Move down" onClick={() => move(i, 1)}>
                ↓
              </IconBtn>
              <IconBtn title={`Remove ${field.itemLabel.toLowerCase()}`} danger onClick={() => update((d) => reorderList(d, section.id, field.key, items.map((_, x) => x).filter((x) => x !== i)))}>
                ✕
              </IconBtn>
            </div>
            {open === i && (
              <div className="flex flex-col gap-3 border-t border-slate-200 bg-white p-3">
                {field.itemFields.filter((f) => !hidden.includes(f.key)).map((f) => (
                  <Field key={f.key} field={f} section={section} path={`${field.key}.${i}.${f.key}`} update={update} pickImage={pickImage} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      {items.length < field.maxItems && (
        <button
          type="button"
          className="mt-2 w-full rounded-xl border border-dashed border-slate-300 py-2 text-xs font-semibold text-slate-600 hover:border-indigo-400 hover:text-indigo-600"
          onClick={() => {
            setItems([...items, { ...field.newItem }])
            setOpen(items.length)
          }}
        >
          + Add {field.itemLabel.toLowerCase()}
        </button>
      )}
    </div>
  )
}

/** Texts taken off the invite that have no field of their own above, so they can still be brought back. */
function RemovedTexts({ section, fields, update }) {
  const own = (path) => !path.includes('#') && fields.some((f) => (f.type === 'list' ? path.startsWith(`${f.key}.`) : f.key === path))
  const removed = Object.entries(section.styles || {}).filter(([path, st]) => st.hidden && !own(path))
  if (!removed.length) return null
  return (
    <button
      type="button"
      className="rounded-xl bg-amber-50 p-3 text-left text-xs font-semibold text-amber-900 hover:bg-amber-100"
      onClick={() => update((d) => removed.reduce((next, [path]) => setTextStyle(next, section.id, path, { hidden: undefined }), d))}
    >
      {removed.length === 1 ? '1 text was' : `${removed.length} texts were`} removed from this section. Show again
    </button>
  )
}

export function SectionForm({ pack, section, update, onBack, pickImage, onAddText }) {
  const def = SECTION_TYPES[section.type]
  const hidden = pack.hideFields?.[section.type] || []
  const fields = getFields(section.type, pack)
  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onBack} className="rounded-lg px-2 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100">
          ← All sections
        </button>
      </div>
      <div className="flex items-start gap-3">
        <span className="text-2xl">{def.icon}</span>
        <div>
          <h3 className="text-base font-bold text-slate-900">{def.label}</h3>
          <p className="text-xs text-slate-500">{def.description}</p>
        </div>
      </div>

      {getVariants(section.type, pack).length > 1 ? (
        <div>
          <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Style</div>
          <div className="grid grid-cols-3 gap-2">
            {getVariants(section.type, pack).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => update((d) => setVariant(d, section.id, v.id))}
                className={['rounded-xl border px-2 py-2.5 text-xs font-semibold transition', section.variant === v.id ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'].join(' ')}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {fields.map((field) =>
        field.type === 'list' ? (
          <ListField key={field.key} field={field} hidden={hidden} section={section} update={update} pickImage={pickImage} />
        ) : (
          <Field key={field.key} field={field} section={section} path={field.key} update={update} pickImage={pickImage} />
        )
      )}

      <RemovedTexts section={section} fields={fields} update={update} />

      <div className="rounded-xl bg-indigo-50/70 p-3 text-xs leading-relaxed text-indigo-900">
        <b>Tip:</b> click any text on the phone to select it, click again to type, or drag it to move it.
        <button type="button" onClick={onAddText} className="mt-2 block w-full rounded-lg bg-white py-2 text-xs font-bold text-indigo-700 shadow-sm hover:bg-indigo-100">
          + Add a free text box to this section
        </button>
      </div>
      {section.type === 'rsvp' && !pack.rsvpIncluded ? <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">RSVP is a paid add-on (+₹500). Keep this section visible to include it at checkout, or hide it to skip.</p> : null}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Design: palette, background, fonts
// ---------------------------------------------------------------------------

export function DesignPanel({ doc, pack, update }) {
  const setTheme = (patch) => update((d) => ({ ...d, theme: { ...d.theme, ...patch } }))
  return (
    <div className="flex flex-col gap-6 p-4">
      <div>
        <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">Colour palette</h4>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(pack.palettes).map(([id, p]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTheme({ palette: id })}
              className={['rounded-xl border p-2.5 text-left transition', doc.theme.palette === id ? 'border-indigo-500 ring-2 ring-indigo-100' : 'border-slate-200 hover:border-slate-300'].join(' ')}
            >
              <div className="flex h-8 overflow-hidden rounded-lg">
                {[p.bg, p.primary, p.accent, p.deep].map((c) => (
                  <span key={c} className="flex-1" style={{ background: c }} />
                ))}
              </div>
              <span className="mt-1.5 block text-xs font-semibold text-slate-700">{p.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">Background</h4>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(pack.backgrounds).map(([id, b]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTheme({ background: id })}
              className={['overflow-hidden rounded-xl border text-left transition', doc.theme.background === id ? 'border-indigo-500 ring-2 ring-indigo-100' : 'border-slate-200 hover:border-slate-300'].join(' ')}
            >
              <div className="h-16" style={b.thumb ? { background: `url(${b.thumb}) bottom / cover` } : pageBackground(pack.palettes[doc.theme.palette], b)} />
              <span className="block px-2.5 py-1.5 text-xs font-semibold text-slate-700">{b.label}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-slate-400">Backgrounds are designed by Inviteque to keep every invite beautiful.</p>
      </div>

      <div>
        <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">Fonts</h4>
        <div className="flex flex-col gap-2">
          {pack.fontPairs.map((id) => {
            const f = FONT_PAIRS[id]
            const hero = doc.sections.find((s) => s.type === 'hero')?.content || {}
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTheme({ fontPair: id })}
                className={['rounded-xl border px-3 py-2.5 text-left transition', doc.theme.fontPair === id ? 'border-indigo-500 ring-2 ring-indigo-100' : 'border-slate-200 hover:border-slate-300'].join(' ')}
              >
                <span className="block truncate text-[28px] leading-tight text-slate-800" style={{ fontFamily: f.script }}>
                  {inviteNames(hero, pack) || 'Ananya & Rohan'}
                </span>
                <span className="block text-sm text-slate-600" style={{ fontFamily: f.heading }}>
                  {f.label}
                </span>
                <span className="block text-[11px] text-slate-400" style={{ fontFamily: f.body }}>
                  {f.sample}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Music
// ---------------------------------------------------------------------------

export function MusicPanel({ doc, update }) {
  const [playing, setPlaying] = useState(null)
  const [available, setAvailable] = useState({})

  useEffect(() => {
    let active = true
    Promise.all(MUSIC_LIBRARY.map(async (t) => [t.id, await isTrackAvailable(t)])).then((pairs) => active && setAvailable(Object.fromEntries(pairs)))
    return () => {
      active = false
      stopMusic()
    }
  }, [])

  const enabled = doc.music?.enabled !== false
  return (
    <div className="flex flex-col gap-4 p-4">
      <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-3">
        <span>
          <span className="block text-sm font-semibold text-slate-800">Background music</span>
          <span className="block text-xs text-slate-500">Starts when guests tap to open</span>
        </span>
        <input type="checkbox" className="h-5 w-5 accent-indigo-600" checked={enabled} onChange={(e) => update((d) => ({ ...d, music: { ...d.music, enabled: e.target.checked } }))} />
      </label>

      <div className={enabled ? '' : 'pointer-events-none opacity-40'}>
        <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">Choose a track</h4>
        <div className="flex flex-col gap-2">
          {MUSIC_LIBRARY.filter((t) => !t.only || t.only.includes(doc.templateId)).map((t) => {
            const ok = available[t.id]
            const selected = doc.music?.trackId === t.id
            return (
              <div key={t.id} className={['flex items-center gap-3 rounded-xl border px-3 py-2.5 transition', selected ? 'border-indigo-500 bg-indigo-50/50' : 'border-slate-200 bg-white', ok === false ? 'opacity-50' : ''].join(' ')}>
                <button
                  type="button"
                  disabled={!ok}
                  onClick={() => {
                    if (playing === t.id) {
                      stopMusic()
                      setPlaying(null)
                    } else if (playTrack(t.id)) setPlaying(t.id)
                  }}
                  className="grid h-9 w-9 flex-none place-items-center rounded-full bg-slate-900 text-xs text-white disabled:bg-slate-300"
                  title={playing === t.id ? 'Stop' : 'Listen'}
                >
                  {playing === t.id ? '■' : '▶'}
                </button>
                <button type="button" disabled={!ok} className="min-w-0 flex-1 text-left" onClick={() => update((d) => ({ ...d, music: { ...d.music, trackId: t.id } }))}>
                  <span className="block text-sm font-semibold text-slate-800">{t.title}</span>
                  <span className="block text-xs text-slate-500">{ok === false ? 'Coming soon' : t.mood}</span>
                </button>
                {selected ? <span className="text-xs font-bold text-indigo-600">Selected</span> : null}
              </div>
            )
          })}
        </div>
      </div>
      <p className="rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500">
        Every track here is copyright-safe instrumental music made or licensed for Inviteque. To protect your invite from copyright takedowns, film songs can't be uploaded.
      </p>
    </div>
  )
}

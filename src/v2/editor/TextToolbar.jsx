// The floating "Figma style" toolbar for the selected text or text box.
import { FONT_ROLES } from '../core/fonts.js'
import { removeLayer, resetTextStyle, setTextStyle, updateLayer } from '../core/document.js'
import { clamp } from '../core/utils.js'

const COLOR_TOKENS = [
  ['primary', 'Main'],
  ['accent', 'Gold'],
  ['text', 'Text'],
  ['muted', 'Soft'],
  ['light', 'Light'],
]

function Btn({ active, onClick, title, children, danger }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={typeof children === 'string' ? undefined : title}
      onClick={onClick}
      className={[
        'h-10 min-w-10 flex-none whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition lg:h-8 lg:min-w-8',
        danger ? 'text-red-600 hover:bg-red-50' : active ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100',
      ].join(' ')}
    >
      {children}
    </button>
  )
}

const Sep = () => <span className="mx-1 h-6 w-px flex-none bg-slate-200" />

/** `docked`: one row along the bottom of a phone, swiped sideways. Otherwise a floating bar. */
export default function TextToolbar({ docked = false, doc, pack, selection, update, select, onEditText }) {
  if (!selection || (selection.kind !== 'text' && selection.kind !== 'layer')) return null
  const section = doc.sections.find((s) => s.id === selection.sectionId)
  if (!section) return null
  const isLayer = selection.kind === 'layer'
  const layer = isLayer ? section.layers?.find((l) => l.id === selection.key) : null
  if (isLayer && !layer) return null
  const st = isLayer ? layer : section.styles?.[selection.key] || {}
  const palette = pack.palettes[doc.theme.palette]

  const patch = (p) =>
    update(
      (d) => (isLayer ? updateLayer(d, section.id, layer.id, p) : setTextStyle(d, section.id, selection.key, p)),
      `style:${section.id}:${selection.key}:${Object.keys(p).join(',')}`
    )
  const scale = st.scale || 1
  const moved = isLayer ? false : Boolean(st.dx || st.dy)

  const bigger = () => {
    // Already as large as its column allows: a higher number would change nothing on the invite.
    if (document.querySelector('.v2-editable.is-selected[data-fitted]')) return
    patch({ scale: clamp(Math.round((scale + 0.1) * 10) / 10, 0.5, 2.5) })
  }

  const edit = (
    <Btn onClick={onEditText} title="Type new text">
      ✎ Edit
    </Btn>
  )
  const done = (
    <Btn onClick={() => select({ sectionId: section.id })} title="Done" active={docked}>
      ✓
    </Btn>
  )

  const fonts = (
    <>
      {FONT_ROLES.map((r) => (
        <Btn key={r.id} active={(st.font || (isLayer ? 'heading' : null)) === r.id} onClick={() => patch({ font: st.font === r.id && !isLayer ? undefined : r.id })} title={`${r.label} font`}>
          {r.label}
        </Btn>
      ))}
    </>
  )
  const size = (
    <>
      <Btn onClick={() => patch({ scale: clamp(Math.round((scale - 0.1) * 10) / 10, 0.5, 2.5) })} title="Smaller">
        A−
      </Btn>
      <span className="w-10 flex-none text-center text-[11px] font-semibold text-slate-500">{Math.round(scale * 100)}%</span>
      <Btn onClick={bigger} title="Bigger">
        A+
      </Btn>
    </>
  )
  const align = (
    <>
      {['left', 'center', 'right'].map((a) => (
        <Btn key={a} active={st.align === a} onClick={() => patch({ align: st.align === a ? undefined : a })} title={`Align ${a}`}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            {a === 'left' && <path d="M4 6h16M4 12h10M4 18h14" />}
            {a === 'center' && <path d="M4 6h16M7 12h10M5 18h14" />}
            {a === 'right' && <path d="M4 6h16M10 12h10M6 18h14" />}
          </svg>
        </Btn>
      ))}
    </>
  )
  const colours = (
    <>
      {COLOR_TOKENS.map(([token, label]) => (
        <button
          key={token}
          type="button"
          title={`${label} colour`}
          aria-label={`${label} colour`}
          onClick={() => patch({ color: st.color === token ? undefined : token })}
          className={['mx-1.5 h-7 w-7 flex-none rounded-full border transition lg:mx-0.5 lg:h-6 lg:w-6', st.color === token ? 'ring-2 ring-indigo-500 ring-offset-1' : 'border-slate-300'].join(' ')}
          style={{ background: palette[token] }}
        />
      ))}
    </>
  )
  const putBack = moved ? (
    <Btn onClick={() => patch({ dx: undefined, dy: undefined })} title="Put it back where it was">
      ↺ Position
    </Btn>
  ) : null
  const remove = (
    <>
      {!isLayer && Object.keys(st).length > 0 ? (
        <Btn onClick={() => update((d) => resetTextStyle(d, section.id, selection.key))} title="Undo all style changes on this text">
          Reset
        </Btn>
      ) : null}
      {isLayer ? (
        <Btn
          danger
          onClick={() => {
            update((d) => removeLayer(d, section.id, layer.id), null, { sectionId: section.id })
          }}
          title="Delete this text box"
        >
          Delete
        </Btn>
      ) : (
        <Btn
          danger
          onClick={() => {
            update((d) => setTextStyle(d, section.id, selection.key, { hidden: true }), null, { sectionId: section.id })
          }}
          title="Remove this text from the invite (you can bring it back from the panel)"
        >
          Remove
        </Btn>
      )}
    </>
  )

  if (docked) {
    return (
      <div role="toolbar" aria-label="Text tools" className="flex h-14 items-center">
        <div className="v2-hscroll flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto px-2">
          {edit}
          {putBack}
          <Sep />
          {size}
          <Sep />
          {colours}
          <Sep />
          {align}
          <Sep />
          {fonts}
          <Sep />
          {remove}
        </div>
        <div className="flex-none border-l border-slate-200 px-2">{done}</div>
      </div>
    )
  }
  return (
    <div role="toolbar" aria-label="Text tools" className="flex flex-wrap items-center gap-0.5 rounded-2xl border border-slate-200 bg-white/95 px-2 py-1.5 shadow-lg backdrop-blur" onPointerDown={(e) => e.stopPropagation()}>
      <span className="px-2 text-[11px] font-bold uppercase tracking-wider text-indigo-600">{isLayer ? 'Text box' : 'Text'}</span>
      <Sep />
      {fonts}
      <Sep />
      {size}
      <Sep />
      {align}
      <Sep />
      {colours}
      <Sep />
      {edit}
      {putBack}
      {remove}
      {done}
    </div>
  )
}

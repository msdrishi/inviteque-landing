// Renders the in-app pop-ups opened with showMessage / askConfirm (dialogs.js).
import { useEffect, useRef, useState } from 'react'
import { dialogQueue } from './dialogs.js'

export function DialogHost() {
  const [items, setItems] = useState(() => dialogQueue.take())
  const okRef = useRef(null)

  useEffect(() => dialogQueue.listen(() => setItems((list) => [...list, ...dialogQueue.take()])), [])

  const current = items[0]

  useEffect(() => {
    if (!current) return
    okRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') close(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!current) return null

  function close(answer) {
    current.resolve(current.kind === 'confirm' ? answer : undefined)
    setItems((list) => list.slice(1))
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/45 p-5 font-saas backdrop-blur-[2px]" onClick={() => close(false)}>
      <div role="dialog" aria-modal="true" aria-labelledby="v2-dialog-title" className="v2-dialog w-full max-w-sm rounded-2xl bg-white p-6 text-left shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h2 id="v2-dialog-title" className="text-base font-bold text-slate-900">
          {current.title}
        </h2>
        {current.message ? <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">{current.message}</p> : null}
        <div className="mt-6 flex justify-end gap-2">
          {current.kind === 'confirm' ? (
            <button type="button" onClick={() => close(false)} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              {current.cancelText}
            </button>
          ) : null}
          <button
            ref={okRef}
            type="button"
            onClick={() => close(true)}
            className={['rounded-full px-5 py-2 text-sm font-semibold text-white shadow', current.danger ? 'bg-red-600 hover:bg-red-700' : 'bg-slate-900 hover:bg-slate-800'].join(' ')}
          >
            {current.confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}

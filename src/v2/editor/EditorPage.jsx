// V2 builder: step 1 (Design, live phone editor) and step 2 (Preview).
// Step 3 (payment) is V2Checkout.jsx.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { API_URL } from '../../config'
import { compressImageForUpload } from '../../utils/imageCompression'
import InvitequeLoader from '../../components/InvitequeLoader.jsx'
import { getPack } from '../templates/registry.js'
import { addLayer, createDocument, normalizeDocument, setContent } from '../core/document.js'
import { useEditorStore } from '../core/store.js'
import { loadDraft, saveDraft } from '../core/draftStorage.js'
import { fileToDataUrl, uid } from '../core/utils.js'
import { stopMusic } from '../core/music.js'
import InviteRenderer from '../render/InviteRenderer.jsx'
import PhoneFrame from './PhoneFrame.jsx'
import TextToolbar from './TextToolbar.jsx'
import { useOverlapWarning } from './useOverlapWarning.js'
import { DesignPanel, MusicPanel, SectionForm, SectionsPanel } from './panels.jsx'
import { DialogHost } from './Dialog.jsx'
import { showMessage } from './dialogs.js'

export const draftKeyFor = (templateId, code) => (code ? `${templateId}__${code}` : templateId)

function useIsDesktop() {
  const query = '(min-width: 1024px)'
  const [is, setIs] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const fn = () => setIs(mq.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])
  return is
}

export function StepBar({ step }) {
  const steps = ['Design', 'Preview', 'Publish']
  return (
    <ol className="flex flex-none items-center gap-1 sm:gap-2">
      {steps.map((label, i) => {
        const n = i + 1
        const state = n < step ? 'done' : n === step ? 'now' : 'next'
        return (
          <li key={label} className="flex items-center gap-1 sm:gap-2">
            <span className={['grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold sm:h-6 sm:w-6', state === 'now' ? 'bg-slate-900 text-white' : state === 'done' ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'].join(' ')}>
              {state === 'done' ? '✓' : n}
            </span>
            <span className={['hidden text-xs font-semibold sm:inline', state === 'now' ? 'text-slate-900' : 'text-slate-400'].join(' ')}>{label}</span>
            {n < steps.length && <span className="h-px w-2 bg-slate-300 sm:w-8" />}
          </li>
        )
      })}
    </ol>
  )
}

/** Loads the document (draft, existing paid invite, or a fresh one) then shows the editor. */
export default function V2EditorPage({ templateId }) {
  const pack = getPack(templateId)
  const [params] = useSearchParams()
  const code = params.get('code')
  const { user } = useAuth()
  const navigate = useNavigate()
  const draftKey = draftKeyFor(templateId, code)
  const [initial, setInitial] = useState(() => {
    if (!pack) return null
    const draft = loadDraft(draftKey)
    // A design that is not published yet can still get the newer text fitting; published ones keep their look.
    if (draft) return normalizeDocument(code ? draft : { ...draft, fit: true }, pack)
    return code ? null : createDocument(pack)
  })
  const [error, setError] = useState('')

  // Editing an invite that was already published: load it from the server once.
  useEffect(() => {
    if (initial || !code || !pack) return
    if (!user?.token) {
      navigate('/login')
      return
    }
    fetch(`${API_URL}/api/invites/${encodeURIComponent(code)}`, { headers: { Authorization: `Bearer ${user.token}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('not found'))))
      .then((data) => {
        const stored = data?.invitationData?.v2Document
        setInitial(normalizeDocument(stored || createDocument(pack), pack))
      })
      .catch(() => setError('We could not load this invitation. Please try again from your account page.'))
  }, [initial, code, pack, user?.token, navigate])

  if (!pack) return <div className="p-10 text-center">Template not found.</div>
  if (error) return <div className="p-10 text-center text-sm text-red-600">{error}</div>
  if (!initial) return <InvitequeLoader fullScreen size="md" />
  return <Editor key={draftKey} pack={pack} initialDoc={initial} draftKey={draftKey} code={code} />
}

function Editor({ pack, initialDoc, draftKey, code }) {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const step = params.get('step') === 'preview' ? 2 : 1
  const { user } = useAuth()
  const isDesktop = useIsDesktop()
  const store = useEditorStore(initialDoc)
  const { doc, selection, update, select, undo, redo, canUndo, canRedo } = store

  const [tab, setTab] = useState('sections')
  const [openSectionId, setOpenSectionId] = useState(null)
  const [saveState, setSaveState] = useState('saved')
  const [editRequest, setEditRequest] = useState(0)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)
  const imageTarget = useRef(null)

  // ---- autosave -----------------------------------------------------------
  const touched = useRef(false)
  useEffect(() => {
    // Just opening the editor is not a design in progress, so nothing is stored until the first change.
    if (doc !== initialDoc) touched.current = true
    if (!touched.current) return
    setSaveState('saving')
    const t = setTimeout(() => setSaveState(saveDraft(draftKey, doc) ? 'saved' : 'full'), 500)
    return () => clearTimeout(t)
  }, [doc, draftKey, initialDoc])

  // ---- selection drives the side panel -----------------------------------
  const selectedSectionId = selection?.sectionId
  useEffect(() => {
    if (selectedSectionId) {
      setOpenSectionId(selectedSectionId)
      setTab('sections')
    }
  }, [selectedSectionId])

  const scrollTo = useCallback((sectionId) => {
    setTimeout(() => document.querySelector(`[data-v2-section-id="${sectionId}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30)
  }, [])

  const pickImage = useCallback((sectionId, path) => {
    imageTarget.current = { sectionId, path }
    fileRef.current?.click()
  }, [])

  const focusField = useCallback((sectionId, path) => {
    setOpenSectionId(sectionId)
    setTab('sections')
    if (!isDesktop) setSheetOpen(true)
    setTimeout(() => {
      const el = document.getElementById(`v2-field-${sectionId}-${path}`)
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      el?.focus()
    }, 80)
  }, [isDesktop])

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    const target = imageTarget.current
    if (!file || !target) return
    if (!file.type.startsWith('image/')) return showMessage('Please choose a photo (JPG, PNG or WebP).', { title: 'Not a photo' })
    if (file.size > 20 * 1024 * 1024) return showMessage('Please choose a photo smaller than 20 MB.', { title: 'Photo too large' })
    setUploading(true)
    try {
      const compressed = await compressImageForUpload(file)
      const dataUrl = await fileToDataUrl(compressed)
      update((d) => setContent(d, target.sectionId, target.path, dataUrl))
    } catch {
      showMessage('We could not read that photo. Please try another one.', { title: 'Photo not added' })
    } finally {
      setUploading(false)
    }
  }

  const addTextBox = useCallback(() => {
    const sectionId = selection?.sectionId || doc.sections.find((s) => s.type === 'hero')?.id
    const id = uid('layer')
    update((d) => addLayer(d, sectionId, {}, id).doc, null, { sectionId, kind: 'layer', key: id })
    setEditRequest((n) => n + 1)
  }, [selection?.sectionId, doc.sections, update])

  // ---- keyboard shortcuts -------------------------------------------------
  useEffect(() => {
    const onKey = (e) => {
      const t = e.target
      const typing = t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)
      if (typing) return
      const mod = e.ctrlKey || e.metaKey
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        e.shiftKey ? redo() : undo()
      } else if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        redo()
      } else if (e.key === 'Escape') select(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undo, redo, select])

  useEffect(() => () => stopMusic(), [])

  const goStep = async (n) => {
    saveDraft(draftKey, doc)
    stopMusic()
    if (n === 3) {
      if (!user) {
        await showMessage('Please log in to publish your invitation. Your design is saved on this device.', { title: 'Log in to publish', okText: 'Log in' })
        navigate('/login')
        return
      }
      navigate(`/builder/${pack.id}/checkout${code ? `?code=${encodeURIComponent(code)}` : ''}`)
      return
    }
    const next = new URLSearchParams(params)
    if (n === 2) next.set('step', 'preview')
    else next.delete('step')
    setParams(next)
    select(null)
  }

  const editorApi = useMemo(
    () => ({ selection, select, update, pickImage, focusField, editRequest }),
    [selection, select, update, pickImage, focusField, editRequest]
  )

  const openSection = doc.sections.find((s) => s.id === openSectionId)
  const selectedIsInlineText = selection?.kind === 'layer' || (selection?.kind === 'text' && !['date', 'time', 'deadline'].some((k) => selection.key.split('#')[0].endsWith(k)))

  const panel = (
    <>
      <div className="flex border-b border-slate-200 bg-white px-2">
        {[
          ['sections', 'Sections'],
          ['design', 'Design'],
          ['music', 'Music'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id)
              if (id === 'sections') setOpenSectionId(null)
            }}
            className={['flex-1 border-b-2 px-3 py-3 text-sm font-semibold transition', tab === id ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-400 hover:text-slate-600'].join(' ')}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto">
        {tab === 'sections' &&
          (openSection ? (
            <SectionForm pack={pack} section={openSection} update={update} pickImage={pickImage} onAddText={addTextBox} onBack={() => { setOpenSectionId(null); select(null) }} />
          ) : (
            <SectionsPanel doc={doc} pack={pack} selection={selection} update={update} select={select} scrollTo={scrollTo} onOpen={setOpenSectionId} />
          ))}
        {tab === 'design' && <DesignPanel doc={doc} pack={pack} update={update} />}
        {tab === 'music' && <MusicPanel doc={doc} update={update} />}
      </div>
    </>
  )

  const textSelected = selection?.kind === 'text' || selection?.kind === 'layer'
  const overlapping = useOverlapWarning(doc, selection)
  const toolbar = (
    <TextToolbar
      docked={!isDesktop}
      doc={doc}
      pack={pack}
      selection={selection}
      update={update}
      select={select}
      onEditText={() => (selectedIsInlineText ? setEditRequest((n) => n + 1) : focusField(selection.sectionId, selection.key.split('#')[0]))}
    />
  )
  const overlapNote = overlapping && (
    <p role="status" className="rounded-full bg-amber-100 px-3 py-1.5 text-center text-xs font-semibold text-amber-900 shadow">
      This text is on top of another text. Move it or make it smaller.
    </p>
  )

  return (
    <div className="flex h-[100dvh] flex-col bg-slate-100 font-saas text-slate-900">
      <DialogHost />
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />

      {/* Top bar */}
      <header className="z-20 flex h-14 flex-none items-center justify-between gap-1 border-b border-slate-200 bg-white px-2 sm:gap-2 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link to="/" aria-label="Home" className="flex h-9 items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:px-3" title="Back to the Inviteque home page (your design is saved)">
            <span aria-hidden="true">←</span>
            <span className="hidden sm:inline">Home</span>
          </Link>
          <img src="/assets/logo/inviteq-logo.webp" alt="Inviteque" className="hidden h-7 w-auto sm:block" />
          <div className="hidden min-w-0 md:block">
            <div className="truncate text-sm font-bold">{pack.name}</div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">Live editor</div>
          </div>
        </div>
        <StepBar step={step} />
        <div className="flex flex-none items-center sm:gap-1.5">
          {step === 1 && (
            <>
              <button type="button" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)" className="grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30">
                ↶
              </button>
              <button type="button" onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)" className="grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30">
                ↷
              </button>
              <span className={['hidden w-16 text-[11px] font-medium xl:inline', saveState === 'full' ? 'text-red-600' : 'text-slate-400'].join(' ')}>
                {saveState === 'saving' ? 'Saving…' : saveState === 'full' ? 'Storage full' : 'Saved ✓'}
              </span>
            </>
          )}
          {step === 2 && (
            <button type="button" onClick={() => goStep(1)} className="mr-1 whitespace-nowrap rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50 sm:px-4">
              ← Edit
            </button>
          )}
          <button type="button" onClick={() => goStep(step + 1)} className="whitespace-nowrap rounded-full bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow hover:bg-slate-800 sm:px-5">
            {step === 1 ? 'Preview →' : 'Continue →'}
          </button>
        </div>
      </header>

      {saveState === 'full' && (
        <div className="bg-red-50 px-4 py-2 text-center text-xs text-red-700">Your browser storage is full, so the latest changes will be lost if you close or refresh this page. You can still continue to publish now, or remove a few photos.</div>
      )}

      {step === 2 ? (
        <PreviewStep doc={doc} pack={pack} isDesktop={isDesktop} />
      ) : (
        <div className={`flex min-h-0 flex-1 ${isDesktop ? '' : 'flex-col'}`}>
          {isDesktop && <aside className="flex w-[380px] flex-none flex-col border-r border-slate-200 bg-slate-50">{panel}</aside>}

          {/* Canvas */}
          <main
            className="relative flex min-h-0 min-w-0 flex-1 flex-col"
            style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '18px 18px' }}
            onPointerDown={(e) => {
              if (e.target === e.currentTarget || e.target.dataset?.canvas) select(null)
            }}
          >
            {isDesktop && (
              <div className="pointer-events-none absolute left-0 right-0 top-3 z-30 flex flex-col items-center gap-2 px-3">
                <div className="pointer-events-auto">{toolbar}</div>
                {overlapNote}
              </div>
            )}
            {!isDesktop && overlapNote && <div className="pointer-events-none absolute inset-x-3 bottom-2 z-30 flex justify-center">{overlapNote}</div>}
            {!selection && isDesktop && (
              <div className="pointer-events-none absolute left-0 right-0 top-4 z-20 text-center text-xs font-medium text-slate-500">Click any text on the phone to edit it · drag to move · double-check on Preview</div>
            )}
            {uploading && <div className="absolute bottom-4 left-1/2 z-30 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white">Optimising photo…</div>}

            <div className={`min-h-0 flex-1 ${isDesktop ? 'pt-14' : ''}`} data-canvas="1">
              {isDesktop ? (
                <PhoneFrame>{(scale) => <InviteRenderer doc={doc} pack={pack} mode="edit" contained editor={{ ...editorApi, scale }} />}</PhoneFrame>
              ) : (
                <div className="h-full">
                  <InviteRenderer doc={doc} pack={pack} mode="edit" contained editor={{ ...editorApi, scale: 1 }} />
                </div>
              )}
            </div>

            {isDesktop && (
              <div className="absolute bottom-5 right-5 z-30 flex flex-col gap-2">
                <button type="button" onClick={addTextBox} className="rounded-full bg-white px-4 py-2.5 text-xs font-bold text-slate-800 shadow-lg ring-1 ring-slate-200 hover:bg-slate-50">
                  + Add text
                </button>
              </div>
            )}
          </main>

          {/* Mobile: bottom bar + sheet. The text tools take the bar's place, so neither ever covers the invite. */}
          {!isDesktop && (
            <>
              {textSelected && <div className="z-40 flex-none border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">{toolbar}</div>}
              <nav className={`z-40 flex-none border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] ${textSelected ? 'hidden' : 'flex h-[calc(57px+env(safe-area-inset-bottom))]'}`}>
                {[
                  ['sections', '☰', 'Sections'],
                  ['design', '🎨', 'Design'],
                  ['music', '♪', 'Music'],
                ].map(([id, icon, label]) => (
                  <button
                    key={id}
                    type="button"
                    className="flex flex-1 flex-col items-center py-2 text-[11px] font-semibold text-slate-600"
                    onClick={() => {
                      setTab(id)
                      setSheetOpen(true)
                    }}
                  >
                    <span className="text-lg leading-none">{icon}</span>
                    {label}
                  </button>
                ))}
                <button type="button" className="flex flex-1 flex-col items-center py-2 text-[11px] font-semibold text-slate-600" onClick={addTextBox}>
                  <span className="text-lg leading-none">T+</span>
                  Text
                </button>
              </nav>
              {sheetOpen && (
                <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/30" onClick={() => setSheetOpen(false)}>
                  <div className="flex h-[70dvh] flex-col overflow-hidden rounded-t-3xl bg-slate-50 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-between bg-white px-4 pt-3">
                      <span className="mx-auto h-1 w-10 rounded-full bg-slate-300" />
                    </div>
                    <div className="flex justify-end bg-white px-3">
                      <button type="button" className="px-2 py-2 text-sm font-semibold text-slate-700" onClick={() => setSheetOpen(false)}>
                        Done
                      </button>
                    </div>
                    {panel}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

function PreviewStep({ doc, pack, isDesktop }) {
  const [device, setDevice] = useState('mobile')
  const [replay, setReplay] = useState(0)

  // On a phone the preview IS the phone: show the invite edge to edge, no phone drawing.
  if (!isDesktop) {
    return (
      <div className="relative min-h-0 flex-1 bg-white">
        <InviteRenderer key={replay} doc={doc} pack={pack} mode="preview" contained desktopSim replayKey={replay} />
        <button
          type="button"
          onClick={() => setReplay((n) => n + 1)}
          className="absolute bottom-[calc(16px+env(safe-area-inset-bottom))] left-4 z-[70] rounded-full bg-slate-900/80 px-3.5 py-2 text-[11px] font-semibold text-white shadow-lg backdrop-blur"
        >
          ↻ Replay opening
        </button>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col" style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '18px 18px' }}>
      <div className="flex flex-none items-center justify-center gap-2 py-3">
        <div className="flex rounded-full bg-white p-1 shadow ring-1 ring-slate-200">
          {[
            ['mobile', '📱 Mobile'],
            ['desktop', '🖥 Desktop'],
          ].map(([id, label]) => (
            <button key={id} type="button" onClick={() => setDevice(id)} className={['rounded-full px-4 py-1.5 text-xs font-semibold transition', device === id ? 'bg-slate-900 text-white' : 'text-slate-600'].join(' ')}>
              {label}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setReplay((n) => n + 1)} className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow ring-1 ring-slate-200 hover:bg-slate-50">
          ↻ Replay opening
        </button>
      </div>
      <div className="min-h-0 flex-1 px-4 pb-4">
        {device === 'mobile' ? (
          <PhoneFrame>{() => <InviteRenderer key={replay} doc={doc} pack={pack} mode="preview" contained replayKey={replay} />}</PhoneFrame>
        ) : (
          <div className="mx-auto flex h-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200">
            <div className="flex flex-none items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
              <span className="h-3 w-3 rounded-full bg-red-400" />
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              <span className="h-3 w-3 rounded-full bg-emerald-400" />
              <span className="ml-3 flex-1 truncate rounded-md bg-white px-3 py-1 text-xs text-slate-500 ring-1 ring-slate-200">inviteque.com/templates/{pack.id}/your-link</span>
            </div>
            <div className="min-h-0 flex-1">
              <InviteRenderer key={replay} doc={doc} pack={pack} mode="preview" contained desktopSim replayKey={replay} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Editor state: the document + undo/redo history + current selection.
import { useMemo, useReducer } from 'react'

const HISTORY_LIMIT = 80
const COALESCE_MS = 900

function reducer(state, action) {
  switch (action.type) {
    case 'update': {
      const next = action.fn(state.doc)
      if (!next || next === state.doc) {
        return action.selection !== undefined ? { ...state, selection: action.selection } : state
      }
      const now = Date.now()
      // Typing in the same field merges into one undo step.
      const coalesce = action.key && action.key === state.lastKey && now - state.lastAt < COALESCE_MS
      return {
        ...state,
        doc: next,
        past: coalesce ? state.past : [...state.past, state.doc].slice(-HISTORY_LIMIT),
        future: [],
        lastKey: action.key || null,
        lastAt: now,
        selection: action.selection !== undefined ? action.selection : state.selection,
      }
    }
    case 'undo': {
      if (!state.past.length) return state
      const prev = state.past[state.past.length - 1]
      return { ...state, doc: prev, past: state.past.slice(0, -1), future: [state.doc, ...state.future], lastKey: null }
    }
    case 'redo': {
      if (!state.future.length) return state
      const [next, ...rest] = state.future
      return { ...state, doc: next, past: [...state.past, state.doc], future: rest, lastKey: null }
    }
    case 'select':
      return { ...state, selection: action.selection }
    case 'reset':
      return { doc: action.doc, past: [], future: [], selection: null, lastKey: null, lastAt: 0 }
    default:
      return state
  }
}

/**
 * selection: null
 *          | { sectionId }
 *          | { sectionId, kind: 'text',  key }   key = content path, e.g. "name1" or "events.2.name"
 *          | { sectionId, kind: 'layer', key }   key = layer id
 */
export function useEditorStore(initialDoc) {
  const [state, dispatch] = useReducer(reducer, null, () => ({
    doc: initialDoc,
    past: [],
    future: [],
    selection: null,
    lastKey: null,
    lastAt: 0,
  }))

  const api = useMemo(
    () => ({
      /** fn(doc) -> doc. `key` groups rapid edits of one field into one undo step. */
      update: (fn, key, selection) => dispatch({ type: 'update', fn, key, selection }),
      undo: () => dispatch({ type: 'undo' }),
      redo: () => dispatch({ type: 'redo' }),
      select: (selection) => dispatch({ type: 'select', selection }),
      reset: (doc) => dispatch({ type: 'reset', doc }),
    }),
    []
  )

  return {
    doc: state.doc,
    selection: state.selection,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    ...api,
  }
}

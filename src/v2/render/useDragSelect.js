// Selecting and moving texts in the editor.
//  Mouse:  press selects, drag moves, clicking again types.
//  Touch:  a tap selects, tapping again types, and swiping always scrolls.
//          Moving is done with the handle under the selected text, never with the text itself.
import { useRef } from 'react'
import { dragLimits } from './textGeometry.js'
import { clamp } from '../core/utils.js'

const MOVE_THRESHOLD = 5 // px before a press counts as a drag
const TAP_SLOP = 10 // px a finger may slip during a tap

const isMouse = (e) => e.pointerType === 'mouse' || !e.pointerType

/**
 * `scale`: screen pixels per design pixel. onDrag/onDrop get the distance in design pixels,
 * already limited so the text stays inside its section. onCancel: put everything back.
 */
export function useDragSelect({ selected, scale, onSelect, onTapSelected, onDrag, onDrop, onCancel }) {
  const start = useRef(null)

  const distance = (e, s) => [
    clamp((e.clientX - s.x) / scale, s.limits.minX, s.limits.maxX),
    clamp((e.clientY - s.y) / scale, s.limits.minY, s.limits.maxY),
  ]

  const begin = (e, textEl, canDrag) => {
    e.stopPropagation()
    start.current = { x: e.clientX, y: e.clientY, moved: false, wasSelected: selected, canDrag, limits: canDrag ? dragLimits(textEl) : null }
    if (!canDrag) return
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* the pointer is already gone */
    }
  }

  const move = (e) => {
    const s = start.current
    if (!s) return
    const far = Math.hypot(e.clientX - s.x, e.clientY - s.y)
    if (!s.moved && far < (s.canDrag ? MOVE_THRESHOLD : TAP_SLOP)) return
    s.moved = true
    if (!s.canDrag) return
    e.preventDefault()
    onDrag(...distance(e, s))
  }

  // The browser took the pointer over (scrolling, a system gesture, a call): nothing was moved.
  const cancel = () => {
    const s = start.current
    start.current = null
    if (s?.canDrag && s.moved) onCancel()
  }

  const text = {
    onPointerDown(e) {
      if (e.button !== 0) return
      begin(e, e.currentTarget, isMouse(e))
      if (isMouse(e) && !selected) onSelect()
    },
    onPointerMove: move,
    onPointerUp(e) {
      const s = start.current
      start.current = null
      if (!s) return
      if (s.moved) {
        if (s.canDrag) onDrop(...distance(e, s))
      } else if (s.wasSelected) onTapSelected()
      else if (!s.canDrag) onSelect()
    },
    onPointerCancel: cancel,
    onLostPointerCapture: cancel,
  }

  const handle = {
    onPointerDown(e) {
      if (e.button !== 0) return
      begin(e, e.currentTarget.parentElement, true)
    },
    onPointerMove(e) {
      e.stopPropagation()
      move(e)
    },
    onPointerUp(e) {
      e.stopPropagation()
      const s = start.current
      start.current = null
      if (s?.moved) onDrop(...distance(e, s))
    },
    onPointerCancel(e) {
      e.stopPropagation()
      cancel()
    },
    onLostPointerCapture(e) {
      e.stopPropagation()
      cancel()
    },
  }

  return { text, handle }
}

/** Selects a section: at once with a mouse, only on a real tap with a finger (not when a swipe starts on it). */
export function useTapSelect(onSelect) {
  const start = useRef(null)
  return {
    onPointerDown(e) {
      if (isMouse(e)) onSelect()
      else start.current = { x: e.clientX, y: e.clientY }
    },
    onPointerUp(e) {
      const s = start.current
      start.current = null
      if (s && Math.hypot(e.clientX - s.x, e.clientY - s.y) < TAP_SLOP) onSelect()
    },
    onPointerCancel() {
      start.current = null
    },
  }
}

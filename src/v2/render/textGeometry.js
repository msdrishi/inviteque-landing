// Where texts really are on screen. A text's box is usually as wide as its section, so these
// measure the words themselves.
export const MOVE_HANDLE = 'v2-move'

const EDGE = 4 // design pixels kept free at the edge of a section

/** Boxes of the lines of a text, without the move handle. */
function lineRects(el) {
  const range = document.createRange()
  range.selectNodeContents(el)
  const handle = el.querySelector(`:scope > .${MOVE_HANDLE}`)
  if (handle) range.setEndBefore(handle)
  return [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0)
}

function around(rects) {
  return {
    left: Math.min(...rects.map((r) => r.left)),
    right: Math.max(...rects.map((r) => r.right)),
    top: Math.min(...rects.map((r) => r.top)),
    bottom: Math.max(...rects.map((r) => r.bottom)),
  }
}

/**
 * How far a text may still move, in design pixels, before it leaves its section.
 * Zero is always allowed, so a text that is already outside never jumps when touched.
 */
export function dragLimits(el) {
  const free = { minX: -Infinity, maxX: Infinity, minY: -Infinity, maxY: Infinity }
  const frame = el.closest('.v2-frame')
  const lines = lineRects(el)
  if (!frame || !frame.offsetWidth || !lines.length) return free
  const f = frame.getBoundingClientRect()
  const t = around(lines)
  // Browsers disagree on whether these boxes include CSS zoom, so convert with the frame's own ratio.
  const ratio = f.width / frame.offsetWidth || 1
  return {
    minX: Math.min(0, (f.left - t.left) / ratio + EDGE),
    maxX: Math.max(0, (f.right - t.right) / ratio - EDGE),
    minY: Math.min(0, (f.top - t.top) / ratio + EDGE),
    maxY: Math.max(0, (f.bottom - t.bottom) / ratio - EDGE),
  }
}

/** Whether the words of this text lie over the words of another text in the same section. */
export function overlapsOtherText(el) {
  const frame = el.closest('.v2-frame')
  if (!frame) return false
  // Line boxes are taller than the letters; ignore that slack.
  const tight = (r) => ({ left: r.left + 1, right: r.right - 1, top: r.top + r.height * 0.22, bottom: r.bottom - r.height * 0.22 })
  const mine = lineRects(el).map(tight)
  return [...frame.querySelectorAll('.v2-editable')].some(
    (other) =>
      other !== el &&
      lineRects(other)
        .map(tight)
        .some((o) => mine.some((m) => m.left < o.right && m.right > o.left && m.top < o.bottom && m.bottom > o.top)),
  )
}

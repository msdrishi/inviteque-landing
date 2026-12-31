// Keeps a long word (a name, a town) inside its column by making the text smaller.
// Only for documents with `fit`: invites published before this existed must look exactly as they did.
import { useLayoutEffect, useState } from 'react'
import { MOVE_HANDLE } from './textGeometry.js'

const MIN_SIZE = 10
const MIN_SHARE = 0.4 // never below this share of the chosen size; after that the word breaks instead

/** Returns a smaller font size when `size` does not fit, otherwise null. */
export function useFitText(ref, { enabled, size, font, text }) {
  const [fitted, setFitted] = useState(null)

  useLayoutEffect(() => {
    if (!enabled) return
    const measure = () => {
      const el = ref.current
      if (!el) return
      const { fontSize, overflowWrap } = el.style
      const handle = el.querySelector(`:scope > .${MOVE_HANDLE}`)
      if (handle) handle.style.display = 'none' // must not count, or the editor would differ from the invite
      el.style.overflowWrap = 'normal'

      const smallest = Math.min(size, Math.max(MIN_SIZE, size * MIN_SHARE))
      let next = size
      for (let i = 0; i < 6; i++) {
        el.style.fontSize = `${next}px`
        const room = el.clientWidth
        const need = el.scrollWidth
        if (!room || need <= room + 1 || next <= smallest) break
        next = Math.max(smallest, Math.min(next - 0.5, Math.floor(((next * room) / need) * 2) / 2))
      }

      el.style.fontSize = fontSize
      el.style.overflowWrap = overflowWrap
      if (handle) handle.style.display = ''
      setFitted(next < size ? next : null)
    }
    measure()
    document.fonts?.addEventListener?.('loadingdone', measure) // widths change once the real font is there
    return () => document.fonts?.removeEventListener?.('loadingdone', measure)
  }, [ref, enabled, size, font, text])

  return enabled ? fitted : null
}

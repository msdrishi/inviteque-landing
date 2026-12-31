// Tells the customer when the text they are working on ended up on top of another one.
// Moving a text does not push its neighbours away, so this can happen without them noticing.
import { useEffect, useState } from 'react'
import { overlapsOtherText } from '../render/textGeometry.js'

export function useOverlapWarning(doc, selection) {
  const [overlapping, setOverlapping] = useState(false)
  useEffect(() => {
    // After the change is drawn; a moment later than a frame so a shrunk text is measured at its final size.
    const timer = setTimeout(() => {
      const el = selection?.kind ? document.querySelector('.v2-editable.is-selected') : null
      setOverlapping(Boolean(el && overlapsOtherText(el)))
    }, 80)
    return () => clearTimeout(timer)
  }, [doc, selection])
  return overlapping
}

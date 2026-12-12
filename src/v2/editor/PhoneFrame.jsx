import { useLayoutEffect, useRef, useState } from 'react'

export const PHONE_W = 390
export const PHONE_H = 844
const BEZEL = 12

/**
 * A phone-shaped frame that scales itself to fit the space it is given.
 * children(scale) renders the screen contents; scale is needed to convert
 * mouse movement into document pixels while dragging.
 */
export default function PhoneFrame({ children, maxScale = 1 }) {
  const hostRef = useRef(null)
  const [scale, setScale] = useState(0.8)

  useLayoutEffect(() => {
    const el = hostRef.current
    if (!el) return
    const fit = () => {
      const h = el.clientHeight - 24
      const w = el.clientWidth - 24
      const s = Math.min(maxScale, h / (PHONE_H + BEZEL * 2), w / (PHONE_W + BEZEL * 2))
      setScale(Math.max(0.45, Math.round(s * 1000) / 1000))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [maxScale])

  const outerW = (PHONE_W + BEZEL * 2) * scale
  const outerH = (PHONE_H + BEZEL * 2) * scale

  return (
    <div ref={hostRef} className="flex h-full w-full items-center justify-center overflow-hidden">
      <div style={{ width: outerW, height: outerH, position: 'relative', flex: 'none' }}>
        <div
          style={{
            width: PHONE_W + BEZEL * 2,
            height: PHONE_H + BEZEL * 2,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            position: 'absolute',
            top: 0,
            left: 0,
            borderRadius: 58,
            padding: BEZEL,
            background: 'linear-gradient(145deg, #2b2b2f, #0d0d0f)',
            boxShadow: '0 40px 90px rgba(15,23,42,0.35), 0 0 0 1px rgba(255,255,255,0.06) inset, 0 0 0 2px #3a3a40',
          }}
        >
          <div style={{ width: PHONE_W, height: PHONE_H, borderRadius: 46, overflow: 'hidden', position: 'relative', background: '#fff', isolation: 'isolate' }}>
            {children(scale)}
            <div aria-hidden="true" style={{ position: 'absolute', top: 10, left: '50%', marginLeft: -58, width: 116, height: 32, borderRadius: 20, background: '#0b0b0c', zIndex: 100, pointerEvents: 'none' }} />
          </div>
        </div>
      </div>
    </div>
  )
}

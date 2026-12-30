import { useLayoutEffect, useRef, useState } from 'react'

const TOP = 72
const BOTTOM = 56

// The hero's frame shape: two lobes and a point, at the top and the bottom.
function archPath(w, h, inset) {
  const W = w - inset * 2
  const H = h - inset * 2
  const x = (f) => inset + W * f
  const t = (f) => inset + TOP * f
  const b = (f) => inset + H - BOTTOM * f
  return [
    `M${x(0)} ${t(1)}`,
    `A${W * 0.13} ${TOP * 0.45} 0 0 1 ${x(0.13)} ${t(0.55)}`,
    `A${W * 0.19} ${TOP * 0.33} 0 0 1 ${x(0.32)} ${t(0.22)}`,
    `Q${x(0.45)} ${t(0.2)} ${x(0.5)} ${t(0)}`,
    `Q${x(0.55)} ${t(0.2)} ${x(0.68)} ${t(0.22)}`,
    `A${W * 0.19} ${TOP * 0.33} 0 0 1 ${x(0.87)} ${t(0.55)}`,
    `A${W * 0.13} ${TOP * 0.45} 0 0 1 ${x(1)} ${t(1)}`,
    `V${b(1)}`,
    `A${W * 0.13} ${BOTTOM * 0.45} 0 0 1 ${x(0.87)} ${b(0.55)}`,
    `A${W * 0.19} ${BOTTOM * 0.33} 0 0 1 ${x(0.68)} ${b(0.22)}`,
    `Q${x(0.55)} ${b(0.2)} ${x(0.5)} ${b(0)}`,
    `Q${x(0.45)} ${b(0.2)} ${x(0.32)} ${b(0.22)}`,
    `A${W * 0.19} ${BOTTOM * 0.33} 0 0 1 ${x(0.13)} ${b(0.55)}`,
    `A${W * 0.13} ${BOTTOM * 0.45} 0 0 1 ${x(0)} ${b(1)}`,
    'Z',
  ].join(' ')
}

/** Ivory panel with the hero's pink and gold frame, drawn to fit whatever is inside. */
export default function ArchFrame({ children }) {
  const ref = useRef(null)
  const [size, setSize] = useState(null)

  useLayoutEffect(() => {
    const el = ref.current
    const measure = () => setSize({ w: el.offsetWidth, h: el.offsetHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className="ka-arch">
      {size && (
        <svg width={size.w} height={size.h} fill="none" aria-hidden="true">
          <path d={archPath(size.w, size.h, 4)} fill="#FDF8EE" stroke="#C8195E" strokeWidth="7" strokeLinejoin="round" />
          <path d={archPath(size.w, size.h, 8.5)} stroke="#D9B65F" strokeWidth="1.2" strokeLinejoin="round" />
          <path d={archPath(size.w, size.h, 14)} stroke="#B8963E" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="0.1 7" />
        </svg>
      )}
      <div className="ka-arch-body">{children}</div>
    </div>
  )
}

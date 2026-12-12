// Vector ornaments drawn in code, so they recolour with the palette and weigh nothing.
// Real artwork (backgrounds, illustrations) can replace or sit on top of these later.

export function Mandala({ size = 220, color = '#B88A3E', strokeWidth = 1, style, className }) {
  const rings = [
    { n: 8, r: 18, rx: 6, ry: 12 },
    { n: 12, r: 38, rx: 8, ry: 16 },
    { n: 16, r: 62, rx: 9, ry: 20 },
    { n: 24, r: 88, rx: 7, ry: 15 },
  ]
  return (
    <svg viewBox="-110 -110 220 220" width={size} height={size} style={style} className={className} aria-hidden="true">
      <g fill="none" stroke={color} strokeWidth={strokeWidth}>
        {rings.map((ring, ri) =>
          Array.from({ length: ring.n }).map((_, i) => (
            <ellipse
              key={`${ri}-${i}`}
              cx="0"
              cy={-ring.r}
              rx={ring.rx}
              ry={ring.ry}
              transform={`rotate(${(360 / ring.n) * i + (ri % 2 ? 360 / ring.n / 2 : 0)})`}
            />
          ))
        )}
        <circle r="8" />
        <circle r="28" strokeDasharray="2 3" />
        <circle r="50" />
        <circle r="76" strokeDasharray="1 4" />
        <circle r="104" />
        {Array.from({ length: 48 }).map((_, i) => (
          <circle key={`d${i}`} r="1.4" cx="0" cy="-104" transform={`rotate(${7.5 * i})`} fill={color} />
        ))}
      </g>
    </svg>
  )
}

export function LotusDivider({ color = '#B88A3E', width = 220, style }) {
  return (
    <svg viewBox="0 0 220 28" width={width} height={(width / 220) * 28} style={style} aria-hidden="true">
      <g fill="none" stroke={color} strokeWidth="1" strokeLinecap="round">
        <path d="M4 14 H80" />
        <path d="M140 14 H216" />
        <circle cx="86" cy="14" r="1.6" fill={color} />
        <circle cx="134" cy="14" r="1.6" fill={color} />
        <path d="M110 4 C102 10 102 18 110 24 C118 18 118 10 110 4Z" fill={color} fillOpacity="0.18" />
        <path d="M110 24 C100 22 94 16 94 10 C101 11 107 16 110 24Z" />
        <path d="M110 24 C120 22 126 16 126 10 C119 11 113 16 110 24Z" />
        <path d="M110 24 C96 25 89 20 87 15 C96 15 104 19 110 24Z" />
        <path d="M110 24 C124 25 131 20 133 15 C124 15 116 19 110 24Z" />
      </g>
    </svg>
  )
}

export function ArchFrame({ color = '#B88A3E', style, className }) {
  return (
    <svg viewBox="0 0 300 440" preserveAspectRatio="none" style={style} className={className} aria-hidden="true">
      <g fill="none" stroke={color} strokeLinecap="round">
        <path d="M14 440 V176 C14 92 70 50 150 16 C230 50 286 92 286 176 V440" strokeWidth="1.6" />
        <path d="M26 440 V180 C26 104 78 64 150 32 C222 64 274 104 274 180 V440" strokeWidth="0.8" />
        <path d="M150 16 V4" strokeWidth="1.2" />
        <circle cx="150" cy="4" r="3" fill={color} />
        <path d="M138 22 C144 12 156 12 162 22" strokeWidth="0.8" />
      </g>
    </svg>
  )
}

export function CornerFlourish({ color = '#B88A3E', size = 56, rotate = 0, style }) {
  return (
    <svg viewBox="0 0 60 60" width={size} height={size} style={{ transform: `rotate(${rotate}deg)`, ...style }} aria-hidden="true">
      <g fill="none" stroke={color} strokeWidth="1" strokeLinecap="round">
        <path d="M4 56 V20 C4 10 10 4 20 4 H56" />
        <path d="M10 56 V24 C10 15 15 10 24 10 H56" strokeOpacity="0.5" />
        <path d="M4 20 C14 20 20 14 20 4" />
        <circle cx="20" cy="20" r="2.2" fill={color} />
        <path d="M28 4 C30 10 34 12 40 12" strokeOpacity="0.7" />
        <path d="M4 28 C10 30 12 34 12 40" strokeOpacity="0.7" />
      </g>
    </svg>
  )
}

export function Heart({ color, size = 40, style }) {
  return (
    <svg viewBox="0 0 32 30" width={size} height={size * 0.94} style={style} aria-hidden="true">
      <path d="M16 29 C6 21 1 15 1 9 C1 4 5 1 9 1 C12 1 14.5 3 16 5.5 C17.5 3 20 1 23 1 C27 1 31 4 31 9 C31 15 26 21 16 29Z" fill={color} />
    </svg>
  )
}

/** Data-URL tile patterns for the page background, tinted with the palette. */
export function patternUrl(kind, color) {
  const c = encodeURIComponent(color)
  if (kind === 'mandala') {
    return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cg fill='none' stroke='${c}' stroke-width='0.7'%3E%3Ccircle cx='60' cy='60' r='18'/%3E%3Ccircle cx='60' cy='60' r='26' stroke-dasharray='2 3'/%3E%3Cpath d='M60 30 C66 42 66 50 60 60 C54 50 54 42 60 30Z M60 90 C66 78 66 70 60 60 C54 70 54 78 60 90Z M30 60 C42 54 50 54 60 60 C50 66 42 66 30 60Z M90 60 C78 54 70 54 60 60 C70 66 78 66 90 60Z'/%3E%3Ccircle cx='0' cy='0' r='10'/%3E%3Ccircle cx='120' cy='0' r='10'/%3E%3Ccircle cx='0' cy='120' r='10'/%3E%3Ccircle cx='120' cy='120' r='10'/%3E%3C/g%3E%3C/svg%3E")`
  }
  if (kind === 'lattice') {
    return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cg fill='none' stroke='${c}' stroke-width='0.7'%3E%3Cpath d='M24 2 L46 24 L24 46 L2 24Z'/%3E%3Cpath d='M24 14 C28 20 28 28 24 34 C20 28 20 20 24 14Z'/%3E%3Ccircle cx='24' cy='24' r='1.5' fill='${c}'/%3E%3C/g%3E%3C/svg%3E")`
  }
  return 'none'
}

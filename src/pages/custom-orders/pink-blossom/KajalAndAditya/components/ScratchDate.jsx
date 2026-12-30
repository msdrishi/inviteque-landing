import { useEffect, useRef } from 'react'

const REVEAL_AT = 0.45 // share of the foil to rub off before the rest clears itself

function paintFoil(canvas) {
  const g = canvas.getContext('2d')
  const { width: w, height: h } = canvas
  g.globalCompositeOperation = 'source-over'
  const foil = g.createLinearGradient(0, 0, w, h)
  ;[[0, '#B8892E'], [0.3, '#F3D98B'], [0.52, '#CFA24A'], [0.78, '#F8E6AE'], [1, '#A87B25']].forEach(([at, c]) => foil.addColorStop(at, c))
  g.fillStyle = foil
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(255,255,255,${0.15 + ((i * 37) % 50) / 100})`
    g.fillRect((i * 97) % w, (i * 53 + (i % 7) * 11) % h, 2, 2)
  }
  g.strokeStyle = 'rgba(139,24,72,0.45)'
  g.lineWidth = 2
  g.strokeRect(16, 16, w - 32, h - 32)
  g.fillStyle = '#7A1440'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `700 ${h * 0.115}px Cinzel, serif`
  g.fillText('SAVE THE DATE', w / 2, h * 0.4)
  g.font = `700 ${h * 0.066}px Cinzel, serif`
  g.fillText('SCRATCH TO REVEAL', w / 2, h * 0.62)
}

export default function ScratchDate({ date, revealed, onReveal }) {
  const canvasRef = useRef(null)
  const last = useRef(null)
  const touched = useRef(false)

  useEffect(() => {
    paintFoil(canvasRef.current)
    // Repaint once the web font arrives, unless the guest has already started scratching.
    let live = true
    Promise.resolve(document.fonts?.load('700 20px Cinzel'))
      .then(() => { if (live && !touched.current) paintFoil(canvasRef.current) })
      .catch(() => {})
    return () => { live = false }
  }, [])

  const scratchTo = (e) => {
    const c = canvasRef.current
    const r = c.getBoundingClientRect()
    const p = { x: ((e.clientX - r.left) * c.width) / r.width, y: ((e.clientY - r.top) * c.height) / r.height }
    const from = last.current || p
    const g = c.getContext('2d')
    g.globalCompositeOperation = 'destination-out'
    g.strokeStyle = '#000' // must be opaque to erase fully
    g.lineCap = 'round'
    g.lineWidth = 64
    g.beginPath()
    g.moveTo(from.x, from.y)
    g.lineTo(p.x + 0.1, p.y)
    g.stroke()
    last.current = p
  }

  const finishStroke = () => {
    if (!last.current) return
    last.current = null
    const c = canvasRef.current
    const px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    let clear = 0
    let total = 0
    for (let i = 3; i < px.length; i += 64) {
      total += 1
      if (px[i] < 40) clear += 1
    }
    if (clear / total >= REVEAL_AT) onReveal()
  }

  return (
    <div className="ka-card">
      <div className="ka-card-date" aria-hidden={!revealed}>
        <span className="ka-caps text-[11px] tracking-[0.28em] text-[#4A6741]">{date.weekday}</span>
        <span className="ka-caps my-1 text-[62px] leading-none text-[#C8195E]">
          {date.day}<sup className="ka-serif top-[-1.2em] text-[22px] normal-case">{date.ordinal}</sup>
        </span>
        <span className="ka-caps text-[17px] tracking-[0.2em] text-[#8B1848]">{date.month} {date.year}</span>
      </div>
      <canvas
        ref={canvasRef}
        width={600}
        height={376}
        className={`ka-foil ${revealed ? 'is-done' : ''}`}
        aria-hidden="true"
        onPointerDown={(e) => {
          touched.current = true
          try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* pointer already released */ }
          scratchTo(e)
        }}
        onPointerMove={(e) => last.current && scratchTo(e)}
        onPointerUp={finishStroke}
        onPointerCancel={finishStroke}
      />
    </div>
  )
}

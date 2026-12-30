import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { QRCode } from 'react-qr-code'
import { ASSETS } from '../../../../../templates/pink-blossom/theme'
import ScrollDownIndicator from '../../../../../templates/pink-blossom/ScrollDownIndicator.jsx'
import ScratchDate from './ScratchDate.jsx'
import { Divider, Reveal } from './shared.jsx'

const ART = '/assets/templates/pinkblossom/kajal-and-aditya'

function Countdown({ to }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const left = Math.floor((new Date(to).getTime() - now) / 1000)
  if (left <= 0) return <p className="ka-caps text-[17px] tracking-[0.1em] text-[#C8195E]">The celebration is here!</p>
  const parts = [['Days', left / 86400], ['Hours', (left / 3600) % 24], ['Mins', (left / 60) % 60], ['Secs', left % 60]]
  return (
    <div className="flex justify-center gap-2.5" role="timer" aria-label="Countdown to the wedding">
      {parts.map(([label, value]) => (
        <div key={label} className="w-[62px] rounded-xl border border-[#B8963E]/40 bg-white/85 py-2 text-center">
          <div className="ka-caps text-[23px] leading-tight text-[#C8195E]" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {String(Math.floor(value)).padStart(2, '0')}
          </div>
          <div className="ka-caps text-[9px] tracking-[0.12em] text-[#4A6741]">{label}</div>
        </div>
      ))}
    </div>
  )
}

export default function Details({ date, venue }) {
  const [revealed, setRevealed] = useState(false)
  const cardRef = useRef(null)

  const reveal = () => {
    if (revealed) return
    setRevealed(true)
    const r = cardRef.current.getBoundingClientRect()
    confetti({
      particleCount: 90,
      spread: 85,
      startVelocity: 32,
      gravity: 0.7,
      scalar: 1.1,
      shapes: ['circle'],
      colors: ['#C8195E', '#F06A9B', '#FAD1E0', '#D4AF37', '#8B1848'],
      origin: { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight },
      disableForReducedMotion: true,
    })
  }

  return (
    <section className="ka-section ka-details">
      <img src={ASSETS.scheduleBg} alt="" className="ka-details-damask" loading="lazy" />
      <img src={`${ART}/floral-top-left.webp`} alt="" className="ka-floral left-0 top-0 w-[34%]" loading="lazy" />
      <img src={`${ART}/floral-bottom-right.webp`} alt="" className="ka-floral bottom-0 right-0 w-[36%]" loading="lazy" />

      <div className="relative z-10 flex w-full flex-col items-center text-center">
        <Reveal className="mb-5">
          <h2 className="ka-caps whitespace-nowrap text-[clamp(18px,6.1vw,23px)] leading-tight tracking-[0.14em] text-[#C8195E]">The Wedding Day</h2>
          <Divider className="mt-3" />
        </Reveal>

        <div ref={cardRef} className="flex w-full justify-center">
          <ScratchDate date={date} revealed={revealed} onReveal={reveal} />
        </div>

        {/* Fixed height, so nothing jumps when the countdown replaces the button. */}
        <div className="mt-4 flex h-[72px] items-center justify-center" aria-live="polite">
          {revealed ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.3 }}>
              <span className="sr-only">{`${date.weekday}, ${date.day} ${date.month} ${date.year}`}</span>
              <Countdown to={date.countdownTo} />
            </motion.div>
          ) : (
            <button type="button" onClick={reveal} className="ka-caps ka-reveal-btn">or tap here to reveal</button>
          )}
        </div>

        <Reveal className="mt-6 flex flex-col items-center">
          <p className="ka-caps text-[11px] tracking-[0.28em] text-[#4A6741]">Location</p>
          <h3 className="ka-caps mt-2 text-[24px] leading-tight tracking-[0.1em] text-[#C8195E]">{venue.name}</h3>
          <p className="ka-serif mt-1 text-[18px] text-[#2E4427]">{venue.address}</p>
          <div className="mt-4 rounded-xl border border-[#C8195E]/25 bg-white p-2.5 shadow-[0_6px_20px_rgba(139,24,72,0.1)]">
            <QRCode value={venue.mapUrl} size={104} fgColor="#5E0F31" bgColor="#FFFFFF" title={`Google Maps QR code for ${venue.name}`} />
          </div>
          <p className="ka-serif mb-3 mt-2 text-[15px] text-[#4A6741]">Scan for directions</p>
          <a href={venue.mapUrl} target="_blank" rel="noopener noreferrer" className="ka-caps ka-btn">Open in Maps</a>
        </Reveal>
      </div>
      <ScrollDownIndicator />
    </section>
  )
}

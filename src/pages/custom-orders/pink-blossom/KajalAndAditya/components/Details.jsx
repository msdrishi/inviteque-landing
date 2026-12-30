import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { QRCode } from 'react-qr-code'
import { ASSETS } from '../../../../../templates/pink-blossom/theme'
import ScrollDownIndicator from '../../../../../templates/pink-blossom/ScrollDownIndicator.jsx'
import ArchFrame from './ArchFrame.jsx'
import ScratchDate from './ScratchDate.jsx'
import { Petals, Reveal, Words } from './shared.jsx'

const ART = '/assets/templates/pinkblossom/kajal-and-aditya'

function Countdown({ to }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const left = Math.floor((new Date(to).getTime() - now) / 1000)
  if (left <= 0) return <p className="ka-caps text-[15px] tracking-[0.1em] text-[#C8195E]">The celebration is here!</p>
  const parts = [['Days', left / 86400], ['Hours', (left / 3600) % 24], ['Mins', (left / 60) % 60], ['Secs', left % 60]]
  return (
    <div className="flex justify-center gap-2" role="timer" aria-label="Countdown to the wedding">
      {parts.map(([label, value]) => (
        <div key={label} className="w-[54px] rounded-lg border border-[#B8963E]/45 bg-white py-1.5 text-center">
          <div className="ka-caps text-[18px] leading-tight text-[#C8195E]" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {String(Math.floor(value)).padStart(2, '0')}
          </div>
          <div className="ka-caps text-[9px] tracking-[0.08em] text-[#4A6741]">{label}</div>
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
      <Petals />
      <ArchFrame>
        <Reveal className="flex justify-center"><img src={`${ART}/lotus.webp`} alt="" className="ka-lotus" /></Reveal>
        <h2 className="ka-caps ka-heading">The Wedding Day</h2>

        <div ref={cardRef} className="mt-4 flex w-full justify-center">
          <ScratchDate date={date} revealed={revealed} onReveal={reveal} />
        </div>

        {/* Fixed height, so nothing jumps when the countdown replaces the button. */}
        <div className="mt-3 flex h-[56px] items-center justify-center" aria-live="polite">
          {revealed ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.9 }}>
              <span className="sr-only">{`${date.weekday}, ${date.day} ${date.month} ${date.year}`}</span>
              <Countdown to={date.countdownTo} />
            </motion.div>
          ) : (
            <button type="button" onClick={reveal} className="ka-caps ka-reveal-btn">or tap here to reveal</button>
          )}
        </div>

        <div className="ka-rule" aria-hidden="true" />

        <Words text="Location" className="ka-caps ka-label" />
        <Words as="h3" text={venue.name} delay={0.15} step={0.15} className="ka-caps ka-venue" />
        <Words text={venue.address} delay={0.35} step={0.09} className="ka-serif ka-address" />
        <Reveal delay={0.4} className="mt-3 flex flex-col items-center">
          <div className="rounded-lg border border-[#B8963E]/50 bg-white p-2">
            <QRCode value={venue.mapUrl} size={80} fgColor="#5E0F31" bgColor="#FFFFFF" title={`Google Maps QR code for ${venue.name}`} />
          </div>
          <a href={venue.mapUrl} target="_blank" rel="noopener noreferrer" className="ka-caps ka-btn mt-3">Open in Maps</a>
        </Reveal>
      </ArchFrame>
      <img src={`${ART}/floral-top-left.webp`} alt="" className="ka-floral left-0 top-0" loading="lazy" />
      <img src={`${ART}/floral-top-left.webp`} alt="" className="ka-floral right-0 top-0 -scale-x-100" loading="lazy" />
      <img src={`${ART}/floral-bottom-right.webp`} alt="" className="ka-floral bottom-0 right-0" loading="lazy" />
      <img src={`${ART}/floral-bottom-right.webp`} alt="" className="ka-floral bottom-0 left-0 -scale-x-100" loading="lazy" />
      <ScrollDownIndicator />
    </section>
  )
}

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

const EASE = [0.22, 1, 0.36, 1]

/** Fades its content up each time it scrolls into view. */
export function Reveal({ children, delay = 0, amount = 0.2, ...rest }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount }}
      transition={{ duration: 1.3, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

const WORD = {
  hidden: { opacity: 0, y: 12, filter: 'blur(5px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: EASE } },
}

/** Text that appears word by word each time it scrolls into view. */
export function Words({ as = 'p', text, delay = 0, step = 0.05, ...rest }) {
  const Tag = motion[as]
  return (
    <Tag initial="hidden" whileInView="visible" viewport={{ once: false, amount: 0.3 }} transition={{ delayChildren: delay, staggerChildren: step }} {...rest}>
      {text.split(' ').flatMap((word, i) => [
        i ? ' ' : null,
        <motion.span key={i} variants={WORD} className="inline-block">{word}</motion.span>,
      ])}
    </Tag>
  )
}

/** Marks a section while it is on screen, so its heading is written in (see .ka-text in kajal.css). */
export function TextIn({ className = '', children }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setShown(entry.isIntersecting), { rootMargin: '-22% 0px' })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return <div ref={ref} className={`ka-text ${shown ? 'is-shown' : ''} ${className}`}>{children}</div>
}

export function Divider({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-12 bg-[#B8963E]/60" />
      <span className="text-[11px] text-[#C8195E]">♥</span>
      <span className="h-px w-12 bg-[#B8963E]/60" />
    </div>
  )
}

// Petals stay near the side edges so the text remains easy to read.
const PETALS = Array.from({ length: 12 }, (_, i) => ({
  left: i % 2 ? 84 + ((i * 5) % 14) : (i * 5) % 14,
  size: 12 + ((i * 3) % 9),
  duration: 9 + ((i * 7) % 8),
  delay: -((i * 11) % 15),
  drift: (i % 2 ? -1 : 1) * (12 + ((i * 5) % 18)),
}))

export function Petals() {
  return (
    <div className="ka-petals" aria-hidden="true">
      {PETALS.map((p, i) => (
        <svg
          key={i}
          viewBox="0 0 24 32"
          className="ka-petal"
          style={{ left: `${p.left}%`, width: p.size, animationDuration: `${p.duration}s`, animationDelay: `${p.delay}s`, '--drift': `${p.drift}px` }}
        >
          <path d="M12 2C6 7 3 17 12 30 21 17 18 7 12 2Z" fill="#C8195E" fillOpacity=".75" stroke="#8B1848" strokeWidth=".7" />
          <path d="M12 4c-1 7-2 15 0 24" stroke="#8B1848" strokeWidth=".6" fill="none" opacity=".8" />
        </svg>
      ))}
    </div>
  )
}

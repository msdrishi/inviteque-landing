import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import InviteQRSVP from '../../../../components/InviteQRSVP.jsx'
import PreviewWatermark from '../../../../components/PreviewWatermark.jsx'
import { ASSETS, COLORS, bgStyle, getFontStyles, sectionStyle } from '../../../../templates/pink-blossom/theme'
import PinkBlossomCover from '../../../../templates/pink-blossom/PinkBlossomCover.jsx'
import PinkBlossomSchedule from '../../../../templates/pink-blossom/PinkBlossomSchedule.jsx'
import PinkBlossomCalendar from '../../../../templates/pink-blossom/PinkBlossomCalendar.jsx'
import Hero from './components/Hero.jsx'
import Details from './components/Details.jsx'
import Welcome from './components/Welcome.jsx'
import AddingLove from './components/AddingLove.jsx'
import { TextIn } from './components/shared.jsx'
import { kajalAditya as invite } from './data.js'
import './kajal.css'

const FONT_STYLES = getFontStyles(false, false)

function buildCalendar({ day, month, year }) {
  const first = new Date(`${month} 1, ${year}`)
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const blanks = Array.from({ length: first.getDay() }, () => ({ day: '', isTarget: false, isCurrent: false }))
  const days = Array.from({ length: daysInMonth }, (_, i) => ({ day: i + 1, isTarget: i + 1 === Number(day), isCurrent: true }))
  return { monthName: month.toUpperCase(), year, weekDays: ['S', 'M', 'T', 'W', 'T', 'F', 'S'], calendarDays: [...blanks, ...days] }
}
// Plain apostrophe, as typed in the admin form: guests' choices are matched by name.
const RSVP_EVENTS = invite.schedule.map((event) => ({ ...event, title: event.title.replace('’', "'") }))
const CALENDAR = buildCalendar(invite.date)

export default function KajalAndAditya() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasOpened, setHasOpened] = useState(false)
  const [musicOn, setMusicOn] = useState(true)
  const videoRef = useRef(null)
  const audioRef = useRef(null)
  const openTimer = useRef(null)

  useEffect(() => {
    const previous = document.title
    document.title = invite.pageTitle
    return () => {
      document.title = previous
      clearTimeout(openTimer.current)
    }
  }, [])

  // No scrolling behind the envelope.
  useEffect(() => {
    window.scrollTo(0, 0)
    document.body.style.overflow = hasOpened ? '' : 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [hasOpened])

  // Music stops when the guest leaves the tab or app, and resumes when they return.
  useEffect(() => {
    const onVisibility = () => {
      const audio = audioRef.current
      if (!audio || !isPlaying || !musicOn) return
      if (document.hidden) audio.pause()
      else audio.play().catch(() => {})
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [isPlaying, musicOn])

  const open = () => {
    clearTimeout(openTimer.current)
    setHasOpened(true)
  }

  const handleOpenCover = () => {
    if (isPlaying) return
    setIsPlaying(true)
    openTimer.current = setTimeout(open, 8000) // in case the video stalls
    videoRef.current?.play().catch(() => {
      clearTimeout(openTimer.current)
      openTimer.current = setTimeout(open, 400)
    })
    audioRef.current?.play().catch(() => {})
  }

  const handleTimeUpdate = () => {
    const v = videoRef.current
    if (v?.duration && v.currentTime > 0.5 && v.currentTime >= v.duration - 0.25) open()
  }

  const toggleMusic = () => {
    if (musicOn) audioRef.current?.pause()
    else audioRef.current?.play().catch(() => {})
    setMusicOn(!musicOn)
  }

  return (
    <div className="ka-root relative flex min-h-[100svh] w-full justify-center" style={{ backgroundColor: '#F3E5EC' }}>
      <main
        className="relative w-full max-w-[min(100%,65svh)] overflow-x-clip shadow-[0_0_60px_rgba(80,20,45,0.12)] min-[1025px]:max-w-[480px]"
        style={{ backgroundColor: COLORS.ivory }}
      >
        <PreviewWatermark show={invite.showWatermark} color={COLORS.primary} opacity={0.25} positions={['10%', '50%', '90%']} />
        <PinkBlossomCover
          hasOpened={hasOpened}
          isPlaying={isPlaying}
          videoRef={videoRef}
          coverVideoSrc={ASSETS.coverVideo}
          handleOpenCover={handleOpenCover}
          handleTimeUpdate={handleTimeUpdate}
          handleVideoEnded={open}
          coverTapText="Tap to Open"
          coverTapBelow
          coverTapAsPill
          coverTapFont="'Cinzel', serif"
          coverTapColor="#3B2210"
        />
        <audio ref={audioRef} src={invite.musicSrc} loop preload="metadata" />

        <Hero hero={invite.hero} started={hasOpened} />
        <TextIn><Details date={invite.date} venue={invite.venue} /></TextIn>
        <Welcome welcome={invite.welcome} />
        <TextIn className="ka-schedule">
          <PinkBlossomSchedule scheduleItems={invite.schedule} fontStyles={FONT_STYLES} />
        </TextIn>
        <TextIn><PinkBlossomCalendar calendarData={CALENDAR} fontStyles={FONT_STYLES} sectionStyle={sectionStyle} bgStyle={bgStyle} /></TextIn>
        <TextIn><InviteQRSVP weddingCode={invite.code} events={RSVP_EVENTS} theme="pink-blossom" /></TextIn>
        <TextIn><AddingLove content={invite.addingLove} /></TextIn>

        {hasOpened && (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            onClick={toggleMusic}
            aria-label={musicOn ? 'Turn music off' : 'Turn music on'}
            className="fixed bottom-4 right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full text-[#FAF3E4] shadow-lg"
            style={{ backgroundColor: `${COLORS.primary}D9` }}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 18V5l11-2v13" />
              <circle cx="6.500" cy="18" r="2.500" />
              <circle cx="17.500" cy="16" r="2.500" />
              {!musicOn && <path d="M3 3l18 18" />}
            </svg>
          </motion.button>
        )}
      </main>
    </div>
  )
}

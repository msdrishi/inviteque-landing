import React, { useMemo, useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDraft } from '../../context/DraftContext.jsx'
import { weddingData as staticData } from '../../weddingData.js'

// Import Section Components (Each separate and easily modifiable)
import SouthernSerenadeHero from './SouthernSerenadeHero.jsx'
import SouthernSerenadePhotoCards from './SouthernSerenadePhotoCards.jsx'
import SouthernSerenadeWelcome from './SouthernSerenadeWelcome.jsx'
import SouthernSerenadeVenue from './SouthernSerenadeVenue.jsx'
import SouthernSerenadeSchedule from './SouthernSerenadeSchedule.jsx'
import SouthernSerenadeCountdown from './SouthernSerenadeCountdown.jsx'
import SouthernSerenadeEventSection from './SouthernSerenadeEventSection.jsx'
import SouthernSerenadeCover from './SouthernSerenadeCover.jsx'
import InviteQRSVP from '../../components/InviteQRSVP.jsx'
import Footer from '../../components/Footer.jsx'
import { resolveInvitationFeatures } from '../../utils/invitationFeatures.js'
import { resolveInviteContent } from '../../invite/inviteContent.js'
import PreviewWatermark from '../../components/PreviewWatermark.jsx'
import content from './content.json'
import TemplatePreviewBar from '../../components/TemplatePreviewBar.jsx'
import { ASSETS } from './theme.jsx'
import bgMusicSrc from '../../assets/audio/tamil-temple-bgm.mp3'

// ── Music Icons ──────────────────────────────────────────────────
const MusicOnIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 0 0 1.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06ZM18.584 5.106a.75.75 0 0 1 1.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 0 1-1.06-1.06 8.25 8.25 0 0 0 0-11.668.75.75 0 0 1 0-1.06Z" />
    <path d="M15.932 7.757a.75.75 0 0 1 1.061 0 6 6 0 0 1 0 8.486.75.75 0 0 1-1.06-1.061 4.5 4.5 0 0 0 0-6.364.75.75 0 0 1 0-1.06Z" />
  </svg>
)

const MusicOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 0 0 1.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06ZM17.78 9.22a.75.75 0 1 0-1.06 1.06L18.44 12l-1.72 1.72a.75.75 0 1 0 1.06 1.06l1.72-1.72 1.72 1.72a.75.75 0 1 0 1.06-1.06L20.56 12l1.72-1.72a.75.75 0 1 0-1.06-1.06l-1.72 1.72-1.72-1.72Z" />
  </svg>
)

export default function TemplateSouthernSerenade({ savedData, groupSlug: propGroupSlug }) {
  const location = useLocation()
  const { templateId } = useParams()
  const navigate = useNavigate()
  const { draftData: _rawDraft } = useDraft()
  const isCustomPreview = new URLSearchParams(location.search).get('customPreview') === 'true'
  const isPreview = new URLSearchParams(location.search).get('preview') === 'true'
  const draftData = useMemo(() => (isCustomPreview ? (_rawDraft || {}) : {}), [isCustomPreview, _rawDraft])
  const groupSlug = propGroupSlug || new URLSearchParams(location.search).get('group')
  const activeData = savedData || (isCustomPreview ? draftData : null)

  // ── Content: customer data (live / draft) or template demo, defaults from content.json ──
  const c = useMemo(
    () => resolveInviteContent({ savedData, draftData, isCustomPreview, defaults: content.fields }),
    [savedData, draftData, isCustomPreview]
  )
  const defaultEvents = content.fields.events

  const data = c.mode === 'demo' ? {
    ...staticData,
    ...content.demo,
    events: { items: defaultEvents },
  } : {
    ...staticData,
    hero: {
      ...staticData.hero,
      hideWeddingOf: Boolean(savedData?.hideWeddingOf || savedData?.heroData?.hideWeddingOf || draftData?.hideWeddingOf || draftData?.heroData?.hideWeddingOf),
      headerText: savedData?.heroData?.headerText ?? savedData?.headerText ?? (draftData?.heroData?.headerText ?? draftData?.headerText),
      groomName: c.groomName,
      brideName: c.brideName,
      dateLine: c.dateLine,
      dayOfWeek: (c.dayOfWeekShort || '').toUpperCase(),
      weddingTime: c.weddingTime || '',
      venueName: c.mahalName || '',
      venueCity: c.venueCity || '',
    },
    venue: {
      ...staticData.venue,
      venueName: c.mahalName || '',
      venueLine1: [c.mahalName, c.venueAddress].filter(Boolean).join(', '),
      venueLine2: [c.venueCity, c.state].filter(Boolean).join(', '),
      mapUrl: c.mapLink || content.demo.venue.mapUrl,
    },
    countdown: {
      ...staticData.countdown,
      targetDateTimeISO: savedData?.countdown?.targetDateTimeISO || c.weddingDateISO,
    },
    story: {
      ...staticData.story,
      items: c.userPhotos.map((image) => ({ image })),
    },
    events: {
      ...staticData.events,
      // Purchased invite: only the customer's events. Builder preview: demo events until they add some.
      items: c.mode === 'live' ? c.userEvents : c.events,
    },
    invitation: {
      ...staticData.invitation,
      message: c.welcomeMessage,
    },
  }

  const customEvents = activeData?.customEvents || savedData?.customEvents || null

  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 768,
    height: typeof window !== 'undefined' ? window.innerHeight : 1024,
  }))

  useEffect(() => {
    const handleResize = () => setViewport({ width: window.innerWidth, height: window.innerHeight })
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const isTablet = viewport.width >= 600 && viewport.width <= 1024 && viewport.height >= viewport.width * 0.85

  // ── Envelope Opening & Audio State (Midnight Waltz Architecture) ──
  const [hasOpened, setHasOpened] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMusicMuted, setIsMusicMuted] = useState(false)
  const videoRef = useRef(null)
  const audioRef = useRef(null)

  const activeMusicSrc = savedData?.musicSrc || bgMusicSrc

  useEffect(() => {
    if (!hasOpened) {
      window.scrollTo(0, 0)
      document.body.style.overflow = 'hidden'
    } else {
      window.scrollTo(0, 0)
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [hasOpened])

  useEffect(() => {
    if (hasOpened && audioRef.current && !isMusicMuted) {
      audioRef.current.muted = false
      audioRef.current.volume = 1
      if (audioRef.current.paused) {
        audioRef.current.play().catch(() => {})
      }
    }
  }, [hasOpened, isMusicMuted])

  const handleOpenCover = () => {
    if (hasOpened || isPlaying) return
    setIsPlaying(true)
    if (videoRef.current) {
      videoRef.current.play().catch(console.error)
    }
    // Song plays immediately right after tap to open along with the video
    if (audioRef.current && !isMusicMuted) {
      audioRef.current.muted = false
      audioRef.current.volume = 1
      audioRef.current.play().catch(() => {})
    }
    // Safety fallback: if video playback freezes or fails, transition after 7 seconds
    setTimeout(() => {
      setHasOpened((prev) => {
        if (!prev) return true
        return prev
      })
    }, 7000)
  }

  const handleTimeUpdate = () => {
    const vid = videoRef.current
    if (vid) {
      if (vid.duration && vid.currentTime > 0.5 && vid.currentTime >= vid.duration - 0.25) {
        if (!hasOpened) {
          setHasOpened(true)
        }
      }
    }
  }

  const handleVideoEnded = () => {
    setHasOpened(true)
  }

  const toggleMusic = () => {
    setIsMusicMuted(!isMusicMuted)
    if (audioRef.current) {
      if (isMusicMuted) {
        audioRef.current.muted = false
        audioRef.current.play().catch(() => {})
      } else {
        audioRef.current.pause()
      }
    }
  }

  // Centralized, dynamic feature & visibility resolution across all templates
  const {
    showWatermark,
    showRsvp: effectiveShowRsvp,
    showPhotoCards,
    showSchedule,
    showVenue,
    showWelcome,
    showCountdown,
    photos: userPhotos,
  } = resolveInvitationFeatures({
    savedData,
    draftData,
    isCustomPreview,
    isPreview,
    customEvents,
  })

  // ── Preview Watermarks ─────────────────────────────────────────
  const effectiveShowWatermark = savedData?.showWatermark === false ? false : showWatermark

  // ── Render Template Sections ──────────────────────────────────
  return (
    <div className="relative min-h-screen bg-[#F8F3EA] text-[#352520]">
      {/* ── Realistic Interactive Envelope Cover Video (Midnight Waltz Architecture) ── */}
      <SouthernSerenadeCover
        hasOpened={hasOpened}
        isPlaying={isPlaying}
        videoRef={videoRef}
        coverVideoSrc={ASSETS.coverVideo}
        coverPosterSrc={ASSETS.coverPoster}
        handleOpenCover={handleOpenCover}
        handleTimeUpdate={handleTimeUpdate}
        handleVideoEnded={handleVideoEnded}
      />

      {/* Background Music Player */}
      <audio
        ref={audioRef}
        src={activeMusicSrc}
        loop
        playsInline
        preload="metadata"
      />

      {/* Floating Music Button */}
      {hasOpened && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          onClick={toggleMusic}
          className="fixed bottom-6 right-4 z-50 p-3 rounded-full backdrop-blur-sm shadow-[0_4px_15px_rgba(0,0,0,0.4)] transition-all hover:scale-105 active:scale-95"
          style={{ 
            backgroundColor: `#731924EE`, 
            color: '#F8F3EA', 
            border: `1px solid rgba(197, 160, 89, 0.45)` 
          }}
          aria-label="Toggle Music"
        >
          {isMusicMuted ? <MusicOffIcon /> : <MusicOnIcon />}
        </motion.button>
      )}

      {/* ── RESPONSIVE PORTRAIT FRAME (MOBILE / TABLET / DESKTOP) ── */}
      <div className="flex justify-center items-start min-h-screen bg-[#EBDCB9]">
        <div className="relative w-full max-w-[min(100%,65svh)] min-[1025px]:max-w-[480px] min-h-[100svh] bg-[#F8F3EA] shadow-[0_0_80px_rgba(40,10,15,0.25)]">
          <PreviewWatermark show={effectiveShowWatermark} color="#731924" />
          {isCustomPreview && (
            <TemplatePreviewBar templateId="southern-serenade" draftData={draftData} primaryColor="#731924" />
          )}

          {/* 1. Hero Section */}
          <SouthernSerenadeHero data={data.hero} isDesktop={false} isTablet={isTablet} hasOpened={hasOpened} />

          {/* 2. Photo Cards Section */}
          {showPhotoCards && (
            <SouthernSerenadePhotoCards
              groomName={data.hero.groomName}
              brideName={data.hero.brideName}
              photos={userPhotos}
              isDesktop={false}
              isTablet={isTablet}
            />
          )}

          {/* 3. Welcome Section (using Welcome Tray artwork directly, no div banner) */}
          {showWelcome && (
            <SouthernSerenadeWelcome data={data.invitation} isDesktop={false} isTablet={isTablet} />
          )}

          {/* Dedicated Custom Event Sections (if provided) */}
          {customEvents && customEvents.map((event) => (
            <SouthernSerenadeEventSection key={event.id} event={event} isDesktop={false} isTablet={isTablet} />
          ))}

          {/* 4. Venue Section (directly on venue artwork, no div banner) */}
          {showVenue && (
            <SouthernSerenadeVenue data={data.venue} isDesktop={false} isTablet={isTablet} />
          )}

          {/* 5. Wedding Schedule (Royal Heirloom style S-Curve, Haldi/Wedding/Reception) */}
          {showSchedule && (
            <SouthernSerenadeSchedule data={data.events} isDesktop={false} isTablet={isTablet} />
          )}

          {/* 6. Default RSVP with matching theme color & matching events */}
          {effectiveShowRsvp && (
            <div className="relative w-full overflow-hidden">
              <img
                src={ASSETS.plainBg}
                alt=""
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  zIndex: 0,
                }}
              />
              <div className="relative z-10">
                <InviteQRSVP
                  events={data?.events?.items || defaultEvents}
                  weddingCode={savedData?.code}
                  groupSlug={groupSlug}
                  isPreview={!savedData}
                  theme="southern-serenade"
                  config={savedData?.rsvpData}
                />
              </div>
            </div>
          )}

          {/* 7. Countdown Section (directly on gopuram artwork, no div banner) */}
          {showCountdown && (
            <SouthernSerenadeCountdown data={data.countdown} isDesktop={false} isTablet={isTablet} />
          )}

          {/* 8. InviteQue Footer */}
          <Footer data={data.footer} theme="traditional" isDesktop={false} />
        </div>
      </div>
    </div>
  )
}

import { useMemo } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useDraft } from '../context/DraftContext.jsx'
import Countdown from '../components/Countdown.jsx'
import Events from '../components/Events.jsx'
import Footer from '../components/Footer.jsx'
import Hero from '../components/Hero.jsx'
import Invitation from '../components/Invitation.jsx'
import Story from '../components/Story.jsx'
import Venue from '../components/Venue.jsx'
import CustomSection from '../components/CustomSection.jsx'
import InviteQRSVP from '../components/InviteQRSVP.jsx'
import { weddingData as staticData } from '../weddingData.js'
import { resolveInviteContent } from '../invite/inviteContent.js'
import { resolveInvitationFeatures } from '../utils/invitationFeatures.js'
import { buildClassicTemplateData, classicDefaults } from '../invite/classicTemplateData.js'

export default function TemplateAuraOfElegance({ savedData, groupSlug: propGroupSlug }) {
  const location = useLocation()
  const { templateId } = useParams()
  const { draftData: _rawDraft } = useDraft();
  const isCustomPreview = new URLSearchParams(location.search).get('customPreview') === 'true';
  const draftData = useMemo(() => (isCustomPreview ? (_rawDraft || {}) : {}), [isCustomPreview, _rawDraft]);
  const navigate = useNavigate()
  const isPreview = new URLSearchParams(location.search).get('preview') === 'true'
  const groupSlug = propGroupSlug || new URLSearchParams(location.search).get('group')

  const sections = savedData?.sections || draftData?.sections || {}
  const showHero = sections.showHero !== false
  const showStory = sections.showStory !== false


  // Watermark is shown unless the invitation has been paid
  const isPaid = savedData && (
    String(savedData.status).toUpperCase() === 'PAID' ||
    savedData.isPaid === true ||
    (savedData.coupleData && savedData.coupleData.isPaid === true)
  )
  const showWatermark = isPreview || isCustomPreview || !isPaid

  // Content: customer data (live / draft, every backend shape) or the template demo (weddingData.js).
  const c = useMemo(
    () => resolveInviteContent({ savedData, draftData, isCustomPreview, defaults: classicDefaults(staticData) }),
    [savedData, draftData, isCustomPreview]
  )

  const data = c.mode !== 'demo' ? buildClassicTemplateData(c, staticData) : staticData

  const { showGallery, showSchedule, showWelcome, showVenue, showCountdown } = resolveInvitationFeatures({ savedData, draftData, isCustomPreview, isPreview })

  const customSectionData = savedData ? (savedData.invitationData || {}) : draftData
    const isRsvpPaid = Boolean(
    savedData?.isRsvpPaid ||
    savedData?.rsvpData?.isPaid ||
    savedData?.invitationData?.isRsvpPaid ||
    savedData?.wasRsvpPaid ||
    (String(savedData?.status).toUpperCase() === 'PAID' && Number(savedData?.amountPaid) >= 2999 && (savedData?.rsvpData?.enabled || savedData?.invitationData?.hasRsvp || savedData?.hasRsvp))
  )

  const isPreviewMode = Boolean(
    (typeof isCustomPreview !== 'undefined' && isCustomPreview) ||
    (typeof isPreview !== 'undefined' && isPreview) ||
    (typeof window !== 'undefined' && (new URLSearchParams(window.location.search).get('preview') === 'true' || new URLSearchParams(window.location.search).get('customPreview') === 'true'))
  )

  const wantsRsvp = savedData
    ? (savedData.invitationData?.hasRsvp !== undefined
        ? Boolean(savedData.invitationData.hasRsvp)
        : Boolean(savedData.rsvpData?.enabled || savedData.hasRsvp))
    : (draftData?.hasRsvp !== undefined ? Boolean(draftData.hasRsvp) : true)

  const showRsvp = isPreviewMode
    ? wantsRsvp
    : (savedData ? (isRsvpPaid && wantsRsvp) : Boolean(draftData?.hasRsvp ?? true))

  return (
    <div className="relative min-h-screen bg-[#FFF0EC] text-primary">
      {/* MOBILE VIEW (Existing max-w-[430px] layout) */}
      <div className="md:hidden flex justify-center items-start min-h-screen bg-[#1a1a1a]">
        <div className="relative w-full max-w-[430px] min-h-[100svh] bg-background text-primary shadow-[0_0_80px_rgba(0,0,0,0.5)]">
          {/* Fixed Watermark Overlay */}
          {showWatermark && (
            <div className="pointer-events-none fixed inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-[100] opacity-[0.45] select-none">
              <span className="absolute top-[8%] left-1/2 -translate-x-1/2 text-[18px] font-medium tracking-[0.2em] text-primary" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                preview-inviteque
              </span>
              <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[18px] font-medium tracking-[0.2em] text-primary" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                preview-inviteque
              </span>
              <span className="absolute bottom-[8%] left-1/2 -translate-x-1/2 text-[18px] font-medium tracking-[0.2em] text-primary" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                preview-inviteque
              </span>
            </div>
          )}

          {/* Floating Continue Button for Preview */}
          {isCustomPreview && (
            <div className="fixed bottom-8 left-1/2 z-[110] -translate-x-1/2 px-6 w-full max-w-[400px]">
              <div className="flex gap-3">
                <button
                  onClick={() => navigate(`/builder/${templateId}?step=4`, { state: { step: 4 } })}
                  className="flex-1 flex items-center justify-center gap-2 rounded-full border border-iqBorder bg-white py-4 text-sm font-bold text-iqText shadow-[0_20px_50px_rgba(0,0,0,0.2)] transition hover:scale-105 active:scale-95"
                >
                  <span>←</span>
                  Back
                </button>
                <button
                  onClick={() => navigate('/payment', { state: { draftData, templateId } })}
                  className="flex-1 flex items-center justify-center gap-3 rounded-full bg-black py-4 text-sm font-bold text-white shadow-[0_20px_50px_rgba(0,0,0,0.4)] transition hover:scale-105 active:scale-95"
                >
                  Proceed
                  <span className="text-xs opacity-50">→</span>
                </button>
              </div>
            </div>
          )}

          <Hero data={data.hero} />
          <CustomSection photoBgDesktop="/assets/templates/aura-of-elegance/texture-pink.webp" photoBgMobile="/assets/templates/aura-of-elegance/texture-pink.webp" data={customSectionData} />
          {showGallery && <Story data={data.story} />}
          {showWelcome && <Invitation data={data.invitation} />}
          {showVenue && <Venue data={data.venue} />}
          {showSchedule && <Events data={data.events} bgImage="/assets/templates/aura-of-elegance/texture-pink.webp" />}
          {showRsvp && (
            <InviteQRSVP
            events={data?.events?.items || data?.events || []}
              weddingCode={savedData?.code}
              groupSlug={groupSlug}
              isPreview={!savedData}
              theme="rose"
              config={savedData?.rsvpData}
            />
          )}
          {showCountdown && (
  <Countdown data={data.countdown} centerText={true} />
)}
          <Footer data={data.footer} />
        </div>
      </div>

      {/* DESKTOP VIEW (New Full-Width Sequential Layout) */}
      <div className="hidden md:block w-full min-h-screen bg-[#FFF6F2] relative">
        {/* Fixed Watermark Overlay for Desktop */}
        {showWatermark && (
          <div className="pointer-events-none fixed inset-0 z-[100] opacity-[0.28] select-none flex flex-col justify-around items-center">
            <span className="text-[32px] font-medium tracking-[0.3em] text-primary" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              PREVIEW — INVITEQUE
            </span>
            <span className="text-[32px] font-medium tracking-[0.3em] text-primary" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              PREVIEW — INVITEQUE
            </span>
          </div>
        )}

        {/* Floating Continue Button for Preview on Desktop */}
        {isCustomPreview && (
          <div className="fixed bottom-8 right-8 z-[110] flex gap-4">
            <button
              onClick={() => navigate(`/builder/${templateId}?step=4`, { state: { step: 4 } })}
              className="px-8 py-4 rounded-full border border-iqBorder bg-white text-sm font-bold text-iqText shadow-[0_10px_30px_rgba(0,0,0,0.15)] transition hover:scale-105 active:scale-95"
            >
              ← Back to Edit
            </button>
            <button
              onClick={() => navigate('/payment', { state: { draftData, templateId } })}
              className="px-10 py-4 rounded-full bg-black text-sm font-bold text-white shadow-[0_10px_30px_rgba(0,0,0,0.25)] transition hover:scale-105 active:scale-95"
            >
              Proceed →
            </button>
          </div>
        )}

        {/* 1) Hero Section - Full width Palace / Cherry Blossom BG */}
        <div className="w-full">
          <Hero data={data.hero} isDesktop={true} />
        </div>
        <div className="w-full">
          <CustomSection photoBgDesktop="/assets/templates/aura-of-elegance/texture-pink.webp" photoBgMobile="/assets/templates/aura-of-elegance/texture-pink.webp" data={customSectionData} />
        </div>

        {/* 2) Our Moments Section (Photo 1, Photo 2, Photo 3 side-by-side) */}
        {showGallery && (
          <div className="w-full">
            <Story data={data.story} isDesktop={true} />
          </div>
        )}

        {/* 3) Our Story, Our Journey Section (Envelope Card centered) */}
        {showWelcome && (
          <div className="w-full py-16 bg-[#fff6f2]">
            <Invitation data={data.invitation} isDesktop={true} />
          </div>
        )}

        {/* 4) Venue Section (Details + QR Code map card side-by-side) */}
        {showVenue && (
          <div className="w-full">
            <Venue data={data.venue} isDesktop={true} bgImage="/assets/templates/aura-of-elegance/venue-bg.webp" />
          </div>
        )}

        {/* 5) Wedding Schedule Section (Reception, Haldi, Wedding Vows side-by-side) */}
        {showSchedule && (
          <div className="w-full">
            <Events data={data.events} isDesktop={true} bgImage="/assets/templates/aura-of-elegance/texture-pink.webp" />
          </div>
        )}

        {/* 6) RSVP Section */}
        {showRsvp && (
          <div className="w-full">
            <InviteQRSVP
            events={data?.events?.items || data?.events || []}
              weddingCode={savedData?.code}
              groupSlug={groupSlug}
              isPreview={!savedData}
              theme="rose"
              config={savedData?.rsvpData}
            />
          </div>
        )}

        {/* 7) Forever / Countdown Section */}
        <div className="w-full">
          {showCountdown && (
  <Countdown data={data.countdown} isDesktop={true} centerText={true} />
)}
        </div>

        {/* Footer Section */}
        <div className="w-full">
          <Footer data={data.footer} isDesktop={true} />
        </div>
      </div>
    </div>
  )
}

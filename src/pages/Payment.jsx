import { useState, useEffect } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useDraft } from '../context/DraftContext'
import { API_URL } from '../config'
import { compressImageForUpload } from '../utils/imageCompression'
import { uploadToR2 } from '../utils/r2Upload'
const logo = "/assets/logo/inviteq-logo.webp"
import InvitequeLoader from '../components/InvitequeLoader.jsx'
import { fadeUp } from '../motionVariants'
import { templates, houseWarmingTemplates } from '../templates/templates'
import royalPalaceMapping from '../royalPalaceCloudinaryMapping.json'
import everlastingVowsMapping from '../everlastingVowsCloudinaryMapping.json'
const themeImg = "/assets/brand/theme-preview.webp"

export default function Payment() {
  const location = useLocation()
  const navigate = useNavigate()
  const { saveInvitation, user, loading: authLoading } = useAuth()
  const { draftData: contextDraft, updateDraft } = useDraft()

  // State hooks MUST be declared unconditionally at the very top of the component
  const [isProcessing, setIsProcessing] = useState(false)
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [couponError, setCouponError] = useState('')
  const [couponSuccess, setCouponSuccess] = useState('')
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false)

  // URL & Location queries
  const searchParams = new URLSearchParams(location.search)
  const queryTemplateId = searchParams.get('templateId')
  const queryCode = searchParams.get('code')
  const effectiveCode = location.state?.draftData?.code || queryCode || location.state?.code

  // Loaded invite from API if code is present but draft data is missing or stale
  const [loadedInvite, setLoadedInvite] = useState(null)
  const [loadingInvite, setLoadingInvite] = useState(false)

  useEffect(() => {
    // If an invitation code exists and we don't have couple data in location.state
    if (effectiveCode && user?.token && (!location.state?.draftData?.groomName || location.state?.draftData?.code !== effectiveCode)) {
      setLoadingInvite(true)
      fetch(`${API_URL}/api/invites/${effectiveCode}`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data && (data.code || data.id)) {
            setLoadedInvite(data)
          }
        })
        .catch(err => console.error('Failed to load invite in payment:', err))
        .finally(() => setLoadingInvite(false))
    }
  }, [effectiveCode, user?.token, location.state])

  const baseFromLoaded = loadedInvite ? {
    id: loadedInvite.id,
    code: loadedInvite.code,
    templateId: loadedInvite.templateId,
    groomName: loadedInvite.coupleData?.groomName || loadedInvite.groomName || '',
    brideName: loadedInvite.coupleData?.brideName || loadedInvite.brideName || '',
    weddingDate: loadedInvite.heroData?.weddingDate || (typeof loadedInvite.weddingDate === 'string' ? loadedInvite.weddingDate : loadedInvite.weddingDate?.day) || '',
    weddingMonth: loadedInvite.heroData?.weddingMonth || loadedInvite.weddingDate?.month || '',
    weddingYear: loadedInvite.heroData?.weddingYear || loadedInvite.weddingDate?.year || '',
    weddingTime: loadedInvite.heroData?.weddingTime || loadedInvite.weddingTime || '',
    mahalName: loadedInvite.venueData?.mahalName || loadedInvite.mahalName || '',
    venueAddress: loadedInvite.venueData?.venueAddress || loadedInvite.venueAddress || '',
    venueCity: loadedInvite.venueData?.venueCity || loadedInvite.venueCity || '',
    state: loadedInvite.venueData?.state || loadedInvite.state || '',
    mapLink: loadedInvite.venueData?.mapLink || loadedInvite.mapLink || '',
    showGallery: loadedInvite.scheduleData?.showGallery !== undefined ? loadedInvite.scheduleData?.showGallery : true,
    showSchedule: loadedInvite.scheduleData?.showSchedule !== undefined ? loadedInvite.scheduleData?.showSchedule : true,
    photos: loadedInvite.storyData?.photos || loadedInvite.photos || [null, null, null],
    scheduleItems: loadedInvite.scheduleData?.items || loadedInvite.eventSchedule || [],
    status: loadedInvite.status,
    amountPaid: loadedInvite.amountPaid || 0,
    hasRsvp: location.state?.isRsvpUpgrade ? true : Boolean(loadedInvite.hasRsvp ?? loadedInvite.invitationData?.hasRsvp ?? loadedInvite.rsvpData?.enabled ?? false),
    // The server's hasRsvp column is the RSVP entitlement (set only by a verified payment).
    wasRsvpPaid: typeof loadedInvite.hasRsvp === 'boolean' ? loadedInvite.hasRsvp : Boolean(loadedInvite.isRsvpPaid || loadedInvite.rsvpData?.isPaid || (Number(loadedInvite.amountPaid) >= 2999)),
    isRsvpPaid: typeof loadedInvite.hasRsvp === 'boolean' ? loadedInvite.hasRsvp : Boolean(loadedInvite.isRsvpPaid || loadedInvite.rsvpData?.isPaid || (Number(loadedInvite.amountPaid) >= 2999)),
  } : null

  const resolvedDraftSource = location.state?.draftData || baseFromLoaded || contextDraft || {}
  const draftData = { 
    ...resolvedDraftSource,
    hasRsvp: location.state?.isRsvpUpgrade ? true : (resolvedDraftSource.hasRsvp !== undefined ? resolvedDraftSource.hasRsvp : false),
    _pendingPhotoFiles: contextDraft?._pendingPhotoFiles || location.state?.draftData?._pendingPhotoFiles || {},
    _pendingFamilyPhotoFile: contextDraft?._pendingFamilyPhotoFile || location.state?.draftData?._pendingFamilyPhotoFile || null
  }

  const templateId = location.state?.templateId || 
                     location.state?.draftData?.templateId || 
                     loadedInvite?.templateId ||
                     queryTemplateId || 
                     draftData?.templateId || 
                     'twilight-serenade'

  // Get template details — search both wedding and house warming with safe fallback
  const template = templates.find(t => t.id === templateId) || 
                   houseWarmingTemplates.find(t => t.id === templateId) || 
                   templates.find(t => t.id === 'twilight-serenade') || 
                   templates[0]

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login')
    }
  }, [user, authLoading, navigate])

  const isSunflower = templateId === 'sunflower-fields'
  const isTwilight = templateId === 'template-2' || templateId === 'twilight-serenade'
  const isEverlasting = templateId === 'template-4' || templateId === 'everlasting-vows' || templateId === 'everlastingvows'
  const isRoyalPalace = templateId === 'template-3' || templateId === 'royal-palace'
  const isModernHearth = templateId === 'modernhearth' || templateId === 'modern-hearth' || templateId === 'house-warming-1'
  const isMidnightWaltz = templateId === 'midnight-waltz'
  const isRoyalHeirloom = templateId === 'royal-heirloom'
  const isRajasthaniVows = templateId === 'rajasthani-vows' || templateId === 'rajestani-vows'
  const isSouthernSerenade = templateId === 'southern-serenade'
  const isEternalCovenant = templateId === 'eternal-covenant'
  const isRoyalHeritage = templateId === 'royal-heritage'
  const isPinkBlossom = templateId === 'pink-blossom'
  const isAuraOfElegance = templateId === 'aura-of-elegance' || templateId === 'template-1'

  const coverImage = isSunflower
    ? (royalPalaceMapping['hero-first-frame-desktop.jpg'] || "/backgrounds/Sunflower-template/frames/desktop/desktop-view.webp")
    : isTwilight 
      ? "/assets/templates/twilight-serenade/hero-desktop.webp" 
      : isEverlasting
        ? (everlastingVowsMapping['hero_desktop.png'] || "/assets/templates/everlasting-vows/hero-desktop.webp")
        : isRoyalPalace
          ? (royalPalaceMapping['hero-first-frame-desktop.jpg'] || "/assets/templates/sunflower-fields/hero-first-frame-desktop.webp")
          : isModernHearth
            ? "/assets/templates/modern-hearth/hero-desktop.webp"
            : isMidnightWaltz
              ? "/assets/templates/midnight-waltz/hero-desktop.webp"
              : isRoyalHeirloom
                ? "/assets/templates/royal-heirloom/hero-bg-mobile.webp"
                : isRajasthaniVows
                  ? "/assets/templates/rajestani-vows/hero-mobile.webp"
                  : isEternalCovenant
                    ? "/assets/templates/eternal-covenant/thumbnail.webp"
                  : isSouthernSerenade
                    ? "/assets/templates/southern-serenade/hero_bg.webp"
                    : isRoyalHeritage
                      ? "/assets/templates/royal-heritage/royal-heritage-thumbnail.webp"
                      : isPinkBlossom
                        ? "/assets/templates/pinkblossom/PinkBlossom-landing-thumbnail.webp"
                        : template?.thumbnail || themeImg

  const headerGradient = isTwilight
    ? "from-[#2d3a28] via-[#3D5236] to-[#2d3a28]"
    : isEverlasting
      ? "from-[#705915] via-[#8A6E1E] to-[#705915]"
      : isRoyalPalace
        ? "from-[#5C0A14] via-[#8A6E1E] to-[#5C0A14]"
        : isModernHearth
          ? "from-[#4A2A0E] via-[#6B351D] to-[#4A2A0E]"
          : isRajasthaniVows
            ? "from-[#5C1A0E] via-[#8B2500] to-[#5C1A0E]"
            : isMidnightWaltz
              ? "from-[#1a1c29] via-[#2c2f42] to-[#1a1c29]"
              : isEternalCovenant
                ? "from-[#1B2A4A] via-[#2D426E] to-[#1B2A4A]"
              : isSouthernSerenade
                ? "from-[#4A1521] via-[#6B2232] to-[#4A1521]"
                : "from-[#5C0A14] via-[#7B0F1A] to-[#5C0A14]"

  const defaultTemplatePrice = template?.price || 2499 // Base price in INR based on template config
  const [liveTemplatePrice, setLiveTemplatePrice] = useState(defaultTemplatePrice)

  // Dynamically synchronize live configured template price from backend database
  useEffect(() => {
    if (templateId) {
      fetch(`${API_URL}/api/templates/${encodeURIComponent(templateId)}`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data && (data.priceInRupees || data.priceInPaise)) {
            const fetchedPrice = data.priceInRupees || (data.priceInPaise / 100)
            if (fetchedPrice > 0) {
              setLiveTemplatePrice(fetchedPrice)
            }
          }
        })
        .catch(() => {
          // Gracefully fallback to static catalog template price
        })
    }
  }, [templateId])

  const TEMPLATE_PRICE = liveTemplatePrice || defaultTemplatePrice

  const isTemplatePaid = Boolean(
    String(draftData.status).toUpperCase() === 'PAID' || 
    draftData.isPaid === true ||
    (draftData.coupleData && draftData.coupleData.isPaid === true) ||
    Number(draftData.amountPaid) > 0
  )
  // wasRsvpPaid comes from the server's hasRsvp entitlement (Builder / loaded invite); older drafts fall back to legacy flags.
  const wasRsvpPaid = typeof draftData.wasRsvpPaid === 'boolean'
    ? Boolean(isTemplatePaid && draftData.wasRsvpPaid)
    : Boolean(isTemplatePaid && (draftData.isRsvpPaid || draftData.rsvpData?.isPaid || draftData.invitationData?.isRsvpPaid || draftData.wasRsvpPaid || (Number(draftData.amountPaid) >= 2999 && (draftData.rsvpData?.enabled || draftData.hasRsvp || draftData.invitationData?.hasRsvp))))
  const wantsRsvp = Boolean(draftData.hasRsvp)

  // Is this an RSVP add-on upgrade for an invitation that was already paid?
  const isRsvpUpgrade = isTemplatePaid && wantsRsvp && !wasRsvpPaid
  const isAlreadyFullyPaid = isTemplatePaid && (!wantsRsvp || wasRsvpPaid)

  if (authLoading || loadingInvite) {
    return <InvitequeLoader fullScreen={true} size="md" />
  }

  if (!user) return null

  if (!draftData || !template) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-iqBg">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-iqText">Invalid Payment Session</h1>
          <button
            onClick={() => navigate('/')}
            className="mt-6 rounded-full bg-black px-8 py-3 text-sm font-bold text-white hover:opacity-90"
          >
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code')
      setCouponSuccess('')
      return
    }

    setIsValidatingCoupon(true)
    setCouponError('')
    setCouponSuccess('')

    try {
      const response = await fetch(`${API_URL}/api/coupons/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`
        },
        body: JSON.stringify({ code: couponCode.trim() })
      })

      if (!response.ok) {
        throw new Error('Failed to validate coupon')
      }

      const data = await response.json()
      if (data.isValid || data.valid) {
        setAppliedCoupon({
          code: data.code,
          discountPercentage: data.discountPercentage
        })
        setCouponSuccess(data.message || 'Coupon applied successfully!')
        setCouponError('')
      } else {
        setAppliedCoupon(null)
        setCouponError(data.message || 'Invalid coupon code.')
        setCouponSuccess('')
      }
    } catch (error) {
      console.error('Coupon validation error:', error)
      setCouponError('Error validating coupon. Please try again.')
      setCouponSuccess('')
    } finally {
      setIsValidatingCoupon(false)
    }
  }

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null)
    setCouponCode('')
    setCouponSuccess('')
    setCouponError('')
  }

  const templatePriceToCharge = isTemplatePaid ? 0 : TEMPLATE_PRICE
  const rsvpPriceToCharge = isTemplatePaid ? (isRsvpUpgrade ? 500 : 0) : (wantsRsvp ? 500 : 0)
  const BASE_TOTAL_PRICE = templatePriceToCharge + rsvpPriceToCharge
  const discount = appliedCoupon ? Number(((BASE_TOTAL_PRICE * appliedCoupon.discountPercentage) / 100).toFixed(2)) : 0
  const finalPrice = Number((BASE_TOTAL_PRICE - discount).toFixed(2))

  const handlePaymentClick = async () => {
    setIsProcessing(true)
    try {
      // Upload any pending local photos to Cloudinary before saving
      const resolvedPhotos = [...(draftData.photos || [null, null, null])]
      const pendingFiles = draftData._pendingPhotoFiles || {}

      const photoUploadPromises = Object.entries(pendingFiles).map(async ([index, file]) => {
        if (file && (file instanceof Blob || file instanceof File)) {
          const compressed = await compressImageForUpload(file)
          const resultUrl = await uploadToR2(compressed)
          if (resultUrl) {
            resolvedPhotos[Number(index)] = resultUrl
          }
        }
      })

      let resolvedFamilyPhoto = draftData.familyPhoto || null
      if (draftData._pendingFamilyPhotoFile && (draftData._pendingFamilyPhotoFile instanceof Blob || draftData._pendingFamilyPhotoFile instanceof File)) {
        const compressedFamily = await compressImageForUpload(draftData._pendingFamilyPhotoFile)
        const familyResultUrl = await uploadToR2(compressedFamily)
        if (familyResultUrl) {
          resolvedFamilyPhoto = familyResultUrl
        }
      }

      await Promise.all(photoUploadPromises)

      // Ensure any remaining local blob: URLs are cleared if not uploaded
      const finalPhotos = resolvedPhotos.map(p => (p && typeof p === 'string' && p.startsWith('blob:') ? null : p))
      const finalFamilyPhoto = resolvedFamilyPhoto && typeof resolvedFamilyPhoto === 'string' && resolvedFamilyPhoto.startsWith('blob:')
        ? null
        : resolvedFamilyPhoto

      // Use the resolved (uploaded) URLs for the rest of the flow
      const willHaveRsvpPaid = Boolean(wasRsvpPaid || (wantsRsvp && (isRsvpUpgrade || !isTemplatePaid)))
      const resolvedDraft = {
        ...draftData,
        photos: finalPhotos,
        familyPhoto: finalFamilyPhoto
      }
      delete resolvedDraft._pendingPhotoFiles
      delete resolvedDraft._pendingFamilyPhotoFile

      // Update draft context so state is synchronized with Cloudinary URLs
      updateDraft(resolvedDraft)

      // 1. Prepare backend request matching our JSONB columns
      const inviteRequest = {
        id: draftData.id || loadedInvite?.id || location.state?.draftData?.id,
        code: resolvedDraft.code || effectiveCode, // VERY IMPORTANT: Pass code to update instead of creating new
        templateId,
        coupleNames: `${resolvedDraft.groomName || ''} & ${resolvedDraft.brideName || ''}`.trim(),
        coupleData: {
          groomName: resolvedDraft.groomName,
          brideName: resolvedDraft.brideName,
          groomPhoto: resolvedDraft.groomPhoto,
          bridePhoto: resolvedDraft.bridePhoto
        },
        heroData: {
          groomName: resolvedDraft.groomName,
          brideName: resolvedDraft.brideName,
          weddingDate: resolvedDraft.weddingDate,
          weddingMonth: resolvedDraft.weddingMonth,
          weddingYear: resolvedDraft.weddingYear,
          weddingTime: resolvedDraft.weddingTime
        },
        venueData: {
          mahalName: resolvedDraft.mahalName,
          venueAddress: resolvedDraft.venueAddress,
          venueCity: resolvedDraft.venueCity,
          state: resolvedDraft.state,
          mapLink: resolvedDraft.mapLink
        },
        // Flat fields
        groomName: resolvedDraft.groomName,
        brideName: resolvedDraft.brideName,
        weddingDate: {
          day: resolvedDraft.weddingDate,
          month: resolvedDraft.weddingMonth,
          year: resolvedDraft.weddingYear
        },
        weddingTime: resolvedDraft.weddingTime,
        mahalName: resolvedDraft.mahalName,
        venueAddress: resolvedDraft.venueAddress,
        venueCity: resolvedDraft.venueCity,
        venueName: resolvedDraft.venueAddress,
        state: resolvedDraft.state,
        mapLink: resolvedDraft.mapLink,
        photos: resolvedDraft.photos,
        eventSchedule: resolvedDraft.scheduleItems,
        scheduleData: {
          showSchedule: resolvedDraft.showSchedule !== undefined ? resolvedDraft.showSchedule : true,
          showGallery: resolvedDraft.showGallery !== undefined ? resolvedDraft.showGallery : true,
          items: resolvedDraft.scheduleItems
        },
        storyData: {
          photos: resolvedDraft.photos
        },
        invitationData: {
          showGallery: resolvedDraft.showGallery !== undefined ? resolvedDraft.showGallery : true,
          showSchedule: resolvedDraft.showSchedule !== undefined ? resolvedDraft.showSchedule : true,
          showWelcome: resolvedDraft.showWelcome !== undefined ? resolvedDraft.showWelcome : true,
          showVenue: resolvedDraft.showVenue !== undefined ? resolvedDraft.showVenue : true,
          showCountdown: resolvedDraft.showCountdown !== undefined ? resolvedDraft.showCountdown : true,
          hasRsvp: Boolean(resolvedDraft.hasRsvp),
          isRsvpPaid: willHaveRsvpPaid,
          welcomeMessage: resolvedDraft.welcomeMessage,
          showFamilySection: resolvedDraft.showFamilySection,
          familyMessage: resolvedDraft.familyMessage,
          familyPhoto: resolvedDraft.familyPhoto,
          showCustomSection: resolvedDraft.showCustomSection,
          customSectionTitle: resolvedDraft.customSectionTitle,
          customSectionSubtitle: resolvedDraft.customSectionSubtitle,
          customSectionDate: resolvedDraft.customSectionDate,
          customSectionLocation: resolvedDraft.customSectionLocation,
          customSectionContent: resolvedDraft.customSectionContent,
          customSectionPosition: resolvedDraft.customSectionPosition
        },
        isRsvpPaid: willHaveRsvpPaid,
        wasRsvpPaid: willHaveRsvpPaid,
        rsvpData: {
          enabled: Boolean(resolvedDraft.hasRsvp && willHaveRsvpPaid),
          isPaid: willHaveRsvpPaid,
          allowGuestCount: true,
          allowEventSelection: true,
          allowMessage: true,
          allowMaybe: false,
        },
        // Payment status is decided by the server after verification; never sent from the browser.
        couponCode: appliedCoupon ? appliedCoupon.code : null
      }

      // Save invitation as draft first so backend has the row ready
      const savedInvite = await saveInvitation(inviteRequest)
      const inviteUrl = `${window.location.origin}/templates/${templateId}/${savedInvite.code}`

      // Update the inviteRequest with the newly saved ID and code to prevent duplicate creation on verification
      inviteRequest.id = savedInvite.id
      inviteRequest.code = savedInvite.code

      // If already fully paid and no RSVP upgrade is needed, bypass payment entirely
      if (isAlreadyFullyPaid) {
        navigate('/payment-confirmation', {
          state: {
            orderId: savedInvite.id,
            inviteUrl,
            draftData: resolvedDraft,
            template,
            amount: resolvedDraft.amountPaid || 0,
            code: savedInvite.code,
            isUpdate: true
          }
        })
        return
      }

      // If final price is 0 (e.g. 100% discount coupon applied), bypass Razorpay flow
      if (finalPrice <= 0) {
        const verifyRes = await fetch(`${API_URL}/api/payments/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${user?.token}`
          },
          body: JSON.stringify({
            inviteCode: savedInvite.code,
            wantsRsvp: Boolean(draftData.hasRsvp),
            couponCode: appliedCoupon ? appliedCoupon.code : null,
            inviteRequest: { ...inviteRequest, code: savedInvite.code, isRsvpPaid: willHaveRsvpPaid, wasRsvpPaid: willHaveRsvpPaid, couponCode: appliedCoupon ? appliedCoupon.code : null }
          })
        })

        if (!verifyRes.ok) {
          const errData = await verifyRes.json().catch(() => ({}))
          throw new Error(errData.message || 'Failed to mark purchase as successful.')
        }

        navigate('/payment-confirmation', {
          state: {
            orderId: savedInvite.id,
            inviteUrl,
            draftData: resolvedDraft,
            template,
            amount: 0,
            code: savedInvite.code,
            isUpdate: isTemplatePaid
          }
        })
        return
      }

      // 2. Call backend to create Razorpay Order
      const orderRes = await fetch(`${API_URL}/api/payments/order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`
        },
        body: JSON.stringify({
          code: savedInvite.code,
          discountPercentage: appliedCoupon ? appliedCoupon.discountPercentage : null,
          amount: finalPrice,
          wantsRsvp: Boolean(draftData.hasRsvp),
          couponCode: appliedCoupon ? appliedCoupon.code : null
        })
      })

      if (!orderRes.ok) {
        throw new Error('Failed to create payment order.')
      }

      const orderData = await orderRes.json()

      // Server computed nothing to charge (e.g. 100% coupon) -> complete without Razorpay
      if (orderData.enabled && orderData.free) {
        const verifyRes = await fetch(`${API_URL}/api/payments/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${user?.token}`
          },
          body: JSON.stringify({
            inviteCode: savedInvite.code,
            wantsRsvp: Boolean(draftData.hasRsvp),
            couponCode: appliedCoupon ? appliedCoupon.code : null,
            inviteRequest: { ...inviteRequest, code: savedInvite.code, isRsvpPaid: willHaveRsvpPaid, wasRsvpPaid: willHaveRsvpPaid }
          })
        })
        if (!verifyRes.ok) {
          const errData = await verifyRes.json().catch(() => ({}))
          throw new Error(errData.message || 'Failed to complete purchase.')
        }
        navigate('/payment-confirmation', {
          state: {
            orderId: savedInvite.id,
            inviteUrl,
            draftData: resolvedDraft,
            template,
            amount: 0,
            code: savedInvite.code,
            isUpdate: isTemplatePaid
          }
        })
        return
      }

      // 3. Check if payments are enabled or bypassed
      if (!orderData.enabled) {
        // Payment is disabled/turned off -> Mark purchase as successful immediately
        const verifyRes = await fetch(`${API_URL}/api/payments/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${user?.token}`
          },
          body: JSON.stringify({
            inviteCode: savedInvite.code,
            wantsRsvp: Boolean(draftData.hasRsvp),
            couponCode: appliedCoupon ? appliedCoupon.code : null,
            inviteRequest: { ...inviteRequest, code: savedInvite.code, isRsvpPaid: willHaveRsvpPaid, wasRsvpPaid: willHaveRsvpPaid }
          })
        })

        if (!verifyRes.ok) {
          const errData = await verifyRes.json().catch(() => ({}))
          throw new Error(errData.message || 'Failed to mark purchase as successful.')
        }

        navigate('/payment-confirmation', {
          state: {
            orderId: savedInvite.id,
            inviteUrl,
            draftData: resolvedDraft,
            template,
            amount: finalPrice,
            code: savedInvite.code,
            isUpdate: isTemplatePaid
          }
        })
        return
      }

      // 4. Payments are enabled -> Load Razorpay SDK and open modal
      const loadRazorpay = () => {
        return new Promise((resolve) => {
          if (window.Razorpay) {
            resolve(true)
            return
          }
          const script = document.createElement('script')
          script.src = 'https://checkout.razorpay.com/v1/checkout.js'
          script.onload = () => resolve(true)
          script.onerror = () => resolve(false)
          document.body.appendChild(script)
        })
      }

      const isLoaded = await loadRazorpay()
      if (!isLoaded) {
        alert('Failed to load payment gateway SDK. Please try again.')
        setIsProcessing(false)
        return
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'InviteQue',
        description: 'Wedding Invitation Purchase',
        image: logo,
        order_id: orderData.orderId,
        handler: async function (response) {
          try {
            setIsProcessing(true)
            const verifyRes = await fetch(`${API_URL}/api/payments/verify`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${user?.token}`
              },
              body: JSON.stringify({
                inviteCode: savedInvite.code,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                couponCode: appliedCoupon ? appliedCoupon.code : null,
                inviteRequest: { ...inviteRequest, code: savedInvite.code, isRsvpPaid: willHaveRsvpPaid, wasRsvpPaid: willHaveRsvpPaid, couponCode: appliedCoupon ? appliedCoupon.code : null }
              })
            })

            if (!verifyRes.ok) {
              const errData = await verifyRes.json().catch(() => ({}))
              throw new Error(errData.message || 'Payment verification failed.')
            }

            navigate('/payment-confirmation', {
              state: {
                orderId: savedInvite.id,
                inviteUrl,
                draftData: resolvedDraft,
                template,
                amount: finalPrice,
                code: savedInvite.code,
                isUpdate: isTemplatePaid
              }
            })
          } catch (err) {
            console.error('Verification error:', err)
            alert('Payment verification failed. Please try again or contact support.')
          } finally {
            setIsProcessing(false)
          }
        },
        prefill: {
          contact: user?.phoneNumber || '',
          email: user?.email || ''
        },
        theme: {
          color: '#0f172a'
        },
        modal: {
          // User closed the checkout without paying: re-enable the button
          ondismiss: () => setIsProcessing(false)
        }
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (resp) => {
        console.error('Razorpay payment failed:', resp?.error)
        setIsProcessing(false)
        alert(resp?.error?.description || 'Payment failed. No money was taken; please try again.')
      })
      rzp.open()
      // Keep the button disabled while the Razorpay modal is open; handler/ondismiss/failed reset it.
      return

    } catch (error) {
      console.error('Save error:', error)
      alert(error.message || 'Error saving invitation. Please try again.')
    }
    setIsProcessing(false)
  }

  return (
    <div className="min-h-screen bg-iqBg font-saas text-iqText flex flex-col">
      {/* Header */}
      <header className="border-b border-iqBorder bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2 hover:opacity-85 transition-opacity">
            <img src={logo} alt="Inviteque" className="h-8 w-auto" />
            <span className="text-sm md:text-lg font-bold">{isTemplatePaid ? 'Update' : 'Payment'}</span>
          </Link>
          <button
            onClick={() => navigate(-1)}
            className="text-sm font-semibold text-iqText/60 hover:text-iqText transition-colors"
          >
            ← Back
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-2xl px-6 py-8 md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-8"
        >
          {/* Summary Section */}
          <div className="space-y-6">
            <div className="text-center">
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                {isAlreadyFullyPaid
                  ? 'Review Your Updates'
                  : isRsvpUpgrade
                    ? 'Upgrade with RSVP Add-on'
                    : 'Order Summary'}
              </h1>
              <p className="text-iqText/60">
                {isAlreadyFullyPaid
                  ? 'Confirm your updated wedding details before they go live'
                  : isRsvpUpgrade
                    ? 'Activate interactive RSVP tracking and guest management for your invitation'
                    : 'Review your invitation details and proceed to activate'}
              </p>
            </div>

            {/* Main Info Card */}
            <motion.div
              variants={fadeUp}
              className="rounded-[2.5rem] border border-iqBorder bg-white overflow-hidden shadow-luxury"
            >
              {/* Template Image / Header */}
              <div className={`h-40 md:h-52 overflow-hidden bg-gradient-to-br ${headerGradient} relative`}>
                <img
                  src={coverImage}
                  alt={template.name}
                  className="w-full h-full object-cover opacity-50"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white">
                    <span className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-60">Template</span>
                    <h2 className="text-2xl font-serif italic mt-1">{template.name}</h2>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8 md:p-10 space-y-6">
                {/* Couple Summary */}
                <div className="space-y-4 pb-6 border-b border-iqBorder">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-iqText/40 font-bold uppercase tracking-widest text-[10px]">Couple</span>
                    <span className="font-bold text-lg">{draftData.groomName} & {draftData.brideName}</span>
                  </div>
                   <div className="flex justify-between items-center text-sm">
                    <span className="text-iqText/40 font-bold uppercase tracking-widest text-[10px]">Date</span>
                    <span className="font-bold">{draftData.weddingDate} {draftData.weddingMonth} {draftData.weddingYear}</span>
                  </div>
                  {draftData.weddingTime && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-iqText/40 font-bold uppercase tracking-widest text-[10px]">Time</span>
                      <span className="font-bold">{draftData.weddingTime}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-start text-sm">
                    <span className="text-iqText/40 font-bold uppercase tracking-widest text-[10px]">Venue</span>
                    <span className="font-bold text-right max-w-[200px]">{draftData.mahalName}</span>
                  </div>
                </div>

                {/* Feature Status */}
                <div className="grid grid-cols-3 gap-2.5 pb-4">
                  <div className="rounded-xl bg-iqBg/50 p-2.5 border border-iqBorder text-center">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-iqText/40 block mb-0.5">Gallery</span>
                    <span className="text-xs font-semibold">{draftData.showGallery ? 'Enabled' : 'Disabled'}</span>
                  </div>
                  <div className="rounded-xl bg-iqBg/50 p-2.5 border border-iqBorder text-center">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-iqText/40 block mb-0.5">Schedule</span>
                    <span className="text-xs font-semibold">{draftData.showSchedule ? 'Enabled' : 'Disabled'}</span>
                  </div>
                  <div className="rounded-xl bg-iqBg/50 p-2.5 border border-iqBorder text-center">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-iqText/40 block mb-0.5">RSVP Subsystem</span>
                    <span className={`text-xs font-semibold ${draftData.hasRsvp ? 'text-emerald-700' : 'text-iqText/60'}`}>
                      {draftData.hasRsvp ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>

                {/* Coupon Code Input (if payment is due) */}
                {!isAlreadyFullyPaid && (
                  <div className="space-y-3 pt-4 border-t border-iqBorder">
                    <span className="text-iqText/40 font-bold uppercase tracking-widest text-[10px]">Have a Coupon?</span>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="Enter coupon code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        disabled={appliedCoupon !== null || isValidatingCoupon}
                        className="flex-1 px-4 py-2.5 text-sm font-semibold border border-iqBorder rounded-xl focus:outline-none focus:ring-2 focus:ring-black disabled:bg-iqBg/50 w-full"
                      />
                      {appliedCoupon ? (
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          className="w-full sm:w-auto px-4 py-2.5 text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors duration-200 text-center"
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={isValidatingCoupon || !couponCode.trim()}
                          className="w-full sm:w-auto px-6 py-2.5 text-sm font-bold text-white bg-black hover:opacity-90 rounded-xl transition duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center min-w-[80px]"
                        >
                          {isValidatingCoupon ? (
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          ) : (
                            'Apply'
                          )}
                        </button>
                      )}
                    </div>
                    {couponError && (
                      <p className="text-xs text-red-600 font-semibold animate-pulse">❌ {couponError}</p>
                    )}
                    {couponSuccess && (
                      <p className="text-xs text-green-600 font-semibold">🎉 {couponSuccess}</p>
                    )}
                  </div>
                )}

                {/* Price Breakdown */}
                {!isAlreadyFullyPaid ? (
                  <div className="space-y-3 pt-4 border-t border-iqBorder">
                    <div className="space-y-2 w-full text-sm text-iqText/70">
                      <div className="flex justify-between items-center">
                        <span>Template Design</span>
                        <span className="font-semibold text-iqText">
                          {isTemplatePaid ? (
                            <span className="text-emerald-700 font-bold">₹{TEMPLATE_PRICE} (Already Paid ✓)</span>
                          ) : (
                            `₹${TEMPLATE_PRICE}`
                          )}
                        </span>
                      </div>
                      {Boolean(draftData.hasRsvp) && (
                        <div className="flex justify-between items-center text-emerald-700 font-medium">
                          <span>RSVP &amp; Guest Management {isRsvpUpgrade ? 'Upgrade' : 'Add-on'}</span>
                          <span className="font-bold">+₹500</span>
                        </div>
                      )}
                      {appliedCoupon && (
                        <div className="flex justify-between items-center text-green-600 font-medium">
                          <span>Discount ({appliedCoupon.discountPercentage}%)</span>
                          <span>-₹{discount.toFixed(2)}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-end pt-3 border-t border-dashed border-iqBorder">
                      <span className="font-bold">{isRsvpUpgrade ? 'Total Due to Upgrade' : 'Total Amount'}</span>
                      <span className="text-2xl md:text-3xl font-bold text-iqText">₹{finalPrice.toFixed(2)}</span>
                    </div>
                    <p className="text-[10px] text-iqText/40 text-center uppercase tracking-widest font-bold">Inclusive of all taxes</p>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-green-50 p-5 border border-green-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-green-700 uppercase tracking-widest block">Premium Status</span>
                      <span className="text-sm font-bold text-green-700">All features unlocked • Free unlimited edits</span>
                    </div>
                    <span className="bg-green-600 text-white px-3 py-1 rounded-full text-[10px] font-bold">PAID</span>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Info Box */}
            <motion.div
              variants={fadeUp}
              className={`rounded-2xl p-4 space-y-1.5 ${isAlreadyFullyPaid ? 'bg-blue-50/80 border border-blue-100' : isRsvpUpgrade ? 'bg-amber-50/70 border border-amber-200/70' : 'bg-iqBg/50 border border-iqBorder'}`}
            >
              <h3 className={`font-bold text-xs uppercase tracking-wider ${isAlreadyFullyPaid ? 'text-blue-900' : isRsvpUpgrade ? 'text-amber-900' : 'text-iqText'}`}>
                {isAlreadyFullyPaid
                  ? 'Free Updates Enabled'
                  : isRsvpUpgrade
                    ? 'RSVP Activation'
                    : 'What happens next?'}
              </h3>
              <p className={`text-xs leading-relaxed ${isAlreadyFullyPaid ? 'text-blue-800/80' : isRsvpUpgrade ? 'text-amber-900/80' : 'text-iqText/60'}`}>
                {isAlreadyFullyPaid
                  ? 'Your live link will be updated instantly with your latest wedding details.'
                  : isRsvpUpgrade
                    ? 'Once payment is confirmed, the interactive RSVP section will be activated on your live link.'
                    : 'After payment, your wedding invitation link will be activated for sharing.'}
              </p>
            </motion.div>
          </div>

          {/* Payment Actions */}
          <motion.div
            variants={fadeUp}
            className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-iqBorder"
          >
            <button
              onClick={() => navigate(-1)}
              className="flex-1 rounded-full border border-iqBorder bg-white py-3 text-sm font-semibold text-iqText transition hover:bg-iqText/5"
            >
              Back to Edit
            </button>
            <button
              onClick={handlePaymentClick}
              disabled={isProcessing}
              className={`flex-[2] rounded-full bg-black py-3 text-sm font-semibold text-white shadow-md transition hover:bg-neutral-800 flex items-center justify-center gap-2 ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isProcessing ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Processing...
                </>
              ) : (
                <>
                  {isAlreadyFullyPaid ? (
                    'Update Invitation'
                  ) : isRsvpUpgrade ? (
                    `Pay ₹${finalPrice.toFixed(0)} • Activate RSVP`
                  ) : (
                    `Pay ₹${finalPrice.toFixed(0)} • Complete Order`
                  )}
                </>
              )}
            </button>
          </motion.div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-iqBorder bg-white/80 backdrop-blur-md mt-auto">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <img src={logo} alt="Inviteque" className="h-6 w-auto" loading="lazy" />
            <span className="font-parisienne text-xl font-normal text-iqText leading-none">Inviteque</span>
          </div>
          <span className="text-xs font-medium text-iqText/40">© {new Date().getFullYear()} Inviteque</span>
        </div>
      </footer>
    </div>
  )
}

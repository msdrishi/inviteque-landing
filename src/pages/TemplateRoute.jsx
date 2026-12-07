import { useEffect, useState, lazy, Suspense } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import InvitequeLoader from '../components/InvitequeLoader.jsx'
import { API_URL } from '../config'

/**
 * Loads a template page (catalog preview, builder preview or a purchased invite).
 *
 * Speed rules:
 *  - The template's code chunk starts downloading immediately, in parallel with the invite API call.
 *  - Only the first screen (cover poster / hero) is preloaded, and only the variant for this device.
 *    Everything below the fold loads lazily as the guest scrolls.
 *  - There is no artificial minimum delay; the splash is capped at MAX_SPLASH_MS.
 */

const MAX_SPLASH_MS = 2500

// One loader per template module. Aliases share a loader so the chunk is fetched once.
const load = {
  royalWedding: () => import('./TemplateRoyalWedding.jsx'),
  auraOfElegance: () => import('./TemplateAuraOfElegance.jsx'),
  twilightSerenade: () => import('./TemplateTwilightSerenade.jsx'),
  blossomWhisper: () => import('./TemplateBlossomWhisper.jsx'),
  everlastingVows: () => import('./TemplateEverlastingVows.jsx'),
  sunflowerFields: () => import('./TemplateSunflowersFields.jsx'),
  modernHearth: () => import('./TemplateModernHearth.jsx'),
  midnightWaltz: () => import('./TemplateMidnightWaltz.jsx'),
  royalHeirloom: () => import('./TemplateRoyalHeirloom.jsx'),
  royalHeritage: () => import('./TemplateRoyalHeritage.jsx'),
  pinkBlossom: () => import('../templates/pink-blossom/index.jsx'),
  rajasthaniVows: () => import('../templates/rajasthani-vows/index.jsx'),
  southernSerenade: () => import('../templates/southern-serenade/index.jsx'),
  eternalCovenant: () => import('../templates/eternal-covenant/index.jsx'),
}

const COMPONENTS = Object.fromEntries(Object.entries(load).map(([key, loader]) => [key, lazy(loader)]))

// templateId (as used in URLs and in the database) -> module key. Old ids kept for old links.
const TEMPLATE_IDS = {
  'royal-wedding': 'royalWedding',
  'template-1': 'royalWedding',
  'aura-of-elegance': 'auraOfElegance',
  'template-2': 'twilightSerenade',
  'twilight-serenade': 'twilightSerenade',
  'template-3': 'sunflowerFields',
  'royal-palace': 'sunflowerFields',
  'sunflower-fields': 'sunflowerFields',
  'blossom-whisper': 'blossomWhisper',
  'template-4': 'everlastingVows',
  'everlasting-vows': 'everlastingVows',
  'everlastingvows': 'everlastingVows',
  'modernhearth': 'modernHearth',
  'modern-hearth': 'modernHearth',
  'house-warming-1': 'modernHearth',
  'midnight-waltz': 'midnightWaltz',
  'royal-heirloom': 'royalHeirloom',
  'royal-heritage': 'royalHeritage',
  'pink-blossom': 'pinkBlossom',
  'rajasthani-vows': 'rajasthaniVows',
  'southern-serenade': 'southernSerenade',
  'eternal-covenant': 'eternalCovenant',
}
const FALLBACK_KEY = 'twilightSerenade'

// First-screen images only (cover poster / hero). `{d}` is replaced with "mobile" or "desktop".
const FIRST_SCREEN = {
  southernSerenade: ['/assets/templates/southern-serenade/envelope-poster.webp', '/assets/templates/southern-serenade/hero-mobile.webp'],
  royalHeirloom: ['/assets/templates/royal-heirloom/cover-first-frame.webp', '/assets/templates/royal-heirloom/hero-bg-mobile.webp'],
  royalHeritage: ['/assets/templates/royal-heritage/entrance-video-frame.webp', '/assets/templates/royal-heritage/hero-mobile.webp'],
  pinkBlossom: ['/assets/templates/pinkblossom/PinkBlossom-envelope-poster.webp', '/assets/templates/pinkblossom/PinkBlossom-hero-mobile.webp'],
  midnightWaltz: ['/assets/templates/midnight-waltz/hero-{d}.webp'],
  rajasthaniVows: ['/assets/templates/rajestani-vows/cover-first-frame.webp', '/assets/templates/rajestani-vows/hero-mobile.webp'],
  modernHearth: ['/assets/templates/modern-hearth/hero-{d}.webp'],
  twilightSerenade: ['/assets/templates/twilight-serenade/hero-{d}.webp'],
  auraOfElegance: ['/assets/templates/aura-of-elegance/hero-bg.webp', '/assets/templates/aura-of-elegance/hero-arch.webp'],
  sunflowerFields: ['/assets/templates/sunflower-fields/hero-first-frame-{d}.webp'],
  eternalCovenant: ['/assets/templates/eternal-covenant/hero-mobile.webp'],
}

const preloadImages = (urls) =>
  Promise.all(
    urls.map(
      (url) =>
        new Promise((resolve) => {
          const img = new Image()
          img.onload = resolve
          img.onerror = resolve
          img.src = url
        })
    )
  )

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export default function TemplateRoute() {
  const { templateId, code, groupSlug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const search = new URLSearchParams(location.search)
  const isAnyPreview = search.get('preview') === 'true' || search.get('customPreview') === 'true'

  const moduleKey = TEMPLATE_IDS[(templateId || '').toLowerCase().trim()] || FALLBACK_KEY
  const TemplateComponent = COMPONENTS[moduleKey]

  const [inviteData, setInviteData] = useState(null)
  const [loading, setLoading] = useState(!isAnyPreview)
  const [showSplash, setShowSplash] = useState(!isAnyPreview)

  useEffect(() => {
    let active = true
    // Start downloading the template code right away (no-op if already cached).
    const chunk = load[moduleKey]().catch(() => {})

    async function loadAll() {
      if (isAnyPreview) {
        setLoading(false)
        setShowSplash(false)
        return
      }

      let redirecting = false
      try {
        if (code) {
          const res = await fetch(`${API_URL}/api/invites/${encodeURIComponent(code)}`)
          if (!res.ok) {
            redirecting = true
            if (active) navigate('/', { replace: true })
            return
          }
          const fetchedData = await res.json()

          // The URL template must match the purchased template; otherwise redirect to the right one.
          if (fetchedData.templateId && fetchedData.templateId.toLowerCase() !== (templateId || '').toLowerCase()) {
            redirecting = true
            if (active) navigate(`/templates/${fetchedData.templateId.toLowerCase()}/${code}${groupSlug ? `/${groupSlug}` : ''}`, { replace: true })
            return
          }
          if (active) setInviteData(fetchedData)
        }

        const device = window.innerWidth >= 768 ? 'desktop' : 'mobile'
        const firstScreen = (FIRST_SCREEN[moduleKey] || []).map((u) => u.replace('{d}', device))
        await Promise.race([
          Promise.all([chunk, preloadImages(firstScreen), document.fonts?.ready]),
          wait(MAX_SPLASH_MS),
        ])
      } catch (err) {
        console.error('Failed to load invitation:', err)
      } finally {
        if (active && !redirecting) setLoading(false)
      }
    }

    loadAll()
    return () => {
      active = false
    }
  }, [code, templateId, groupSlug, moduleKey, isAnyPreview, navigate])

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => setShowSplash(false), 300)
      return () => clearTimeout(timer)
    }
  }, [loading])

  return (
    <div className="relative w-full min-h-screen">
      {!loading && (
        <Suspense fallback={<InvitequeLoader fullScreen={true} size="md" />}>
          <TemplateComponent savedData={inviteData} groupSlug={groupSlug} />
        </Suspense>
      )}

      {showSplash && loading && <InvitequeLoader fullScreen={true} size="md" />}
    </div>
  )
}

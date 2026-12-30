import { useState, lazy, Suspense } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import InviteGate from '../components/InviteGate.jsx'
import InvitequeLoader from '../components/InvitequeLoader.jsx'
import { firstScreenReady } from '../lib/inviteSplash.js'
import { API_URL } from '../config'

/**
 * Loads a template page (catalog preview, builder preview or a purchased invite).
 *
 * Speed rules:
 *  - The template's code chunk starts downloading immediately, in parallel with the invite API call.
 *  - Only the first screen (cover poster / hero) is preloaded, and only the variant for this device.
 *    Everything below the fold loads lazily as the guest scrolls.
 *  - The loading screen always shows, previews included; its timing lives in lib/inviteSplash.js.
 */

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

export default function TemplateRoute() {
  const { pathname } = useLocation()
  // A different invite starts again from the loading screen.
  return <TemplateLoader key={pathname} />
}

function TemplateLoader() {
  const { templateId, code, groupSlug } = useParams()
  const navigate = useNavigate()
  const search = new URLSearchParams(useLocation().search)
  const isAnyPreview = search.get('preview') === 'true' || search.get('customPreview') === 'true'

  const moduleKey = TEMPLATE_IDS[(templateId || '').toLowerCase().trim()] || FALLBACK_KEY
  const TemplateComponent = COMPONENTS[moduleKey]
  const [inviteData, setInviteData] = useState(null)

  const loadInvite = async (isActive) => {
    // Start downloading the template code right away (no-op if already cached).
    const chunk = load[moduleKey]().catch(() => {})

    // Previews show the draft or sample details, so there is no saved invite to fetch.
    if (code && !isAnyPreview) {
      const res = await fetch(`${API_URL}/api/invites/${encodeURIComponent(code)}`)
      if (!res.ok) {
        if (isActive()) navigate('/', { replace: true })
        return false
      }
      const fetchedData = await res.json()

      // The URL template must match the purchased template; otherwise redirect to the right one.
      if (fetchedData.templateId && fetchedData.templateId.toLowerCase() !== (templateId || '').toLowerCase()) {
        if (isActive()) navigate(`/templates/${fetchedData.templateId.toLowerCase()}/${code}${groupSlug ? `/${groupSlug}` : ''}`, { replace: true })
        return false
      }
      setInviteData(fetchedData)
    }

    await firstScreenReady(moduleKey, chunk)
  }

  return (
    <div className="relative w-full min-h-screen">
      <InviteGate load={loadInvite}>
        <Suspense fallback={<InvitequeLoader fullScreen={true} size="md" />}>
          <TemplateComponent savedData={inviteData} groupSlug={groupSlug} />
        </Suspense>
      </InviteGate>
    </div>
  )
}

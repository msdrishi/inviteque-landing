import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { DraftProvider } from './context/DraftContext.jsx'
import Landing from './pages/Landing.jsx'
import { API_URL } from './config'
import InvitequeLoader from './components/InvitequeLoader.jsx'
import PendingPaymentBanner from './payments/PendingPaymentBanner.jsx'
import InviteGate from './components/InviteGate.jsx'
import { firstScreenReady } from './lib/inviteSplash.js'
import { V2_MANIFEST } from './v2/manifest.js'
import { BuilderRoute, CheckoutRoute, InviteRoute } from './v2/pages/VersionedRoutes.jsx'

// Lazy load major pages
const Payment = lazy(() => import('./pages/Payment.jsx'))
const PaymentConfirmation = lazy(() => import('./pages/PaymentConfirmation.jsx'))
const PaymentStatus = lazy(() => import('./payments/PaymentStatus.jsx'))
const Login = lazy(() => import('./pages/Login.jsx'))
const Signup = lazy(() => import('./pages/Signup.jsx'))
const LoginSuccess = lazy(() => import('./pages/LoginSuccess.jsx'))
const Account = lazy(() => import('./pages/Account.jsx'))
const InviteDetails = lazy(() => import('./pages/InviteDetails.jsx'))
const AdminLogin = lazy(() => import('./pages/AdminLogin.jsx'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard.jsx'))
const CustomerRsvpDashboard = lazy(() => import('./pages/CustomerRsvpDashboard.jsx'))
const CustomRsvpDashboard = lazy(() => import('./pages/CustomRsvpDashboard.jsx'))
const PinRsvpDashboard = lazy(() => import('./pages/PinRsvpDashboard.jsx'))

// A customer page that opens behind the shared loading screen. `templateKey` picks the images to load first.
function invitePage(templateKey, importPage) {
  const Page = lazy(importPage)
  const load = () => firstScreenReady(templateKey, importPage())
  return function InvitePage() {
    const { pathname } = useLocation()
    return (
      <InviteGate key={pathname} load={load}>
        <Page />
      </InviteGate>
    )
  }
}

// Custom client templates (Lazy loaded). The ones using plain lazy() have their own timed loading screen inside.
const CustomMidnightWaltzPavitraSri = lazy(() => import('./pages/custom/CustomMidnightWaltzPavitraSri.jsx'))
const CustomEverlastingVowsShradha = lazy(() => import('./pages/custom/CustomEverlastingVowsShradha.jsx'))
const CustomMidnightWaltzSharanRajAndShanteriyga = lazy(() => import('./pages/custom-orders/midnight-waltz/SharanRajAndShanteriyga/index.jsx'))
const CustomMidnightWaltzRanjithAndMylisha = lazy(() => import('./pages/custom-orders/midnight-waltz/RanjithAndMylisha/index.jsx'))
const CustomRoyalHeirloomHemangAndJasmine = lazy(() => import('./pages/custom-orders/royal-heirloom/HemangAndJasmine/index.jsx'))
const CustomRoyalHeirloomRohitAndManpreet = lazy(() => import('./pages/custom-orders/royal-heirloom/RohitAndManpreet/index.jsx'))
const CustomRoyalHeirloomSaaranshAndStuti = invitePage('royalHeirloom', () => import('./pages/custom-orders/royal-heirloom/SaaranshAndStuti/index.jsx'))
const CustomRoyalHeritageNaveenAndPreena = invitePage('royalHeritage', () => import('./pages/custom-orders/royal-heritage/NaveenAndPreena/index.jsx'))
const CustomPinkBlossomAlinaAndTanmay = invitePage('pinkBlossom', () => import('./pages/custom-orders/pink-blossom/AlinaAndTanmay/index.jsx'))
const CustomPinkBlossomKajalAndAditya = invitePage('pinkBlossom', () => import('./pages/custom-orders/pink-blossom/KajalAndAditya/index.jsx'))
const CustomRajasthaniVowsRishikaAndJaskaran = invitePage('rajasthaniVows', () => import('./pages/custom-orders/rajasthani-vows/RishikaAndJaskaran/index.jsx'))
const CustomSouthernSerenadeRajeshAndSahithya = invitePage('southernSerenade', () => import('./pages/custom-orders/southern-serenade/RajeshAndSahithya/index.jsx'))

// V2 template engine (live editor). Separate from the classic templates above.
const V2InvitePage = lazy(() => import('./v2/pages/V2InvitePage.jsx'))
// Templates that also have a classic version are not listed here: VersionedRoutes.jsx picks per invite.
const V2_ONLY_IDS = Object.keys(V2_MANIFEST).filter((id) => V2_MANIFEST[id].v2Only)

const PageLoader = () => <InvitequeLoader fullScreen={true} size="md" />

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    })
  }, [pathname])
  return null
}

// Hands over from the loader in index.html once the first page (or its own loader) is on screen.
function BootSplashRemover() {
  useEffect(() => {
    document.getElementById('iq-boot-splash')?.remove()
  }, [])
  return null
}

function AnalyticsTracker() {
  const location = useLocation()
  useEffect(() => {
    const trackVisit = async () => {
      try {
        let templateId = null
        let inviteCode = null

        // Parse /template/:templateId or /templates/:templateId or custom routes
        const pathParts = location.pathname.split('/').filter(Boolean)
        if (pathParts[0] === 'templates' || pathParts[0] === 'template') {
          if (pathParts[1]) {
            templateId = pathParts[1]
          }
          if (pathParts[2]) {
            // Slug or code (e.g. 'Pavitra-Sri', 'Shradha', 'DEMO123')
            inviteCode = pathParts[2].toUpperCase()
            if (pathParts[3] && !['edit', 'rsvp', 'RSVP'].includes(pathParts[3])) {
              // Variant attached e.g. 'Pavitra-Sri-1'
              inviteCode = `${pathParts[2]}-${pathParts[3]}`.toUpperCase()
            }
          }
        } else if (pathParts[0] === 'builder' && pathParts[1]) {
          templateId = pathParts[1]
        }

        // Increment persistent local counter for invite views by code and pathname
        if (inviteCode) {
          try {
            const currentViews = parseInt(localStorage.getItem(`iq_views_${inviteCode}`) || '0', 10)
            localStorage.setItem(`iq_views_${inviteCode}`, String(currentViews + 1))
          } catch (e) {
            // Ignore localStorage errors
          }
        }
        try {
          const currentPathViews = parseInt(localStorage.getItem(`iq_views_path_${location.pathname}`) || '0', 10)
          localStorage.setItem(`iq_views_path_${location.pathname}`, String(currentPathViews + 1))
        } catch (e) { }

        await fetch(`${API_URL}/api/public/analytics/visit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            path: location.pathname,
            templateId,
            inviteCode
          })
        })
      } catch (err) {
        console.error('Analytics tracking failed:', err)
      }
    }
    trackVisit()
  }, [location])
  return null
}

export default function App() {
  return (
    <AuthProvider>
      <DraftProvider>
        <ScrollToTop />
        <AnalyticsTracker />
        <BootSplashRemover />
        <PendingPaymentBanner />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/login-success" element={<LoginSuccess />} />
            <Route path="/account" element={<Account />} />
            <Route path="/account/:code" element={<InviteDetails />} />
            <Route path="/account/:code/rsvp" element={<CustomerRsvpDashboard />} />
            <Route path="/builder/:templateId" element={<BuilderRoute />} />
            <Route path="/builder/:templateId/checkout" element={<CheckoutRoute />} />

            {/* V2 templates: static paths win over the dynamic classic routes */}
            {V2_ONLY_IDS.flatMap((id) =>
              ['template', 'templates'].flatMap((prefix) => [
                <Route key={`${id}-${prefix}-d`} path={`/${prefix}/${id}`} element={<V2InvitePage templateId={id} />} />,
                <Route key={`${id}-${prefix}-l`} path={`/${prefix}/${id}/:code`} element={<V2InvitePage templateId={id} />} />,
                <Route key={`${id}-${prefix}-r`} path={`/${prefix}/${id}/:code/rsvp`} element={<CustomerRsvpDashboard />} />,
                <Route key={`${id}-${prefix}-g`} path={`/${prefix}/${id}/:code/:groupSlug`} element={<V2InvitePage templateId={id} />} />,
              ]),
            )}

            {/* Custom Client Template Routes (Pavitra & Sri) */}
            <Route path="/template/midnight-waltz/Pavitra-Sri" element={<CustomMidnightWaltzPavitraSri />} />
            <Route path="/template/midnight-waltz/Pavitra-Sri/:variant" element={<CustomMidnightWaltzPavitraSri />} />
            <Route path="/templates/midnight-waltz/Pavitra-Sri" element={<CustomMidnightWaltzPavitraSri />} />
            <Route path="/templates/midnight-waltz/Pavitra-Sri/:variant" element={<CustomMidnightWaltzPavitraSri />} />
            <Route path="/template/midnight-waltz/pavitra-sri" element={<CustomMidnightWaltzPavitraSri />} />
            <Route path="/template/midnight-waltz/pavitra-sri/:variant" element={<CustomMidnightWaltzPavitraSri />} />
            <Route path="/templates/midnight-waltz/pavitra-sri" element={<CustomMidnightWaltzPavitraSri />} />
            <Route path="/templates/midnight-waltz/pavitra-sri/:variant" element={<CustomMidnightWaltzPavitraSri />} />

            {/* Custom Client Template Routes (Sharan Raj & Shanteriyga) */}
            <Route path="/template/midnight-waltz/SharanRajAndShanteriyga" element={<CustomMidnightWaltzSharanRajAndShanteriyga />} />
            <Route path="/templates/midnight-waltz/SharanRajAndShanteriyga" element={<CustomMidnightWaltzSharanRajAndShanteriyga />} />
            <Route path="/template/midnight-waltz/sharanrajandshanteriyga" element={<CustomMidnightWaltzSharanRajAndShanteriyga />} />
            <Route path="/templates/midnight-waltz/sharanrajandshanteriyga" element={<CustomMidnightWaltzSharanRajAndShanteriyga />} />

            {/* Custom Client Template Routes (Ranjith & Mylisha - Midnight Waltz) */}
            <Route path="/template/midnight-waltz/RanjithAndMylisha" element={<CustomMidnightWaltzRanjithAndMylisha />} />
            <Route path="/templates/midnight-waltz/RanjithAndMylisha" element={<CustomMidnightWaltzRanjithAndMylisha />} />
            <Route path="/template/midnight-waltz/ranjithandmylisha" element={<CustomMidnightWaltzRanjithAndMylisha />} />
            <Route path="/templates/midnight-waltz/ranjithandmylisha" element={<CustomMidnightWaltzRanjithAndMylisha />} />

            {/* Custom Client Template Routes (Shradha - Everlasting Vows Roka & Engagement) */}
            <Route path="/template/everlastingvows/Shradha" element={<CustomEverlastingVowsShradha />} />
            <Route path="/template/everlastingvows/Shradha/:variant" element={<CustomEverlastingVowsShradha />} />
            <Route path="/templates/everlastingvows/Shradha" element={<CustomEverlastingVowsShradha />} />
            <Route path="/templates/everlastingvows/Shradha/:variant" element={<CustomEverlastingVowsShradha />} />
            <Route path="/template/everlastingvows/shradha" element={<CustomEverlastingVowsShradha />} />
            <Route path="/template/everlastingvows/shradha/:variant" element={<CustomEverlastingVowsShradha />} />
            <Route path="/templates/everlastingvows/shradha" element={<CustomEverlastingVowsShradha />} />
            <Route path="/templates/everlastingvows/shradha/:variant" element={<CustomEverlastingVowsShradha />} />

            {/* Customer RSVP Dashboard Routes (Uppercase & Lowercase) */}
            <Route path="/templates/:templateId/:code/RSVP" element={<CustomerRsvpDashboard />} />
            <Route path="/templates/:templateId/:code/rsvp" element={<CustomerRsvpDashboard />} />
            <Route path="/template/:templateId/:code/RSVP" element={<CustomerRsvpDashboard />} />
            <Route path="/template/:templateId/:code/rsvp" element={<CustomerRsvpDashboard />} />

            {/* Custom Client Template Routes (Rohit & Manpreet - Royal Heirloom) */}
            <Route path="/template/royal-heirloom/rohit-and-manpreet" element={<CustomRoyalHeirloomRohitAndManpreet />} />
            <Route path="/template/royal-heirloom/RohitAndManpreet" element={<CustomRoyalHeirloomRohitAndManpreet />} />
            <Route path="/template/royal-heirloom/rohit-and-manpreet/RSVP" element={<CustomRsvpDashboard weddingCode="ROHITMAN" coupleName="Rohit & Manpreet" />} />

            {/* Custom Client Template Routes (Rishika & Jaskaran - Rajasthani Vows) */}
            <Route path="/template/rajasthani-vows/rishika-and-jaskaran" element={<CustomRajasthaniVowsRishikaAndJaskaran />} />
            <Route path="/template/rajasthani-vows/rishika-and-jaskaran/:variant" element={<CustomRajasthaniVowsRishikaAndJaskaran />} />
            <Route path="/template/rajasthani-vows/RishikaAndJaskaran" element={<CustomRajasthaniVowsRishikaAndJaskaran />} />
            <Route path="/template/rajasthani-vows/RishikaAndJaskaran/:variant" element={<CustomRajasthaniVowsRishikaAndJaskaran />} />
            <Route path="/templates/rajasthani-vows/rishika-and-jaskaran" element={<CustomRajasthaniVowsRishikaAndJaskaran />} />
            <Route path="/templates/rajasthani-vows/rishika-and-jaskaran/:variant" element={<CustomRajasthaniVowsRishikaAndJaskaran />} />

            {/* Custom Client Template Routes (Hemang & Jasmine - Royal Heirloom) */}
            <Route path="/template/royal-heirloom/hemang-and-jasmine" element={<CustomRoyalHeirloomHemangAndJasmine />} />
            <Route path="/template/royal-heirloom/hemang-and-jasmine/:variant" element={<CustomRoyalHeirloomHemangAndJasmine />} />
            <Route path="/templates/royal-heirloom/hemang-and-jasmine" element={<CustomRoyalHeirloomHemangAndJasmine />} />
            <Route path="/templates/royal-heirloom/hemang-and-jasmine/:variant" element={<CustomRoyalHeirloomHemangAndJasmine />} />

            {/* Custom Client Template Routes (Saaransh & Stuti - Royal Heirloom) */}
            <Route path="/template/royal-heirloom/saaransh-and-stuti" element={<CustomRoyalHeirloomSaaranshAndStuti />} />
            <Route path="/template/royal-heirloom/saaransh-and-stuti/:variant" element={<CustomRoyalHeirloomSaaranshAndStuti />} />
            <Route path="/templates/royal-heirloom/saaransh-and-stuti" element={<CustomRoyalHeirloomSaaranshAndStuti />} />
            <Route path="/templates/royal-heirloom/saaransh-and-stuti/:variant" element={<CustomRoyalHeirloomSaaranshAndStuti />} />

            {/* Custom Client Template Routes (Naveen & Preena - Royal Heritage) */}
            <Route path="/template/royal-heritage/naveen-and-preena" element={<CustomRoyalHeritageNaveenAndPreena />} />
            <Route path="/templates/royal-heritage/naveen-and-preena" element={<CustomRoyalHeritageNaveenAndPreena />} />

            {/* Custom Client Template Routes (Alina & Tanmay - Pink Blossom) */}
            <Route path="/template/pink-blossom/alina-and-tanmay" element={<CustomPinkBlossomAlinaAndTanmay />} />
            <Route path="/templates/pink-blossom/alina-and-tanmay" element={<CustomPinkBlossomAlinaAndTanmay />} />

            {/* Dedicated short URL for Alina & Tanmay */}
            <Route path="/AlinaAndTanmay" element={<CustomPinkBlossomAlinaAndTanmay />} />
            <Route path="/alinaandtanmay" element={<CustomPinkBlossomAlinaAndTanmay />} />

            {/* Kajal & Aditya - Pink Blossom (paths match in any letter case) */}
            <Route path="/KajalAndAditya" element={<CustomPinkBlossomKajalAndAditya />} />
            <Route path="/KajalAndAditya/rsvp" element={<PinRsvpDashboard weddingCode="KAJALADI" coupleName="Kajal & Aditya" />} />

            {/* Custom Client Template Routes (Rajesh & Sahithya - Southern Serenade) */}
            <Route path="/template/southern-serenade/rajesh-and-sahithya" element={<CustomSouthernSerenadeRajeshAndSahithya />} />
            <Route path="/template/southern-serenade/rajesh-and-sahithya/:variant" element={<CustomSouthernSerenadeRajeshAndSahithya />} />
            <Route path="/template/southern-serenade/RajeshAndSahithya" element={<CustomSouthernSerenadeRajeshAndSahithya />} />
            <Route path="/template/southern-serenade/RajeshAndSahithya/:variant" element={<CustomSouthernSerenadeRajeshAndSahithya />} />
            <Route path="/templates/southern-serenade/rajesh-and-sahithya" element={<CustomSouthernSerenadeRajeshAndSahithya />} />
            <Route path="/templates/southern-serenade/rajesh-and-sahithya/:variant" element={<CustomSouthernSerenadeRajeshAndSahithya />} />
            <Route path="/templates/southern-serenade/RajeshAndSahithya" element={<CustomSouthernSerenadeRajeshAndSahithya />} />
            <Route path="/templates/southern-serenade/RajeshAndSahithya/:variant" element={<CustomSouthernSerenadeRajeshAndSahithya />} />
            <Route path="/RajeshAndSahithya" element={<CustomSouthernSerenadeRajeshAndSahithya />} />
            <Route path="/RajeshAndSahithya/:variant" element={<CustomSouthernSerenadeRajeshAndSahithya />} />
            <Route path="/rajeshandsahithya" element={<CustomSouthernSerenadeRajeshAndSahithya />} />
            <Route path="/rajeshandsahithya/:variant" element={<CustomSouthernSerenadeRajeshAndSahithya />} />


            {/* Standard & Multi-Link Templates */}
            <Route path="/templates/:templateId" element={<InviteRoute />} />
            <Route path="/templates/:templateId/:code" element={<InviteRoute />} />
            <Route path="/templates/:templateId/:code/:groupSlug" element={<InviteRoute />} />
            <Route path="/template/:templateId" element={<InviteRoute />} />
            <Route path="/template/:templateId/:code" element={<InviteRoute />} />
            <Route path="/template/:templateId/:code/:groupSlug" element={<InviteRoute />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/payment-status/:code" element={<PaymentStatus />} />
            <Route path="/payment-confirmation" element={<PaymentConfirmation />} />

            {/* Admin console routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </DraftProvider>
    </AuthProvider>
  )
}


// Timing and first-screen assets for the loading screen shown before every invite.

export const MIN_SPLASH_MS = 1200 // always visible for at least this long
const MAX_ASSET_WAIT_MS = 4000 // never hold guests on a slow connection longer than this for images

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
  'chapel-of-grace': ['/backgrounds/chapel-of-grace/tap-to-open.webp'],
}

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const preloadImage = (url) =>
  new Promise((resolve) => {
    const img = new Image()
    img.onload = resolve
    img.onerror = resolve
    img.src = url
  })

/** Resolves when the page code, first images and fonts are ready, or when the time cap is reached. */
export function firstScreenReady(templateKey, chunk) {
  const device = window.innerWidth >= 768 ? 'desktop' : 'mobile'
  const images = (FIRST_SCREEN[templateKey] || []).map((url) => preloadImage(url.replace('{d}', device)))
  return Promise.race([Promise.all([chunk, ...images, document.fonts?.ready]), wait(MAX_ASSET_WAIT_MS)])
}

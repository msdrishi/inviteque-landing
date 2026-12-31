// Templates that have a V2 (live editor) pack. Kept free of imports so classic pages can check it
// without downloading any V2 code.
//   v2Only: true   -> there is no classic version to fall back to
//   v2Only: false  -> also exists as a classic template; feature flags decide what new customers get
export const V2_MANIFEST = {
  'southern-serenade': { name: 'Southern Serenade', v2Only: false },
  'rajasthani-vows': { name: 'Rajasthani Vows', v2Only: false },
  'royal-heritage': { name: 'Royal Heritage', v2Only: false },
  'pink-blossom': { name: 'Pink Blossom', v2Only: false },
  'aura-of-elegance': { name: 'Aura of Elegance', v2Only: false },
  'twilight-serenade': { name: 'Twilight Serenade', v2Only: false },
  everlastingvows: { name: 'Everlasting Vows', v2Only: false },
  'sunflower-fields': { name: 'Sunflower Fields', v2Only: false },
  'midnight-waltz': { name: 'Midnight Waltz', v2Only: false },
  'royal-heirloom': { name: 'Royal Heirloom', v2Only: false },
  modernhearth: { name: 'Modern Hearth', v2Only: false },
  'eternal-bloom': { name: 'Eternal Bloom', v2Only: true },
  'chapel-of-grace': { name: 'Chapel of Grace', v2Only: true },
}

export const normalizeTemplateId = (id) => String(id || '').trim().toLowerCase()

export const v2Entry = (id) => V2_MANIFEST[normalizeTemplateId(id)] || null

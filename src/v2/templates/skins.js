// A skin is a template's own section designs (`sections`) plus small pieces it lends to the
// shared sections (`kit`). Each one is downloaded only when a design that uses it is opened.
import { useEffect, useState } from 'react'

const LOADERS = {
  'chapel-of-grace': () => import('./chapel-of-grace/sections.jsx'),
  'southern-serenade': () => import('./southern-serenade/sections.jsx'),
  'rajasthani-vows': () => import('./rajasthani-vows/sections.jsx'),
  'royal-heritage': () => import('./royal-heritage/sections.jsx'),
  'pink-blossom': () => import('./pink-blossom/sections.jsx'),
  'aura-of-elegance': () => import('./aura-of-elegance/sections.jsx'),
  'twilight-serenade': () => import('./twilight-serenade/sections.jsx'),
  'midnight-waltz': () => import('./midnight-waltz/sections.jsx'),
  'royal-heirloom': () => import('./royal-heirloom/sections.jsx'),
  modernhearth: () => import('./modernhearth/sections.jsx'),
  'sunflower-fields': () => import('./sunflower-fields/sections.jsx'),
  everlastingvows: () => import('./everlastingvows/sections.jsx'),
}

const EMPTY = { sections: {}, kit: null }
const loaded = {}

export function loadSkin({ skin } = {}) {
  if (!LOADERS[skin]) return Promise.resolve(EMPTY)
  return LOADERS[skin]().then((m) => (loaded[skin] = { sections: m.SECTIONS, kit: m.KIT }))
}

/** The skin of a pack, or null while it is still downloading. */
export function useSkin(pack) {
  const ready = LOADERS[pack.skin] ? loaded[pack.skin] : EMPTY
  const [, setState] = useState(0)
  useEffect(() => {
    if (ready) return
    let active = true
    loadSkin(pack)
      .then(() => active && setState((n) => n + 1))
      .catch((err) => active && setState(() => { throw err })) // shown by the app's error page
    return () => {
      active = false
    }
  }, [ready, pack])
  return ready || null
}

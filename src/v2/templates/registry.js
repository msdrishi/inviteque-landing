// All V2 template packs. A new V2 template = a new pack file + one line here
// (+ a catalog entry in src/templates/templates.js and its routes in App.jsx).
import { SOUTHERN_SERENADE } from './southern-serenade/pack.js'
import { RAJASTHANI_VOWS } from './rajasthani-vows/pack.js'
import { ROYAL_HERITAGE } from './royal-heritage/pack.js'
import { PINK_BLOSSOM } from './pink-blossom/pack.js'
import { AURA_OF_ELEGANCE } from './aura-of-elegance/pack.js'
import { TWILIGHT_SERENADE } from './twilight-serenade/pack.js'
import { EVERLASTING_VOWS } from './everlastingvows/pack.js'
import { SUNFLOWER_FIELDS } from './sunflower-fields/pack.js'
import { MIDNIGHT_WALTZ } from './midnight-waltz/pack.js'
import { ROYAL_HEIRLOOM } from './royal-heirloom/pack.js'
import { MODERN_HEARTH } from './modernhearth/pack.js'
import { ETERNAL_BLOOM } from './eternal-bloom/pack.js'
import { CHAPEL_OF_GRACE } from './chapel-of-grace/pack.js'

export const V2_TEMPLATES = {
  [ETERNAL_BLOOM.id]: ETERNAL_BLOOM,
  [CHAPEL_OF_GRACE.id]: CHAPEL_OF_GRACE,
  [SOUTHERN_SERENADE.id]: SOUTHERN_SERENADE,
  [RAJASTHANI_VOWS.id]: RAJASTHANI_VOWS,
  [ROYAL_HERITAGE.id]: ROYAL_HERITAGE,
  [PINK_BLOSSOM.id]: PINK_BLOSSOM,
  [AURA_OF_ELEGANCE.id]: AURA_OF_ELEGANCE,
  [TWILIGHT_SERENADE.id]: TWILIGHT_SERENADE,
  [EVERLASTING_VOWS.id]: EVERLASTING_VOWS,
  [SUNFLOWER_FIELDS.id]: SUNFLOWER_FIELDS,
  [MIDNIGHT_WALTZ.id]: MIDNIGHT_WALTZ,
  [ROYAL_HEIRLOOM.id]: ROYAL_HEIRLOOM,
  [MODERN_HEARTH.id]: MODERN_HEARTH,
}

export const getPack = (id) => V2_TEMPLATES[id] || null

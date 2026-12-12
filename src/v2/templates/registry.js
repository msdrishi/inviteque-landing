// All V2 template packs. A new V2 template = a new pack file + one line here
// (+ a catalog entry in src/templates/templates.js and its routes in App.jsx).
import { ETERNAL_BLOOM } from './eternal-bloom/pack.js'
import { CHAPEL_OF_GRACE } from './chapel-of-grace/pack.js'

export const V2_TEMPLATES = {
  [ETERNAL_BLOOM.id]: ETERNAL_BLOOM,
  [CHAPEL_OF_GRACE.id]: CHAPEL_OF_GRACE,
}

export const getPack = (id) => V2_TEMPLATES[id] || null

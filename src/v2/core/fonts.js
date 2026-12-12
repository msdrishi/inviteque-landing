// Approved font pairings. Customers pick a pairing, never a raw font, so every
// invite stays on-design. Each pairing has three roles used by every section:
//   script  -> couple names and decorative titles
//   heading -> section headings, small caps labels
//   body    -> paragraphs and details
//
// All families below are already loaded by index.html. A pairing that needs a
// new Google font can add `href` and it will be loaded on demand.

export const FONT_PAIRS = {
  chapel: {
    label: 'Chapel Swash',
    sample: 'Elsie Swash + Dosis',
    script: "'Elsie Swash Caps', serif",
    heading: "'Elsie', serif",
    body: "'Dosis', sans-serif",
    scriptScale: 1,
    href: 'https://fonts.googleapis.com/css2?family=Dosis:wght@400;500;600;700&family=Elsie&family=Elsie+Swash+Caps&display=swap',
  },
  royal: {
    label: 'Royal Script',
    sample: 'Great Vibes + Cormorant',
    script: "'Great Vibes', cursive",
    heading: "'Cormorant Garamond', serif",
    body: "'Montserrat', sans-serif",
    scriptScale: 1,
  },
  classic: {
    label: 'Temple Classic',
    sample: 'Pinyon Script + Cinzel',
    script: "'Pinyon Script', cursive",
    heading: "'Cinzel', serif",
    body: "'Cormorant Garamond', serif",
    scriptScale: 0.92,
    bodyScale: 1.12,
  },
  modern: {
    label: 'Modern Romance',
    sample: 'Parisienne + Playfair',
    script: "'Parisienne', cursive",
    heading: "'Playfair Display', serif",
    body: "'Montserrat', sans-serif",
    scriptScale: 0.9,
  },
  editorial: {
    label: 'Editorial Luxe',
    sample: 'Alex Brush + Bodoni',
    script: "'Alex Brush', cursive",
    heading: "'Bodoni Moda', serif",
    body: "'Spectral', serif",
    scriptScale: 1.02,
    bodyScale: 1.05,
  },
}

export const FONT_ROLES = [
  { id: 'script', label: 'Script' },
  { id: 'heading', label: 'Heading' },
  { id: 'body', label: 'Body' },
]

export function resolveFonts(pairId) {
  return FONT_PAIRS[pairId] || FONT_PAIRS.royal
}

export function ensureFontLoaded(pairId) {
  const pair = FONT_PAIRS[pairId]
  if (!pair?.href || typeof document === 'undefined') return
  const id = `v2-font-${pairId}`
  if (document.getElementById(id)) return
  const link = document.createElement('link')
  link.id = id
  link.rel = 'stylesheet'
  link.href = pair.href
  document.head.appendChild(link)
}

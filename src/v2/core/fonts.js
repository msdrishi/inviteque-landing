// Approved font pairings. Customers pick a pairing, never a raw font, so every
// invite stays on-design. Each pairing has three roles used by every section:
//   script  -> couple names and decorative titles
//   heading -> section headings, small caps labels
//   body    -> paragraphs and details
//
// All families below are already loaded by index.html. A pairing that needs a
// new Google font can add `href` and it will be loaded on demand.

export const FONT_PAIRS = {
  // The own fonts of the templates that also have a classic version.
  southern: {
    label: 'Southern Serenade',
    sample: 'Religath + Cinzel',
    script: "'Modernline', cursive",
    heading: "'Religath', serif",
    small: "'Cinzel', serif",
    body: "'Cormorant Garamond', serif",
  },
  rajasthani: {
    label: 'Rajasthani Vows',
    sample: 'Modernline + Cinzel',
    script: "'Modernline', cursive",
    heading: "'Cinzel', serif",
    body: "'Cinzel', serif",
  },
  heritage: {
    label: 'Royal Heritage',
    sample: 'Modernline + Cinzel',
    script: "'Modernline', cursive",
    heading: "'Cinzel', serif",
    body: "'Cormorant Garamond', serif",
    sans: "'Montserrat', sans-serif",
  },
  blossom: {
    label: 'Pink Blossom',
    sample: 'Modernline + Cinzel',
    script: "'Modernline', cursive",
    heading: "'Cinzel', serif",
    body: "'Cormorant Garamond', serif",
    sans: "'Montserrat', sans-serif",
  },
  aura: {
    label: 'Aura of Elegance',
    sample: 'Cintarini + Cinzel',
    script: "'Cintarini', 'Parisienne', cursive",
    accent: "'Parisienne', cursive",
    heading: "'Cinzel', serif",
    small: "'Cormorant Garamond', 'Cinzel', serif",
    body: "'Montserrat', sans-serif",
  },
  capitals: {
    label: 'Engraved Capitals',
    sample: 'Cinzel + Montserrat',
    script: "'Cinzel', serif",
    heading: "'Cinzel', serif",
    small: "ui-serif, Georgia, Cambria, 'Times New Roman', Times, serif",
    serif: "'Spectral', serif",
    body: "'Montserrat', sans-serif",
  },
  waltz: {
    label: 'Midnight Waltz',
    sample: 'Modernline + Religath',
    script: "'Modernline', cursive",
    heading: "'Religath', serif",
    small: "'Cinzel', serif",
    accent: "ui-serif, Georgia, Cambria, 'Times New Roman', Times, serif",
    sans: "'Montserrat', sans-serif",
    body: "'Cormorant Garamond', serif",
  },
  hearth: {
    label: 'Modern Hearth',
    sample: 'Priestacy + Montserrat',
    script: "'Priestacy', serif",
    accent: "'Great Vibes', cursive",
    hand: "'PrimorStylish', serif",
    small: "'Playfair Display', serif",
    serif: "'Spectral', serif",
    heading: "'Montserrat', sans-serif",
    body: "'Montserrat', sans-serif",
  },
  heirloom: {
    label: 'Royal Heirloom',
    sample: 'Cinzel Decorative + Modernline',
    script: "'Modernline', cursive",
    accent: "'Cinzel Decorative', 'Cinzel', serif",
    heading: "'Cinzel', serif",
    number: "'Bodoni Moda', 'Cinzel', serif",
    hand: "'Parisienne', cursive",
    type: "'Courier New', monospace",
    sans: "'Montserrat', sans-serif",
    body: "'Cormorant Garamond', serif",
  },
  sunflower: {
    label: 'Sunflower Fields',
    sample: 'Primor Stylish + Cinzel',
    script: "'PrimorStylish', serif",
    accent: "'Parisienne', cursive",
    amp: "'GreatVibes', cursive",
    heading: "'Cinzel', serif",
    small: "'Libre Baskerville', serif",
    sans: "ui-serif, Georgia, Cambria, 'Times New Roman', Times, serif",
    body: "'Montserrat', sans-serif",
  },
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

// Extra roles some designs use; a pairing without them falls back to the role on the right.
const ROLE_FALLBACK = { small: 'heading', accent: 'script', sans: 'body', amp: 'script', number: 'heading', hand: 'script', type: 'body', serif: 'heading' }

/** The font family of a role ("script", "small"...) in a pairing. */
export const fontFor = (fonts, role) => fonts[role] || fonts[ROLE_FALLBACK[role]] || fonts.body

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

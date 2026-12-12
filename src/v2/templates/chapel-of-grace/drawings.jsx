// Watercolour-style drawings for the programme, like the ones on the printed card.

const INK = '#4a5568'
const ROSE = '#d8687f'

const Heart = ({ x, y, s = 1 }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 5C-4 2-6 0-6-3c0-3 5-4 6-1 1-3 6-2 6 1 0 3-2 5-6 8z" fill={ROSE} stroke="none" />

const DRAWINGS = {
  guests: (
    <>
      <path d="M33 30c-7 3-13 22-15 50h30c-1-28-6-46-15-50z" fill="#fbeef0" />
      <path d="M33 31c-4 6-9 26-10 49M34 31c5 9 8 28 9 49" strokeWidth=".7" />
      <path d="M27 33c-6 8-11 26-13 44 3-12 8-30 19-43z" fill="#fff" strokeWidth=".7" />
      <circle cx="33" cy="21" r="7.5" fill="#f6d3bf" />
      <path d="M25 22c-1-11 15-13 16-2-4-5-11-4-16 2z" fill="#8a5a3c" />
      <path d="M59 32c-9 1-12 9-12 24l3 1v23h19V57l3-1c0-15-4-23-13-24z" fill="#5c6f8d" />
      <path d="M55 33l4 12 4-12z" fill="#fff" />
      <path d="M59 37l-2 3 2 6 2-6z" fill={ROSE} />
      <path d="M59.5 60v20" />
      <circle cx="59" cy="21" r="7.5" fill="#f0c4a8" />
      <path d="M51 20c0-11 16-11 16 0-4-4-11-5-16 0z" fill="#3f3a3a" />
      <path d="M42 56l1 6M45 55l2 5" stroke="#6f9463" />
      <circle cx="42" cy="48" r="4" fill="#e58397" />
      <circle cx="46" cy="51" r="3.5" fill="#f3b3bf" />
      <circle cx="41" cy="53" r="3" fill={ROSE} />
    </>
  ),
  church: (
    <>
      <path d="M22 80V46l23-17 23 17v34z" fill="#f7f3ee" />
      <path d="M18 48l27-20 27 20" fill="none" />
      <path d="M37 80V65a8 8 0 0116 0v15z" fill="#b87648" />
      <path d="M45 57v23" strokeWidth=".7" />
      <circle cx="45" cy="45" r="5.5" fill="#8fb2dd" />
      <circle cx="45" cy="45" r="2.2" fill="#f3b3bf" strokeWidth=".7" />
      <path d="M45 28V20" stroke="#b98a3d" strokeWidth="2.2" />
      <Heart x={45} y={14} />
      <path d="M27 58a3 3 0 016 0v9h-6zM57 58a3 3 0 016 0v9h-6z" fill="#a9c9ee" />
      <g strokeWidth=".6">
        <circle cx="17" cy="76" r="6" fill="#9dbb8d" />
        <circle cx="73" cy="76" r="6" fill="#9dbb8d" />
        <circle cx="22" cy="78" r="3.5" fill="#f3b3bf" />
        <circle cx="68" cy="78" r="3.5" fill="#f3b3bf" />
      </g>
    </>
  ),
  rings: (
    <>
      <g fill="none" strokeWidth="5">
        <circle cx="36" cy="54" r="17" stroke="#e08a9b" />
        <circle cx="55" cy="54" r="17" stroke="#eba9b5" />
        <path d="M46 40.500a17 17 0 015 8" stroke="#e08a9b" />
      </g>
      <Heart x={45} y={20} s={1.5} />
    </>
  ),
  toast: (
    <>
      {[
        ['rotate(16 30 50)', 30],
        ['rotate(-16 60 50)', 60],
      ].map(([turn, x]) => (
        <g key={x} transform={turn}>
          <path d={`M${x - 8} 28h16l-2 20c-1 7-11 7-12 0z`} fill="#fff" />
          <path d={`M${x - 7} 36h14l-1 12c-1 7-11 7-12 0z`} fill="#f3b3bf" stroke="none" />
          <path d={`M${x} 53v20M${x - 7} 74h14`} />
        </g>
      ))}
      <Heart x={45} y={15} />
      <Heart x={31} y={11} s={0.55} />
      <Heart x={59} y={11} s={0.55} />
    </>
  ),
  car: (
    <>
      <path d="M26 34c2-13 36-13 38 0l4 14H22z" fill="#8b98ad" />
      <path d="M31 35c2-8 26-8 28 0l2 9H29z" fill="#e8eff8" />
      <path d="M16 50c2-5 56-5 58 0l2 14H14z" fill="#75849c" />
      <rect x="31" y="48" width="28" height="13" rx="2" fill="#fff" />
      <Heart x={45} y={54} s={0.8} />
      <circle cx="22" cy="56" r="3.5" fill="#f3b3bf" />
      <circle cx="68" cy="56" r="3.5" fill="#f3b3bf" />
      <path d="M18 64h10v7H18zM62 64h10v7H62z" fill="#434b59" />
      <path d="M36 65c-2 6-6 8-8 12M43 65c0 6-2 9-3 13M49 65c0 6 3 9 4 13M55 65c2 6 6 7 9 11" fill="none" strokeWidth=".8" />
      <g fill="#c9d3e2">
        <rect x="25" y="76" width="6" height="7" rx="1" />
        <rect x="37" y="78" width="6" height="7" rx="1" />
        <rect x="50" y="78" width="6" height="7" rx="1" />
        <rect x="61" y="76" width="6" height="7" rx="1" />
      </g>
    </>
  ),
  cake: (
    <>
      <path d="M20 62h50v18H20z" fill="#fdf3ee" />
      <path d="M27 45h36v17H27z" fill="#fbe3e6" />
      <path d="M34 30h22v15H34z" fill="#fdf3ee" />
      <path d="M20 64c4 6 8 6 12 0 4 6 9 6 13 0 4 6 9 6 13 0 4 6 8 6 12 0M27 47c4 5 8 5 12 0 4 5 8 5 12 0 4 5 8 5 12 0" fill="none" stroke="#8fb2dd" strokeWidth="1.8" />
      <Heart x={45} y={20} s={1.3} />
      <path d="M14 81h62" strokeWidth="2" />
    </>
  ),
  music: (
    <>
      <path d="M37 66V28l30-7v37M37 37l30-7" fill="none" strokeWidth="3" />
      <ellipse cx="29" cy="67" rx="9" ry="7" fill="#8fb2dd" />
      <ellipse cx="59" cy="59" rx="9" ry="7" fill="#f3b3bf" />
      <Heart x={20} y={26} s={0.9} />
    </>
  ),
}

const MATCH = [
  [/arriv|guest|welcome|gather/i, 'guests'],
  [/cake|dessert/i, 'cake'],
  [/send|farewell|depart|exit/i, 'car'],
  [/ring|engage|betroth|vow/i, 'rings'],
  [/church|matrimon|mass\b|ceremon|wedding|prayer|service|nupt|bless/i, 'church'],
  [/danc|music|party|sangeet|choir|band/i, 'music'],
  [/lunch|dinner|toast|cocktail|reception|feast|drink|brunch/i, 'toast'],
]

/** Picks a drawing from the words in the event name, so new events get one too. */
export function EventDrawing({ name, size = 92 }) {
  const kind = MATCH.find(([re]) => re.test(name || ''))?.[1] || 'rings'
  return (
    <svg viewBox="8 4 74 82" width={size} height={size * 1.1} aria-hidden="true" style={{ display: 'block', margin: '0 auto' }}>
      <g stroke={INK} strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round">
        {DRAWINGS[kind]}
      </g>
    </svg>
  )
}

const SPRIG = (
  <>
    <path d="M62 22C46 30 34 8 20 14S8 30 16 30s8-9 2-9" pathLength="1" />
    <path d="M44 22c-4 8-12 10-20 9" pathLength="1" />
    <g fill="#7d9c74" stroke="none">
      <ellipse cx="38" cy="13" rx="5" ry="2.6" transform="rotate(30 38 13)" />
      <ellipse cx="28" cy="9" rx="5" ry="2.6" transform="rotate(-20 28 9)" />
      <ellipse cx="33" cy="30" rx="5" ry="2.6" transform="rotate(-25 33 30)" />
      <ellipse cx="47" cy="30" rx="4.5" ry="2.3" transform="rotate(35 47 30)" />
    </g>
    <g fill="#e58397" stroke="none">
      <circle cx="12" cy="11" r="1.6" />
      <circle cx="22" cy="35" r="1.6" />
      <circle cx="50" cy="12" r="1.5" />
    </g>
  </>
)

/** Two rings between leafy sprigs, from the middle of the card. */
export function RingsFlourish({ width = 170 }) {
  return (
    <svg className="cg-draw" viewBox="0 0 200 42" width={width} height={(width / 200) * 42} style={{ display: 'block', margin: '0 auto' }} aria-hidden="true">
      <g fill="none" stroke="#5c6f8d" strokeWidth="1">
        {SPRIG}
        <g transform="translate(200 0) scale(-1 1)">{SPRIG}</g>
      </g>
      <g fill="none" strokeWidth="3.2">
        <circle cx="91" cy="21" r="13" stroke="#dd8798" />
        <circle cx="109" cy="21" r="13" stroke="#eba9b5" />
        <path d="M100.500 12a13 13 0 013 6" stroke="#dd8798" pathLength="1" />
      </g>
    </svg>
  )
}

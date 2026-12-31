const WINE = '#6B1024'
const GOLD = '#D9A94A'
const ARCH = 'M40 168V74c0-15 10-19 18-25 9-7 8-15 21-18 10-2 15-13 21-19 6 6 11 17 21 19 13 3 12 11 21 18 8 6 18 10 18 25v94z'
const MARIGOLD = ['#F6A21B', '#EE7F1A', '#F8BE3D']

// Marigolds along the top swags and the hanging strands. [x, y, radius]
const swag = (x0, x1, dip) =>
  Array.from({ length: 11 }, (_, i) => {
    const t = i / 10
    return [x0 + (x1 - x0) * t, 3 + dip * 4 * t * (1 - t), 3.1]
  })
const strand = (x, length) => Array.from({ length }, (_, i) => [x, 5 + i * 5.4, 2.9 - i * 0.06])
const FLOWERS = [...swag(0, 66, 13), ...swag(66, 134, 7), ...swag(134, 200, 13), ...strand(9, 17), ...strand(21, 11), ...strand(179, 11), ...strand(191, 17)]

function Lotus({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" stroke={GOLD} strokeWidth="1" strokeLinejoin="round">
      <path d="M0-9C4-5 4 1 0 5-4 1-4-5 0-9z" />
      <path d="M-1 5C-7 4-10-1-10-5c4 0 7 2 8 5M1 5c6-1 9-6 9-10-4 0-7 2-8 5" />
      <path d="M-3 5c-6 2-11 0-13-4 3-1 5-1 7 0M3 5c6 2 11 0 13-4-3-1-5-1-7 0" />
    </g>
  )
}

/** The sample invitation in the landing page chat: the couple's names in a palace arch. */
export default function SharedInviteCard({ first, second, date, city }) {
  return (
    <svg viewBox="0 0 200 168" className="block w-full" role="img" aria-label={`Wedding invitation of ${first} and ${second}, ${date}, ${city}`}>
      <defs>
        <clipPath id="iq-share-arch">
          <path d={ARCH} />
        </clipPath>
        <radialGradient id="iq-share-glow" cx="50%" cy="45%" r="65%">
          <stop offset="0" stopColor="#FFFBF0" />
          <stop offset="1" stopColor="#FBE7C6" />
        </radialGradient>
        <pattern id="iq-share-wall" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M8 2l3 6-3 6-3-6z" fill="none" stroke={GOLD} strokeOpacity=".28" strokeWidth=".7" />
          <circle cx="0" cy="8" r=".9" fill={GOLD} fillOpacity=".35" />
          <circle cx="16" cy="8" r=".9" fill={GOLD} fillOpacity=".35" />
        </pattern>
      </defs>

      <rect width="200" height="168" fill={WINE} />
      <rect width="200" height="168" fill="url(#iq-share-wall)" />
      <path d={ARCH} fill="url(#iq-share-glow)" />

      <g clipPath="url(#iq-share-arch)">
        <g>
          <Lotus x={100} y={42} scale={0.85} />
          <text x="100" y="62" textAnchor="middle" fill={WINE} fontSize="5.6" letterSpacing="1.1" fontFamily="Inter, sans-serif" fontWeight="600">
            TOGETHER FOREVER
          </text>
        </g>
        <g fill={WINE} textAnchor="middle" fontFamily="'Cormorant Garamond', Georgia, serif" fontWeight="700">
          <text x="100" y="86" fontSize="25">{first}</text>
          <text x="100" y="101" fontSize="15" fontStyle="italic" fill="#B57F1F">&amp;</text>
          <text x="100" y="121" fontSize="25">{second}</text>
          <path d="M55 97h32M113 97h32" stroke={GOLD} strokeWidth=".8" />
        </g>
        <g fill={WINE} textAnchor="middle" fontFamily="Inter, sans-serif">
          <text x="100" y="138" fontSize="7.2" fontWeight="700">{date}</text>
          <text x="100" y="148.5" fontSize="6.6">{city}</text>
        </g>
      </g>

      <path d={ARCH} fill="none" stroke={GOLD} strokeWidth="2.4" strokeLinejoin="round" />
      <path d={ARCH} fill="none" stroke="#F7DFA6" strokeWidth=".6" transform="translate(-4.6 -3.4) scale(1.046)" />

      {FLOWERS.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={MARIGOLD[i % 3]} />
          <circle cx={x} cy={y} r={r * 0.42} fill="#C95F0E" />
        </g>
      ))}
    </svg>
  )
}

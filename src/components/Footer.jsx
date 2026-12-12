import { motion } from 'framer-motion'
import { getWhatsAppLink } from '../config'
const logo = "/assets/logo/inviteq-logo.webp"

/* ── Animation helpers ── */
const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
}
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
}

/* ── Leaf SVG — bottom-left & right corner decoration ── */
function LeafSprig({ flip = false, colors }) {
  const strokeColor = colors?.primary || "#7B1E2B"
  return (
    <svg
      viewBox="0 0 90 50"
      width="78"
      height="44"
      fill="none"
      aria-hidden="true"
      style={{
        transform: flip ? 'scaleX(-1)' : undefined,
        opacity: 0.35,
      }}
    >
      {/* Main stem */}
      <path d="M10 42 Q35 28 80 10" stroke={strokeColor} strokeWidth="1.2" strokeLinecap="round"/>
      {/* Leaves */}
      <path d="M22 36 Q18 22 32 20 Q28 34 22 36Z" fill={strokeColor} opacity="0.6"/>
      <path d="M38 28 Q36 14 50 13 Q46 27 38 28Z" fill={strokeColor} opacity="0.5"/>
      <path d="M54 20 Q54 6 68 6 Q63 19 54 20Z" fill={strokeColor} opacity="0.4"/>
      {/* Small berries */}
      <circle cx="18" cy="38" r="2.2" fill={strokeColor} opacity="0.35"/>
      <circle cx="70" cy="9"  r="2"   fill={strokeColor} opacity="0.3"/>
    </svg>
  )
}

/* ── Social icon circle ── */
function SocialIcon({ href = '#', label, children, colors }) {
  const borderCol = colors?.border || 'rgba(123, 30, 43, 0.25)'
  const textCol = colors?.primaryLight || 'rgba(123, 30, 43, 0.65)'
  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        width: 40,
        height: 40,
        borderRadius: '50%',
        border: `1.5px solid ${borderCol}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: textCol,
        textDecoration: 'none',
        transition: 'border-color 0.2s, background 0.2s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = colors?.borderHover || 'rgba(123, 30, 43, 0.5)'
        e.currentTarget.style.background = colors?.bgHover || 'rgba(123, 30, 43, 0.05)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = borderCol
        e.currentTarget.style.background = 'transparent'
      }}
    >
      {children}
    </a>
  )
}

/* ── SVG icons ── */
const GlobeIcon = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <path d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20"/>
  </svg>
)

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5"/>
    <circle cx="12" cy="12" r="4.5"/>
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
  </svg>
)

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor">
    <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>
  </svg>
)

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.553 4.116 1.522 5.847L.057 23.882l6.22-1.632A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.894a9.887 9.887 0 01-5.042-1.378l-.361-.214-3.742.981.999-3.648-.235-.374A9.861 9.861 0 012.106 12C2.106 6.53 6.53 2.106 12 2.106c5.471 0 9.894 4.424 9.894 9.894 0 5.471-4.423 9.894-9.894 9.894z"/>
  </svg>
)

export default function Footer({ data, theme }) {
  if (!data) return null

  const colors = theme === 'green' ? {
    primary: '#3D5236',
    primaryDark: '#2B3B25',
    primaryLight: 'rgba(61,82,54,0.65)',
    border: 'rgba(61,82,54,0.25)',
    borderHover: 'rgba(61,82,54,0.5)',
    bgHover: 'rgba(61,82,54,0.05)',
    bg: '#FBF7F0',
    bgSvg: `rgba(61,82,54,0.06)`,
    bgSvgSecondary: `rgba(61,82,54,0.04)`
  } : theme === 'gold' ? {
    primary: '#8A6E1E',
    primaryDark: '#705915',
    primaryLight: 'rgba(138,110,30,0.65)',
    border: 'rgba(138,110,30,0.25)',
    borderHover: 'rgba(138,110,30,0.5)',
    bgHover: 'rgba(138,110,30,0.05)',
    bg: '#FFFDF2',
    bgSvg: `rgba(138,110,30,0.06)`,
    bgSvgSecondary: `rgba(138,110,30,0.04)`
  } : theme === 'navy' ? {
    primary: '#C5A880',
    primaryDark: '#FFFFFF',
    primaryLight: 'rgba(197, 168, 128, 0.65)',
    border: 'rgba(197, 168, 128, 0.25)',
    borderHover: 'rgba(197, 168, 128, 0.5)',
    bgHover: 'rgba(197, 168, 128, 0.05)',
    bg: '#0A1128',
    bgSvg: `rgba(197, 168, 128, 0.06)`,
    bgSvgSecondary: `rgba(197, 168, 128, 0.04)`
  } : theme === 'chapel' ? {
    primary: '#33475F',
    primaryDark: '#27394F',
    primaryLight: 'rgba(51, 71, 95, 0.75)',
    border: 'rgba(95, 135, 188, 0.4)',
    borderHover: 'rgba(95, 135, 188, 0.8)',
    bgHover: 'rgba(95, 135, 188, 0.1)',
    bg: '#FCF5EF',
    bgSvg: 'rgba(95, 135, 188, 0.08)',
    bgSvgSecondary: 'rgba(95, 135, 188, 0.05)'
  } : theme === 'royal' || theme === 'heirloom' ? {
    primary: '#4A2810',
    primaryDark: '#331B0B',
    primaryLight: 'rgba(74, 40, 16, 0.75)',
    border: 'rgba(140, 93, 56, 0.3)',
    borderHover: 'rgba(140, 93, 56, 0.6)',
    bgHover: 'rgba(140, 93, 56, 0.08)',
    bg: '#ECE3D1',
    bgSvg: 'rgba(74, 40, 16, 0.05)',
    bgSvgSecondary: 'rgba(74, 40, 16, 0.03)'
  } : theme === 'rajasthani' ? {
    primary: '#54121B',
    primaryDark: '#3A0B12',
    primaryLight: 'rgba(84, 18, 27, 0.75)',
    border: 'rgba(184, 134, 11, 0.35)',
    borderHover: 'rgba(184, 134, 11, 0.65)',
    bgHover: 'rgba(84, 18, 27, 0.05)',
    bg: '#FAF6EE',
    bgSvg: 'rgba(84, 18, 27, 0.05)',
    bgSvgSecondary: 'rgba(184, 134, 11, 0.03)'
  } : theme === 'traditional' ? {
    primary: '#2B3B25',
    primaryDark: '#1E2B18',
    primaryLight: 'rgba(43, 59, 37, 0.65)',
    border: 'rgba(197, 168, 128, 0.25)',
    borderHover: 'rgba(197, 168, 128, 0.5)',
    bgHover: 'rgba(197, 168, 128, 0.05)',
    bg: '#FDFBF7',
    bgSvg: `rgba(43, 59, 37, 0.04)`,
    bgSvgSecondary: `rgba(43, 59, 37, 0.02)`
  } : {
    primary: '#7B1E2B',
    primaryDark: '#7B1E2B',
    primaryLight: 'rgba(123,30,43,0.65)',
    border: 'rgba(123,30,43,0.25)',
    borderHover: 'rgba(123,30,43,0.5)',
    bgHover: 'rgba(123,30,43,0.05)',
    bg: '#FFF6F2',
    bgSvg: `rgba(123,30,43,0.06)`,
    bgSvgSecondary: `rgba(123,30,43,0.04)`
  }

  return (
    <footer
      id={data.id}
      style={{
        background: colors.bg,
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 30 Q15 15, 30 30 T59 30' stroke='${colors.bgSvg}' stroke-width='1' fill='none' stroke-linecap='round'/%3E%3Cpath d='M30 1 Q45 15, 30 30 T30 59' stroke='${colors.bgSvgSecondary}' stroke-width='1' fill='none' stroke-linecap='round'/%3E%3Ccircle cx='15' cy='15' r='1.5' fill='rgba(216, 178, 110, 0.08)'/%3E%3Ccircle cx='45' cy='15' r='1.5' fill='rgba(216, 178, 110, 0.08)'/%3E%3Ccircle cx='15' cy='45' r='1.5' fill='rgba(216, 178, 110, 0.08)'/%3E%3Ccircle cx='45' cy='45' r='1.5' fill='rgba(216, 178, 110, 0.08)'/%3E%3Ccircle cx='30' cy='30' r='2' fill='rgba(216, 178, 110, 0.06)'/%3E%3C/svg%3E")`,
        backgroundSize: '60px 60px',
        padding: '36px 24px 28px',
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
      }}
    >
      {/* Subtle radial glow overlay */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse 70% 60% at 50% 40%, rgba(216, 178, 110, 0.04) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: false, amount: 0.25 }}
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 0,
        }}
      >

        {/* Crafted by */}
        <motion.p
          variants={fadeUp}
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 500,
            fontSize: 'clamp(9px, 2.6vw, 11px)',
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: colors.primaryLight,
            marginBottom: 6,
          }}
        >
          Crafted by
        </motion.p>

        {/* Brand name — Parisienne script + heart swash */}
        <motion.div
          variants={fadeUp}
          style={{ marginBottom: 12 }}
        >
          <a
            href="https://www.inviteque.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              textDecoration: 'none',
              cursor: 'pointer',
            }}
          >
            <img
              src={logo}
              alt="Inviteque"
              width={60}
              height={60}
              style={{ width: 60, height: 60, objectFit: 'contain' }}
              loading="lazy"
            />
            <span
              style={{
                fontFamily: "'Parisienne', cursive",
                fontSize: 'clamp(35px, 10vw, 40px)',
                fontWeight: 400,
                color: colors.primaryDark,
                lineHeight: 1,
                letterSpacing: '0.02em',
              }}
            >
              Inviteque
            </span>
          </a>
        </motion.div>

        {/* Tagline */}
        <motion.p
          variants={fadeUp}
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 400,
            fontSize: 'clamp(9.5px, 2.8vw, 12px)',
            color: colors.primaryLight,
            lineHeight: 1.6,
            marginBottom: 14,
            maxWidth: 260,
          }}
        >
          Create Beautiful Digital Invitations.
          <br />
          Share Love. Share Moments.
        </motion.p>

        {/* Social icons */}
        <motion.div
          variants={fadeUp}
          style={{ display: 'flex', gap: 14, justifyContent: 'center', marginBottom: 16 }}
        >
          <SocialIcon href="https://www.instagram.com/invitequeofficial" label="Instagram" colors={colors}>
            <InstagramIcon />
          </SocialIcon>
          <SocialIcon href={getWhatsAppLink()} label="WhatsApp" colors={colors}>
            <WhatsAppIcon />
          </SocialIcon>
        </motion.div>

        {/* Website URL */}
        <motion.a
          variants={fadeUp}
          href="https://www.inviteque.com"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 500,
            fontSize: 'clamp(9.5px, 2.8vw, 12px)',
            letterSpacing: '0.06em',
            color: colors.primaryLight,
            textDecoration: 'none',
            marginBottom: 0,
          }}
        >
          www.inviteque.com
        </motion.a>

      </motion.div>

      {/* Leaf sprigs — bottom corners */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: 16,
          left: 12,
          pointerEvents: 'none',
        }}
      >
        <LeafSprig colors={colors} />
      </div>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: 16,
          right: 12,
          pointerEvents: 'none',
        }}
      >
        <LeafSprig flip colors={colors} />
      </div>
    </footer>
  )
}

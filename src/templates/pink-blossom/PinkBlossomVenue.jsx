import React from 'react'
import { motion } from 'framer-motion'
import { COLORS, ASSETS } from './theme'
import ScrollDownIndicator from './ScrollDownIndicator'

const fadeAnim = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 1.2, ease: "easeOut" } },
}

const sectionAnim = {
  hidden: { },
  visible: { transition: { staggerChildren: 0.3 } }
}

export default function PinkBlossomVenue({ data, fontStyles, sectionStyle, bgStyle }) {
  const { cursive, serif, smallCaps } = fontStyles

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(data.venue.mapUrl || '')}&color=C8195E&bgcolor=FAF3E4`

  return (
    <motion.section 
      style={{...sectionStyle, minHeight: '100svh', height: 'auto', paddingBottom: '50px'}}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.3 }}
      variants={sectionAnim}
    >
      <img src={data.venue?.bgImage || ASSETS.venueBg} alt="Venue Background" style={{ ...bgStyle, objectPosition: 'center bottom' }} />
      
      {(!data.venue?.headerOnlyVenue) && (
        <div className="relative z-10 w-full flex flex-col items-center text-center pt-10">
          <motion.p variants={fadeAnim} style={{ ...smallCaps, marginBottom: '4px', textWrap: 'balance' }}>
            {data.venue.headerSubtitle || 'WHERE WE UNITE'}
          </motion.p>
          <motion.h2 variants={fadeAnim} style={{ ...smallCaps, fontSize: (typeof window !== 'undefined' && window.innerWidth >= 600 && window.innerWidth <= 1024 && window.innerHeight >= window.innerWidth * 0.85) ? '28px' : '24px', marginBottom: '8px', textWrap: 'balance' }}>
            {data.venue.headerTitle || 'OUR VENUE'}
          </motion.h2>
          <motion.p variants={fadeAnim} style={{ ...serif, fontSize: '16px', maxWidth: '300px', margin: '0 auto 20px', textWrap: 'balance' }}>
            {data.venue.headerDescription || 'A royal architectural heritage where our vows will be celebrated.'}
          </motion.p>
        </div>
      )}

      <motion.div variants={fadeAnim} style={{
        position: 'relative', zIndex: 10, textAlign: 'center',
        maxWidth: (typeof window !== 'undefined' && window.innerWidth >= 600 && window.innerWidth <= 1024 && window.innerHeight >= window.innerWidth * 0.85) ? '480px' : '340px', width: '84%', marginTop: data.venue?.headerOnlyVenue ? '50px' : '20px'
      }}>
        {data.venue.time ? (
          <p style={{ ...smallCaps, fontSize: '15px', color: COLORS.primary, fontWeight: 'bold', marginBottom: '10px' }}>
            {data.venue.time}
          </p>
        ) : (
          <p style={{ 
            fontFamily: "'Cinzel', serif", 
            fontSize: '12px', 
            letterSpacing: '0.24em', 
            color: '#8B1848', 
            fontWeight: 700, 
            marginBottom: '10px',
            textTransform: 'uppercase'
          }}>
            {data.venue.sectionTitle || 'CELEBRATION VENUE & DIRECTIONS'}
          </p>
        )}
        <div style={{ marginBottom: '25px' }}>
          <h3 style={{
            fontFamily: "'Cinzel', 'Playfair Display', serif",
            fontWeight: 700,
            display: 'block',
            marginBottom: '10px',
            fontSize: (typeof window !== 'undefined' && window.innerWidth >= 600 && window.innerWidth <= 1024 && window.innerHeight >= window.innerWidth * 0.85) ? '28px' : '24px',
            letterSpacing: '0.1em',
            color: '#C8195E',
            textShadow: '0 1px 3px rgba(255,255,255,0.8)'
          }}>
            {data.venue.mahalName}
          </h3>
          <p style={{
            fontFamily: "'Cormorant Garamond', 'Spectral', serif",
            fontSize: (typeof window !== 'undefined' && window.innerWidth >= 600 && window.innerWidth <= 1024 && window.innerHeight >= window.innerWidth * 0.85) ? '20px' : '17px',
            color: '#2E4427',
            lineHeight: 1.75,
            fontWeight: 600,
            margin: '0 auto',
            maxWidth: '310px',
            textWrap: 'balance',
            textShadow: '0 1px 2px rgba(255,255,255,0.7)'
          }}>
            {[data.venue.venueAddress, data.venue.venueCity].filter(Boolean).join(', ')}
          </p>
        </div>

        {data.venue.mapUrl && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ padding: '6px', backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: '10px', border: `1px solid rgba(200,25,94,0.25)`, boxShadow: '0 6px 20px rgba(0,0,0,0.1)' }}>
              <img src={qrCodeUrl} alt="Scan for Directions" style={{ width: '70px', height: '70px', opacity: 0.9 }} />
            </div>
            <span style={{ ...smallCaps, fontSize: '10px', marginTop: '10px', fontWeight: 'bold' }}>
              Scan to Navigate
            </span>
            <a href={data.venue.mapUrl} target="_blank" rel="noreferrer" style={{
              ...smallCaps,
              fontSize: '12px',
              marginTop: '16px',
              display: 'inline-block',
              padding: '10px 32px',
              background: `linear-gradient(to right, ${COLORS.primary}, ${COLORS.primaryDark})`,
              color: COLORS.ivory,
              borderRadius: '99px',
              textDecoration: 'none',
              fontWeight: 'bold',
              boxShadow: `0 8px 15px rgba(200,25,94,0.2)`
            }}>
              GET DIRECTIONS
            </a>
          </div>
        )}
      </motion.div>
      <div style={{ flex: 1, minHeight: '40px' }} />

      {/* Scroll Down Indicator */}
      <ScrollDownIndicator />
    </motion.section>
  )
}

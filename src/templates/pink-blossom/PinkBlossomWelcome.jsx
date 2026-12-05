import React from 'react'
import { motion } from 'framer-motion'
import { COLORS, ASSETS } from './theme'
import ParchmentRevealWithThread from '../../components/ParchmentRevealWithThread'
import ScrollDownIndicator from './ScrollDownIndicator'

const sectionAnim = {
  hidden: { },
  visible: { transition: { staggerChildren: 0.2 } }
}

const wordContainer = {
  hidden: { },
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.2 } }
}

const wordAnim = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }
  }
}

const AnimatedWordText = ({ text, style }) => (
  <motion.div variants={wordContainer} initial="hidden" whileInView="visible" viewport={{ once: false, amount: 0.3 }} style={style}>
    {text.split(' ').map((word, i) => (
      <motion.span variants={wordAnim} key={i} style={{ display: 'inline-block', marginRight: '6px' }}>
        {word}
      </motion.span>
    ))}
  </motion.div>
)

const lineContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.4, delayChildren: 0.6 } }
}

const lineAnim = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 1, ease: [0.25, 0.1, 0.25, 1] } }
}

export default function PinkBlossomWelcome({ data, fontStyles, isDesktop, isTablet }) {
  const { cursive, serif } = fontStyles

  return (
    <section style={{ position: 'relative', width: '100%', minHeight: '100svh', backgroundColor: COLORS.ivory, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <img 
          src={ASSETS.welcomeBg} 
          alt="Welcome Background" 
          style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(1.5px) brightness(0.88)' }} 
        />
      </div>
      
      <ParchmentRevealWithThread ornamentImage={ASSETS.ornament}>
        <motion.div 
          style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}
          initial="hidden"
          whileInView="visible"
          viewport={{ amount: 0.3 }}
          variants={sectionAnim}
        >
          {/* Welcome Title */}
          <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 1.2 } } }} style={{ marginBottom: '22px' }}>
            <h2 style={{ 
              fontFamily: data.welcomeTitleFont || "'Pinyon Script', 'Alex Brush', cursive", 
              margin: 0, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '6px', 
              fontSize: isDesktop ? '64px' : ((typeof window !== 'undefined' && window.innerWidth >= 600 && window.innerWidth <= 1024 && window.innerHeight >= window.innerWidth * 0.85) ? '58px' : '48px'), 
              color: COLORS.primaryDark, 
              mixBlendMode: 'multiply' 
            }}>
              Welcome <span style={{fontSize: '0.45em', color: COLORS.primaryDark, marginTop: '8px', mixBlendMode: 'multiply'}}>♡</span>
            </h2>
          </motion.div>

          <div style={{ width: '84%', maxWidth: (typeof window !== 'undefined' && window.innerWidth >= 600 && window.innerWidth <= 1024 && window.innerHeight >= window.innerWidth * 0.85) ? '500px' : '380px', margin: '0 auto' }}>
            <AnimatedWordText 
              text={data.welcomeMessage || "Your presence adds warmth and joy to our special day. We are truly delighted to have you with us as we begin this beautiful new chapter together."}
              style={{ 
                fontFamily: data.welcomeMessageFont || "'Cormorant Garamond', 'Spectral', serif", 
                fontSize: isDesktop ? '18px' : ((typeof window !== 'undefined' && window.innerWidth >= 600 && window.innerWidth <= 1024 && window.innerHeight >= window.innerWidth * 0.85) ? '19px' : '16.5px'), 
                lineHeight: 1.8, 
                color: '#243B1E', 
                mixBlendMode: 'multiply', 
                fontWeight: 600,
                textAlign: 'center',
                textWrap: 'balance'
              }} 
            />
          </div>
          
          {data.welcomeSignoff && (
            <motion.div variants={lineContainer} initial="hidden" whileInView="visible" viewport={{ once: false }} style={{ marginTop: '24px', width: '84%', maxWidth: (typeof window !== 'undefined' && window.innerWidth >= 600 && window.innerWidth <= 1024 && window.innerHeight >= window.innerWidth * 0.85) ? '480px' : '360px', margin: '24px auto 0' }}>
              {data.welcomeSignoff.split('\n').map((line, idx, arr) => (
                <motion.span variants={lineAnim} key={idx} style={{ 
                  ...(data.welcomeSignoffUniformFont 
                    ? { fontFamily: "'Cormorant Garamond', 'Cinzel', serif" } 
                    : (idx === 0 
                      ? (data.welcomeSignoffStyle || { ...cursive, fontFamily: data.welcomeSignoffFontFamily || "'Pinyon Script', 'Alex Brush', cursive" }) 
                      : serif)),
                  fontSize: idx === 0 
                    ? (data.welcomeSignoffFontSize || (data.welcomeSignoffUniformFont ? '17px' : '36px')) 
                    : (data.welcomeSignoffNamesFontSize || '15px'), 
                  color: (idx > 0 && data.welcomeSignoffNamesColor) ? data.welcomeSignoffNamesColor : COLORS.primaryDark, 
                  fontWeight: data.welcomeSignoffUniformFont ? (idx === 0 ? 500 : 600) : (idx > 0 ? 600 : 'normal'),
                  fontStyle: data.welcomeSignoffUniformFont && idx === 0 ? (data.welcomeSignoffFirstLineStyle || 'italic') : 'normal',
                  marginTop: idx > 0 ? '6px' : '0',
                  marginBottom: idx === 0 && data.welcomeSignoffUniformFont ? '8px' : '0',
                  whiteSpace: 'pre-wrap', 
                  display: 'block', 
                  lineHeight: 1.5,
                  mixBlendMode: 'multiply',
                  textWrap: 'balance'
                }}>
                  {line}
                </motion.span>
              ))}
            </motion.div>
          )}
        </motion.div>
      </ParchmentRevealWithThread>

      {/* Scroll Down Indicator */}
      <ScrollDownIndicator />
    </section>
  )
}

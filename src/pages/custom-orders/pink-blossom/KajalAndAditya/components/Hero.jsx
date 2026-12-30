import { motion } from 'framer-motion'
import { ASSETS, COLORS } from '../../../../../templates/pink-blossom/theme'
import ScrollDownIndicator from '../../../../../templates/pink-blossom/ScrollDownIndicator.jsx'
import { Petals } from './shared.jsx'

const container = { hidden: {}, visible: { transition: { staggerChildren: 0.22, delayChildren: 0.4 } } }
const line = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 1.7, ease: [0.22, 1, 0.36, 1] } },
}

export default function Hero({ hero, started }) {
  return (
    <section className="ka-section" style={{ height: '100svh', backgroundColor: COLORS.ivory }}>
      <div className="ka-stage">
        <img src={ASSETS.heroBg} alt="" />
        <motion.div className="ka-hero-text ka-serif" variants={container} initial="hidden" animate={started ? 'visible' : 'hidden'}>
          <motion.div variants={line} className="ka-ganesha" role="img" aria-label="Shri Ganesha" />
          <motion.div variants={line} className="ka-chants" lang="hi">
            {hero.chants.map((chant) => <span key={chant}>|| {chant} ||</span>)}
          </motion.div>
          <motion.p variants={line} className="ka-hosts">{hero.hosts}</motion.p>
          <motion.p variants={line} className="ka-invite">{hero.invite}</motion.p>
          <motion.h1 variants={line} className="ka-name">{hero.bride}</motion.h1>
          <motion.p variants={line} className="ka-with">{hero.connector}</motion.p>
          <motion.h1 variants={line} className="ka-name">{hero.groom}</motion.h1>
          <motion.p variants={line} className="ka-parents">{hero.groomParents}</motion.p>
        </motion.div>
      </div>
      <Petals />
      <ScrollDownIndicator />
    </section>
  )
}

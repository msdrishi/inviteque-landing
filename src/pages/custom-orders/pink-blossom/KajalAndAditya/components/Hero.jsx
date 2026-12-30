import { ASSETS, COLORS } from '../../../../../templates/pink-blossom/theme'
import ScrollDownIndicator from '../../../../../templates/pink-blossom/ScrollDownIndicator.jsx'
import { Petals } from './shared.jsx'

// Seconds after the envelope opens. The artwork arrives first (kajal.css), then the text, one line at a time.
const at = (seconds) => ({ '--at': `${seconds}s` })

/** A name that is written from left to right, then catches a gold shine. */
function WrittenName({ children, delay }) {
  return (
    <h1 className="ka-name" style={at(delay)}>
      <span>{children}</span>
    </h1>
  )
}

export default function Hero({ hero, started }) {
  return (
    <section className={`ka-section ka-hero ${started ? 'is-started' : ''}`} style={{ height: '100svh', backgroundColor: COLORS.ivory }}>
      <div className="ka-stage">
        <img src={ASSETS.heroBg} alt="" />
        <div className="ka-hero-text ka-serif">
          <div className="ka-rise" style={at(1.5)}><div className="ka-ganesha" role="img" aria-label="Shri Ganesha" /></div>
          <div className="ka-rise ka-chants" style={at(1.8)} lang="hi">
            {hero.chants.map((chant) => <span key={chant}>|| {chant} ||</span>)}
          </div>
          <p className="ka-rise ka-invite" style={at(2.3)}>{hero.invite}</p>
          <p className="ka-rise ka-parents" style={at(2.9)}>{hero.brideParents}</p>
          <WrittenName delay={3.4}>{hero.bride}</WrittenName>
          <p className="ka-rise ka-with" style={at(4.5)}>{hero.connector}</p>
          <WrittenName delay={4.8}>{hero.groom}</WrittenName>
          <p className="ka-rise ka-parents" style={at(6)}>{hero.groomParents}</p>
        </div>
      </div>
      <Petals />
      <ScrollDownIndicator />
    </section>
  )
}

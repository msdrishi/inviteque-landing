import ParchmentRevealWithThread from '../../../../../components/ParchmentRevealWithThread.jsx'
import { ASSETS, COLORS } from '../../../../../templates/pink-blossom/theme'
import ScrollDownIndicator from '../../../../../templates/pink-blossom/ScrollDownIndicator.jsx'
import { Divider, Reveal, Words } from './shared.jsx'

/** The template's own pull-down scroll, opened taller for the couple's longer note. */
export default function Welcome({ welcome }) {
  return (
    <section className="ka-welcome relative w-full overflow-hidden" style={{ minHeight: '100svh', backgroundColor: COLORS.ivory }}>
      <img
        src={ASSETS.welcomeBg}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        style={{ filter: 'blur(1.5px) brightness(0.88)' }}
        loading="lazy"
      />
      <ParchmentRevealWithThread ornamentImage={ASSETS.ornament} openSvh={84}>
        <div className="ka-note">
          <Words text="Welcome" className="ka-caps ka-note-title" />
          <Words as="h2" text={welcome.title} delay={0.2} step={0.12} className="ka-caps ka-note-lead" />
          <Reveal delay={0.6}><Divider className="mt-[1.6svh]" /></Reveal>
          {welcome.paragraphs.map((text, i) => (
            <Words key={text} text={text} delay={0.7 + i * 0.7} step={0.035} className="ka-serif ka-note-text" />
          ))}
        </div>
      </ParchmentRevealWithThread>
      <ScrollDownIndicator />
    </section>
  )
}

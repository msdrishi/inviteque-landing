import ParchmentRevealWithThread from '../../../../../components/ParchmentRevealWithThread.jsx'
import { ASSETS, COLORS } from '../../../../../templates/pink-blossom/theme'
import ScrollDownIndicator from '../../../../../templates/pink-blossom/ScrollDownIndicator.jsx'
import { Divider, Reveal } from './shared.jsx'

/** The template's own pull-down scroll, with the couple's longer note fitted inside. */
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
      <ParchmentRevealWithThread ornamentImage={ASSETS.ornament}>
        <Reveal amount={0.15} className="ka-note">
          <p className="ka-caps ka-note-title">Welcome</p>
          <h2 className="ka-caps ka-note-lead">{welcome.title}</h2>
          <Divider className="mt-[0.8svh]" />
          {welcome.paragraphs.map((text) => (
            <p key={text} className="ka-serif ka-note-text">{text}</p>
          ))}
        </Reveal>
      </ParchmentRevealWithThread>
      <ScrollDownIndicator />
    </section>
  )
}

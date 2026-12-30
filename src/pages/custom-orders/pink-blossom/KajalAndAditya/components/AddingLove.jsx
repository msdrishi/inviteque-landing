import { ASSETS } from '../../../../../templates/pink-blossom/theme'
import { Divider, Petals, Reveal, Words } from './shared.jsx'

export default function AddingLove({ content }) {
  return (
    <section className="ka-section" style={{ justifyContent: 'flex-start', backgroundColor: '#F6E8D2' }}>
      <img src={ASSETS.countdownBg} alt="" className="absolute inset-0 h-full w-full object-cover object-bottom" loading="lazy" />
      <Petals />
      <div className="relative z-10 flex w-full flex-col items-center px-6 pt-[8svh] text-center">
        <h2 className="ka-caps ka-heading">{content.title}</h2>
        <Words text={content.subtitle} delay={0.5} step={0.12} className="ka-caps mt-2 text-[12px] tracking-[0.22em] text-[#4A6741]" />
        <Reveal delay={0.7}><Divider className="mb-[2svh] mt-3" /></Reveal>
        {content.names.map((name, i) => (
          <Words key={name} text={name} delay={0.8 + i * 0.25} step={0.14} className="ka-caps py-[0.7svh] text-[15px] leading-snug tracking-[0.1em] text-[#8B1848]" />
        ))}
      </div>
    </section>
  )
}

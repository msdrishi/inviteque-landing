import { ASSETS } from '../../../../../templates/pink-blossom/theme'
import { Divider, Petals, Reveal } from './shared.jsx'

export default function AddingLove({ content }) {
  return (
    <section className="ka-section" style={{ justifyContent: 'flex-start', backgroundColor: '#F6E8D2' }}>
      <img src={ASSETS.countdownBg} alt="" className="absolute inset-0 h-full w-full object-cover object-bottom" loading="lazy" />
      <Petals />
      <div className="relative z-10 flex w-full flex-col items-center px-6 pt-[8svh] text-center">
        <Reveal>
          <h2 className="ka-caps text-[27px] leading-tight tracking-[0.12em] text-[#C8195E]">{content.title}</h2>
          <p className="ka-caps mt-2 text-[12px] tracking-[0.22em] text-[#4A6741]">{content.subtitle}</p>
          <Divider className="mb-[2svh] mt-3" />
        </Reveal>
        {content.names.map((name, i) => (
          <Reveal key={name} delay={0.25 + i * 0.18}>
            <p className="ka-caps py-[0.7svh] text-[16px] leading-snug tracking-[0.1em] text-[#8B1848]">{name}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

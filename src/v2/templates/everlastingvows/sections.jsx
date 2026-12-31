// Everlasting Vows in the live editor. Every number here is the phone layout of the classic
// template (src/pages/TemplateEverlastingVows.jsx) on a 390px wide screen.
import { useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import { useInvite } from '../../render/InviteContext.js'
import { alpha } from '../../core/utils.js'
import { ArtSection, Letters, Line, Stagger, T, TextLine, useArrival } from '../shared/stage.jsx'
import { ArchHero, BlurIn, column, Falling, GardenTitle, GoldPetal, LineSchedule, MapVenue, PhotoStack, PlainCountdown, ScheduleTitle } from '../shared/garden.jsx'
import ClassicRsvp from '../shared/ClassicRsvp.jsx'

const Hero = ({ section }) => (
  <ArchHero section={section} fall={GoldPetal} top={43} nameSize={28.8} spacing="0.1em" small={{ kicker: 10, kickerGap: 10, nameGap: 16 }} down={{ background: 'rgba(255,253,242,0.65)' }} />
)

const STACK = { tilts: [-4, 3, -2], width: 250, ratio: '3 / 4', paper: '#FCFBF7', veil: 0.85, leaf: 0.35, speed: 1.15, shadow: 'rgba(138,110,30,0.22)', filter: 'brightness(1.08) contrast(1.05) saturate(1.1)', spring: { stiffness: 45, damping: 18, mass: 0.2 } }
const Photos = ({ section }) => {
  const { palette } = useInvite()
  return <PhotoStack section={section} look={{ ...STACK, frames: [[8, 'rgba(212,175,55,0.6)'], [14, alpha(palette.primary, 0.25)]] }} />
}

const FADE = 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.7) 60%, rgba(0,0,0,0.2) 90%, transparent 100%)'

function Welcome({ section }) {
  const { palette, pack } = useInvite()
  const box = useRef(null)
  const arrive = useArrival(box, { from: 0.7, spring: { stiffness: 35, damping: 15 } })
  const y = useTransform(arrive, [0, 1], ['40%', '0%'])
  const scale = useTransform(arrive, [0, 1], [0.88, 1.05])
  const rotateX = useTransform(arrive, [0, 1], [10, 0])
  const title = { textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.12em', lineHeight: 1.5 }
  const rule = <span style={{ width: 20, height: 1, background: palette.primary }} />
  return (
    <ArtSection section={section} src={pack.art.welcome} position="center" artStyle={{ transform: 'scale(1.15)' }} behind={<BlurIn src={pack.art.welcome} progress={arrive} blur={3.5} style={{ transform: 'scale(1.085)', maskImage: FADE, WebkitMaskImage: FADE }} />} pad="32px 16px 4px" style={{ perspective: 1000 }}>
      <div ref={box} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
      <Falling fall={GoldPetal} />
      <div style={{ ...column, zIndex: 30, width: 'auto', maxWidth: '100%', padding: '12px 24px', borderRadius: 16, background: 'rgba(255,255,255,0.45)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.65)', boxShadow: '0 8px 30px rgba(60,35,10,0.08)' }}>
        <Stagger>
          <Line>
            <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 4, opacity: 0.9, color: palette.primary, fontSize: 9, lineHeight: 1.5 }}>
              {rule}✦{rule}
            </div>
          </Line>
        </Stagger>
        <Letters step={40} delay={0}>
          <T s={section} p="title" role="heading" size={14} anim="letters" multiline style={{ ...title, color: palette.earth }} />
        </Letters>
        <Letters step={40} delay={0.5}>
          <T s={section} p="title2" role="heading" size={20} anim="letters" multiline style={{ ...title, color: palette.primary }} />
        </Letters>
        <Stagger>
          <TextLine s={section} p="message" role="body" size={12.5} multiline style={{ fontWeight: 500, lineHeight: 1.6, color: palette.earth, maxWidth: 280, margin: '8px auto 0' }} />
        </Stagger>
      </div>
      <motion.img src={pack.art.board} alt="" aria-hidden="true" draggable={false} style={{ position: 'absolute', left: 0, right: 0, margin: '0 auto', bottom: 4, zIndex: 20, width: 298, height: 446, maxWidth: 'none', objectFit: 'contain', objectPosition: 'bottom', originY: 1, pointerEvents: 'none', filter: 'drop-shadow(0 22px 48px rgba(40,25,10,0.28))', y, scale, rotateX }} />
    </ArtSection>
  )
}

const Schedule = ({ section }) => {
  const { pack } = useInvite()
  return (
    <LineSchedule section={section} src={pack.art.photos}>
      <ScheduleTitle section={section} />
    </LineSchedule>
  )
}

const Rsvp = ({ section }) => {
  const { palette } = useInvite()
  return <ClassicRsvp section={section} style={{ background: palette.bg }} look={{ card: '#FFFDF2' }} />
}

const Countdown = ({ section }) => <PlainCountdown section={section} top={199} fall={GoldPetal} />

export const KIT = { Title: GardenTitle, sharedTitle: true, sectionStyle: { background: "linear-gradient(rgba(255,253,242,0.85), rgba(255,253,242,0.85)), url('/assets/templates/everlasting-vows/photo-mobile.webp') center / cover" } }

export const SECTIONS = { hero: Hero, photos: Photos, welcome: Welcome, venue: MapVenue, schedule: Schedule, rsvp: Rsvp, countdown: Countdown }

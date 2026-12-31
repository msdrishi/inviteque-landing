// Twilight Serenade in the live editor. Every number here is the phone layout of the classic
// template (src/pages/TemplateTwilightSerenade.jsx) on a 390px wide screen.
import { useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import { useInvite } from '../../render/InviteContext.js'
import { alpha } from '../../core/utils.js'
import { ArtSection, Letters, Stagger, T, TextLine, useArrival } from '../shared/stage.jsx'
import { ArchHero, BlurIn, column, Falling, GardenTitle, Leaf, LineSchedule, MapVenue, PhotoStack, PlainCountdown, ScheduleTitle } from '../shared/garden.jsx'
import ClassicRsvp from '../shared/ClassicRsvp.jsx'

const Hero = ({ section }) => <ArchHero section={section} fall={Leaf} top={79} nameSize={27.3} spacing="0.06em" small={{ kicker: 9, kickerGap: 8, nameGap: 6, shift: 5 }} />

const STACK = { tilts: [-5, 4, -3], width: 296, ratio: '4 / 3', veil: 0.82, leaf: 0.25, speed: 0.85, spring: { stiffness: 100, damping: 25, mass: 0.25 } }
const Photos = ({ section }) => {
  const { palette } = useInvite()
  return <PhotoStack section={section} look={{ ...STACK, frames: [[6, alpha(palette.primary, 0.45)]] }} />
}

function Welcome({ section }) {
  const { palette, pack } = useInvite()
  const box = useRef(null)
  const arrive = useArrival(box, { from: 0.7, spring: { stiffness: 35, damping: 15 } })
  const y = useTransform(arrive, [0, 1], ['50%', '15%'])
  const scale = useTransform(arrive, [0, 1], [0.9, 1.15])
  const rotateX = useTransform(arrive, [0, 1], [12, 0])
  const slot = (top, height) => ({ position: 'absolute', left: 115, width: 160, top, height, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' })
  const title = { fontWeight: 700, letterSpacing: '0.12em', lineHeight: 1.5, color: palette.primary }
  return (
    <ArtSection section={section} src={pack.art.welcome} position="center" artStyle={{ transform: 'scale(1.06)' }} behind={<BlurIn src={pack.art.welcome} progress={arrive} />} pad="88px 24px 64px" style={{ perspective: 1000 }}>
      <div ref={box} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
      <Falling fall={Leaf} />
      <div style={{ ...column, zIndex: 30 }}>
        <Letters step={50} delay={0}>
          <T s={section} p="title" role="heading" size={18} anim="letters" multiline style={title} />
        </Letters>
        <Letters step={50} delay={0.6}>
          <T s={section} p="title2" role="heading" size={27.3} anim="letters" multiline style={title} />
        </Letters>
        <Stagger>
          <TextLine s={section} p="message" role="body" size={13} multiline style={{ fontWeight: 500, lineHeight: 1.65, color: palette.primary, maxWidth: 300, margin: '12px auto 0' }} />
        </Stagger>
      </div>
      <motion.div style={{ position: 'absolute', left: 0, bottom: 0, zIndex: 20, width: 390, height: 585, originY: 1, y, scale, rotateX }}>
        <img src={pack.art.board} alt="" aria-hidden="true" draggable={false} style={{ width: '100%', height: '100%', maxWidth: 'none', objectFit: 'contain', pointerEvents: 'none' }} />
        <div style={slot(190, 26)}>
          <T s={section} p="board1" role="serif" size={26} style={{ fontWeight: 500, letterSpacing: '0.02em', lineHeight: 1, color: palette.primary }} />
        </div>
        <div style={slot(215, 17)}>
          <T s={section} p="board2" role="serif" size={9.6} style={{ fontWeight: 500, lineHeight: 1, color: palette.primary }} />
        </div>
        <div style={slot(256, 60)}>
          <T s={section} p="boardText" role="serif" size={9.8} multiline style={{ lineHeight: 1.4, color: palette.deep }} />
        </div>
      </motion.div>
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
  return <ClassicRsvp section={section} style={{ background: palette.bg }} look={{ card: '#FCFBF7' }} />
}

const Countdown = ({ section }) => <PlainCountdown section={section} top={199} fall={Leaf} />

export const KIT = { Title: GardenTitle, sharedTitle: true, sectionStyle: { background: "linear-gradient(rgba(251,247,240,0.82), rgba(251,247,240,0.82)), url('/assets/templates/twilight-serenade/photo-section-mobile.webp') center / cover" } }

export const SECTIONS = { hero: Hero, photos: Photos, welcome: Welcome, venue: MapVenue, schedule: Schedule, rsvp: Rsvp, countdown: Countdown }

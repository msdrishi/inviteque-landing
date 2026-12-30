import { useEffect, useState } from 'react'
import InvitequeLoader from './InvitequeLoader.jsx'
import { MIN_SPLASH_MS, wait } from '../lib/inviteSplash.js'

const FADE_MS = 400

/**
 * Shows the Inviteque loading screen before an invite, every time, then fades into it.
 * `load` fetches whatever the first screen needs. It runs once per mount, so give the gate a `key`
 * when the invite can change. Resolve it to `false` to keep the loader up (e.g. while redirecting).
 * It receives `isActive()`, which turns false once the guest has left: check it before navigating.
 * The invite is mounted only after loading, so its opening animations aren't lost behind the loader.
 */
export default function InviteGate({ load, children }) {
  const [phase, setPhase] = useState('loading') // loading -> leaving -> done

  useEffect(() => {
    let active = true
    let timer
    Promise.all([
      load(() => active).catch((err) => console.error('Failed to load invitation:', err)),
      wait(MIN_SPLASH_MS),
    ]).then(([result]) => {
      if (!active || result === false) return
      setPhase('leaving')
      timer = setTimeout(() => setPhase('done'), FADE_MS)
    })
    return () => {
      active = false
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      {phase !== 'loading' && children}
      {phase !== 'done' && <InvitequeLoader fullScreen size="md" leaving={phase === 'leaving'} />}
    </>
  )
}

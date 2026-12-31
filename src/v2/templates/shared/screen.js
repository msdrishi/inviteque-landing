// Classic templates size things by the phone's screen. V2 designs use one fixed screen, so every
// guest sees exactly what the customer arranged in the editor.
import { useInvite } from '../../render/InviteContext.js'
import { useNow } from '../../render/sections/Dates.jsx'
import { mainDate } from '../../core/document.js'
import { formatTime, MONTHS, parseDate, parseDateTime, safeUrl, WEEKDAYS } from '../../core/utils.js'

export const SCREEN = 720 // height of one screen at the 390px design width

/** Share of a screen, in design pixels: vh(44) = what 44svh was in the classic template. */
export const vh = (n) => Math.round((SCREEN * n) / 100)

/** The pieces of a "2027-11-26" date, or null. */
export function dateParts(value) {
  const d = parseDate(value)
  if (!d) return null
  const month = MONTHS[d.getMonth()]
  const weekday = WEEKDAYS[d.getDay()]
  return { day: String(d.getDate()), day2: String(d.getDate()).padStart(2, '0'), month, mon: month.slice(0, 3), year: String(d.getFullYear()), weekday, wday: weekday.slice(0, 3), full: `${d.getDate()} ${month} ${d.getFullYear()}` }
}

/** "11:00" + "onwards" -> "11:00 AM onwards" */
export const timeLine = (content) => [formatTime(content.time), content.time ? content.timeNote : ''].filter(Boolean).join(' ')

/** The directions link of a venue: the customer's own, else a search for the address. */
export function venueLink({ mapLink, name, address }) {
  if (safeUrl(mapLink)) return safeUrl(mapLink)
  const place = [name, address].filter(Boolean).join(', ')
  return place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}` : null
}

const two = (n) => String(n).padStart(2, '0')

/** Live numbers of a countdown section: { days, hours, minutes, seconds, done }, zeros without a date. */
export function useCountdown(section) {
  const { doc } = useInvite()
  const main = mainDate(doc)
  const { date, time } = section.content
  const target = date ? parseDateTime(date, time) : parseDateTime(main.date, main.time)
  const now = useNow(Boolean(target))
  const left = target ? Math.max(0, target.getTime() - now) : 0
  return {
    days: two(Math.floor(left / 86400000)),
    hours: two(Math.floor(left / 3600000) % 24),
    minutes: two(Math.floor(left / 60000) % 60),
    seconds: two(Math.floor(left / 1000) % 60),
    done: Boolean(target) && left === 0,
  }
}

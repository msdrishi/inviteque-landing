/**
 * "preview-inviteque" watermark shown on catalog/builder previews and unpaid invites.
 * Defined once at module level so it never remounts on every template render.
 *
 * @param {boolean} show
 * @param {string}  color          text colour (template accent)
 * @param {number}  opacity        0..1
 * @param {string[]} positions     vertical positions of the three labels
 * @param {string}  widthClass     width constraint matching the template's portrait frame
 * @param {number}  fontSize       px
 * @param {string}  tracking       letter-spacing
 */
export default function PreviewWatermark({
  show,
  color = '#731924',
  opacity = 0.28,
  positions = ['8%', '50%', '92%'],
  widthClass = 'max-w-[min(100%,65svh)] min-[1025px]:max-w-[480px]',
  fontSize = 17,
  tracking = '0.2em',
}) {
  if (!show) return null
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-y-0 left-1/2 -translate-x-1/2 w-full ${widthClass} z-[100] select-none`}
      style={{ opacity }}
    >
      {positions.map((top) => (
        <span
          key={top}
          className="absolute left-1/2 -translate-x-1/2 font-medium whitespace-nowrap"
          style={{ top, color, fontSize, letterSpacing: tracking, fontFamily: "'Montserrat', sans-serif" }}
        >
          preview-inviteque
        </span>
      ))}
    </div>
  )
}

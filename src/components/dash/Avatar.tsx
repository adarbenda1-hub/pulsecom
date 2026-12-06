import type { Member } from '../../lib/types'

/** עיגול עם ראשי התיבות של המתאמן. בלי תמונות ובלי פרצופים */
export default function Avatar({ member, size = 36 }: { member: Member; size?: number }) {
  const initials = `${member.firstName.charAt(0)}${member.lastInitial.charAt(0)}`
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full border border-line bg-surface-2 font-title text-chalk"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.5) }}
    >
      {initials}
    </span>
  )
}

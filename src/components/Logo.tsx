import { FAV, FOOT_T, MARK, WORDMARK } from './logoData'

export type LogoVariant = 'wordmark' | 'badge'

/**
 * הלוגו של PulseCom. הכול נתיבים מתומרים מתוך Bungee, כך שהלוגו לא תלוי בטעינת פונטים.
 * הגזע והרגל של ה-L נשארים בדיו, והדופק בצבע ההדגשה.
 */
export default function Logo({
  variant = 'wordmark',
  className = '',
}: {
  variant?: LogoVariant
  className?: string
}) {
  if (variant === 'badge') {
    // מדבקה עגולה: סימן ה-L עם הדופק, על שוליים לבנים וצל מוזז
    const R = 1450
    const cx = MARK.width / 2
    const cy = MARK.height / 2
    return (
      <svg role="img" aria-label="PulseCom" viewBox={`${cx - R - 150} ${cy - R - 150} ${2 * R + 300} ${2 * R + 300}`} className={className}>
        <circle cx={cx + 110} cy={cy + 110} r={R} fill="var(--ink)" />
        <circle cx={cx} cy={cy} r={R} fill="#FFFDF8" />
        <Mark data={MARK} x={cx - MARK.width / 2} y={cy - MARK.height / 2} />
      </svg>
    )
  }

  const pad = 60
  return (
    <svg
      role="img"
      aria-label="PulseCom"
      viewBox={`${-pad} ${-pad} ${WORDMARK.width + pad * 2} ${WORDMARK.height + pad * 2}`}
      className={className}
    >
      <path d={WORDMARK.letters} fill="var(--ink)" />
      <rect x={WORDMARK.stem.x} y={WORDMARK.stem.y} width={WORDMARK.stem.w} height={WORDMARK.stem.h} fill="var(--ink)" />
      <path d={WORDMARK.foot} fill="none" stroke="var(--tomato)" strokeWidth={FOOT_T} strokeLinejoin="miter" strokeLinecap="butt" />
    </svg>
  )
}

function Mark({ data, x, y }: { data: { stem: { x: number; y: number; w: number; h: number }; foot: string }; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={data.stem.x} y={data.stem.y} width={data.stem.w} height={data.stem.h} fill="var(--ink)" />
      <path d={data.foot} fill="none" stroke="var(--tomato)" strokeWidth={FOOT_T} strokeLinejoin="miter" strokeLinecap="butt" />
    </g>
  )
}

/** סימן ה-L בלבד, לאייקון ולמקומות צרים (ריבוע, בלי חיתוך) */
export function LogoMark({ className = '' }: { className?: string }) {
  const cy = MARK.height / 2
  return (
    <svg role="img" aria-label="PulseCom" viewBox={`0 ${cy - FAV.width / 2} ${FAV.width} ${FAV.width}`} className={className}>
      <rect x={0} y={0} width={227} height={MARK.stem.h} fill="var(--ink)" />
      <path d={FAV.foot} fill="none" stroke="var(--tomato)" strokeWidth={FOOT_T} strokeLinejoin="miter" strokeLinecap="butt" />
    </svg>
  )
}

import { MARK, WORDMARK } from './logoData'

export type LogoVariant = 'wordmark' | 'badge'

/**
 * הלוגו של PulseCom. כל הצורות נתיבים מתומרים מתוך Bungee (ראו scripts/gen-logo.py),
 * כך שהלוגו לא תלוי בטעינת פונטים. ה-L והקו בדיו, והפעימה בעגבנייה.
 */
export default function Logo({ variant = 'wordmark', className = '' }: { variant?: LogoVariant; className?: string }) {
  if (variant === 'badge') {
    // מדבקה עגולה: הסימן בתוך העיגול, בגובה 60% מהקוטר, במרכז. שוליים לבנים וצל מוזז
    const D = 1900
    const R = D / 2
    const k = (0.6 * D) / MARK.height
    const tx = D / 2 - (MARK.width * k) / 2
    const ty = D / 2 - (MARK.height * k) / 2
    return (
      <svg role="img" aria-label="PulseCom" viewBox={`-150 -150 ${D + 300} ${D + 300}`} className={className}>
        <circle cx={R + 110} cy={R + 110} r={R} fill="var(--ink)" />
        <circle cx={R} cy={R} r={R} fill="#FFFDF8" />
        <g transform={`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k.toFixed(4)})`}>
          <rect x={MARK.stem.x} y={MARK.stem.y} width={MARK.stem.w} height={MARK.stem.h} fill="var(--ink)" />
          <rect x={MARK.foot.x} y={MARK.foot.y} width={MARK.foot.w} height={MARK.foot.h} fill="var(--ink)" />
          <path d={MARK.pulse} fill="none" stroke="var(--tomato)" strokeWidth={MARK.pulseT} strokeLinejoin="round" />
        </g>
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
      <rect x={WORDMARK.foot.x} y={WORDMARK.foot.y} width={WORDMARK.foot.w} height={WORDMARK.foot.h} fill="var(--ink)" />
      <path d={WORDMARK.lineInk} fill="none" stroke="var(--ink)" strokeWidth={WORDMARK.lineT} strokeLinecap="butt" />
      <path d={WORDMARK.pulse} fill="none" stroke="var(--tomato)" strokeWidth={WORDMARK.pulseT} strokeLinejoin="round" />
    </svg>
  )
}

/** סימן לאייקון: ריבוע עגבנייה מעוגל, והסימן בנייר (כמו ה-favicon) */
export function LogoMark({ className = '' }: { className?: string }) {
  const TILE = 1600
  const k = (0.7 * TILE) / MARK.height
  const tx = TILE / 2 - (MARK.width * k) / 2
  const ty = TILE / 2 - (MARK.height * k) / 2
  return (
    <svg role="img" aria-label="PulseCom" viewBox={`0 0 ${TILE} ${TILE}`} className={className}>
      <rect width={TILE} height={TILE} rx={300} fill="var(--tomato)" />
      <g transform={`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k.toFixed(4)})`}>
        <rect x={MARK.stem.x} y={MARK.stem.y} width={MARK.stem.w} height={MARK.stem.h} fill="var(--paper)" />
        <rect x={MARK.foot.x} y={MARK.foot.y} width={MARK.foot.w} height={MARK.foot.h} fill="var(--paper)" />
        <path d={MARK.pulse} fill="none" stroke="var(--paper)" strokeWidth={MARK.pulseT} strokeLinejoin="round" />
      </g>
    </svg>
  )
}

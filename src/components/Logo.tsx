import { L_ALONE, STROKE_W, WORDMARK } from './logoData'

/**
 * הלוגו של PulseCom. ה-L היא הדופק: קו אחד רציף בעובי הגזעים של Bungee,
 * בלי מילוי ובלי הרמת עט. כל הצורות נתיבים מתומרים (ראו scripts/gen-logo.py).
 */
export type LColor = 'ink' | 'tomato'

const L_STYLE = {
  fill: 'none',
  strokeWidth: STROKE_W,
  strokeLinejoin: 'miter' as const,
  strokeMiterlimit: 10,
  strokeLinecap: 'butt' as const,
}

/** המילה המלאה. ה-L בצבע אחד, והאותיות בדיו */
export default function Logo({ lColor = 'ink', className = '' }: { lColor?: LColor; className?: string }) {
  const pad = 60
  return (
    <svg
      role="img"
      aria-label="PulseCom"
      viewBox={`${-pad} ${-pad} ${WORDMARK.width + pad * 2} ${WORDMARK.height + pad * 2}`}
      className={className}
    >
      <path d={WORDMARK.letters} fill="var(--ink)" />
      <path d={WORDMARK.l} stroke={lColor === 'ink' ? 'var(--ink)' : 'var(--tomato)'} {...L_STYLE} />
    </svg>
  )
}

/** מדבקה עגולה לבנה, עם ה-L בדיו בגובה 60% מהקוטר, במרכז, וצל מוזז */
export function LogoBadge({ className = '' }: { className?: string }) {
  const D = 1900
  const R = D / 2
  const k = (0.6 * D) / L_ALONE.height
  const tx = R - (L_ALONE.width * k) / 2
  const ty = R - (L_ALONE.height * k) / 2
  return (
    <svg role="img" aria-label="PulseCom" viewBox={`-150 -150 ${D + 300} ${D + 300}`} className={className}>
      <circle cx={R + 110} cy={R + 110} r={R} fill="var(--ink)" />
      <circle cx={R} cy={R} r={R} fill="#FFFDF8" />
      <g transform={`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k.toFixed(4)})`}>
        <path d={L_ALONE.d} stroke="var(--ink)" {...L_STYLE} />
      </g>
    </svg>
  )
}

/** אייקון: אותה L בנייר על ריבוע עגבנייה מעוגל (כמו ה-favicon) */
export function LogoIcon({ className = '' }: { className?: string }) {
  const T = 1600
  const k = (0.7 * T) / L_ALONE.height
  const tx = (T - L_ALONE.width * k) / 2
  const ty = (T - L_ALONE.height * k) / 2
  return (
    <svg role="img" aria-label="PulseCom" viewBox={`0 0 ${T} ${T}`} className={className}>
      <rect width={T} height={T} rx={300} fill="var(--tomato)" />
      <g transform={`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k.toFixed(4)})`}>
        <path d={L_ALONE.d} stroke="var(--paper)" {...L_STYLE} />
      </g>
    </svg>
  )
}

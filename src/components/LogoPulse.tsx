import { VARIANTS, type Part } from './logoPulseData'

export type VariantId = 'a' | 'b' | 'c'
/** ink: אותיות כהות על נייר. paper: אותיות בהירות על כהה או תמונה */
export type Tone = 'ink' | 'paper'

function colorOf(role: Part['role'], tone: Tone, accent: boolean): string {
  const base = tone === 'paper' ? 'var(--paper)' : 'var(--ink)'
  if (role === 'accent') return accent ? 'var(--tomato)' : base
  if (role === 'paper') return 'var(--paper)'
  return base
}

function Parts({ parts, tone, accent }: { parts: Part[]; tone: Tone; accent: boolean }) {
  return (
    <>
      {parts.map((p, i) =>
        p.kind === 'fill' ? (
          <path key={i} d={p.d} fill={colorOf(p.role, tone, accent)} />
        ) : (
          <path
            key={i}
            d={p.d}
            fill="none"
            stroke={colorOf(p.role, tone, accent)}
            strokeWidth={p.w}
            strokeLinejoin="miter"
            strokeMiterlimit={30}
            strokeLinecap="butt"
          />
        ),
      )}
    </>
  )
}

/** הלוגו של גרסה אחת. accent=true מצבע את הדופק בעגבנייה */
export function WordmarkPulse({
  id,
  tone = 'ink',
  accent = true,
  className = '',
}: {
  id: VariantId
  tone?: Tone
  accent?: boolean
  className?: string
}) {
  const v = VARIANTS.find((x) => x.id === id)!
  const [x, y, w, h] = v.box
  return (
    <svg role="img" aria-label="PulseCom" viewBox={`${x} ${y} ${w} ${h}`} className={className}>
      <Parts parts={v.parts} tone={tone} accent={accent} />
    </svg>
  )
}

/** אייקון משותף: קו הדופק על ריבוע עגבנייה מעוגל, כמעט מקצה לקצה */
export function IconPulse({ id = 'a', className = '' }: { id?: VariantId; className?: string }) {
  const v = VARIANTS.find((x) => x.id === id)!
  const T = 1600
  const [x, y, w, h] = v.icon.box
  const s = Math.min((0.78 * T) / w, (0.78 * T) / h)
  const tx = (T - w * s) / 2 - x * s
  const ty = (T - h * s) / 2 - y * s
  return (
    <svg role="img" aria-label="PulseCom" viewBox={`0 0 ${T} ${T}`} className={className}>
      <rect width={T} height={T} rx={300} fill="var(--tomato)" />
      <g transform={`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(4)})`}>
        <Parts parts={v.icon.parts} tone="paper" accent={false} />
      </g>
    </svg>
  )
}

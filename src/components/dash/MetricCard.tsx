import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { weekDelta } from '../../lib/dashboard'
import { useCountUp } from '../../lib/useCountUp'

/** קו מגמה קטן: 8 שבועות, מהישן לחדש. הנקודה האחרונה בהדגשה */
export function Sparkline({ series, featured = false }: { series: number[]; featured?: boolean }) {
  const W = 96
  const H = 32
  const max = Math.max(1, ...series)
  const step = W / (series.length - 1)
  const pts = series.map((v, i) => [i * step, H - 4 - (v / max) * (H - 8)] as const)
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const [lx, ly] = pts[pts.length - 1]
  const color = featured ? 'var(--accent)' : 'var(--chalk-dim)'
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden className="overflow-visible">
      <polyline points={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lx} cy={ly} r={3.5} fill={color} />
    </svg>
  )
}

export function Delta({ series }: { series: number[] }) {
  const d = weekDelta(series)
  if (d === null) return <span className="text-[13px] text-chalk-dim">אין השוואה לשבוע קודם</span>
  const Icon = d >= 0 ? ArrowUpRight : ArrowDownRight
  return (
    <span className="inline-flex items-center gap-1 text-[13px] text-chalk-dim">
      <Icon size={16} strokeWidth={2} aria-hidden />
      {d > 0 ? '+' : ''}
      {d}% מול השבוע הקודם
    </span>
  )
}

export default function MetricCard({
  label,
  value,
  suffix = '',
  series,
  featured = false,
}: {
  label: string
  value: number
  suffix?: string
  series: number[]
  featured?: boolean
}) {
  const shown = useCountUp(value)
  return (
    <div className={`flex flex-col gap-3 bg-surface p-5 ${featured ? 'border-t-2 border-accent' : 'border-t border-line'}`}>
      <span className="text-[13px] tracking-[0.04em] text-chalk-dim">{label}</span>
      <div className="flex items-end justify-between gap-2">
        <span className={`font-num text-[64px] leading-none ${featured ? 'text-accent-text' : 'text-chalk'}`}>
          {shown}
          {suffix}
        </span>
        <Sparkline series={series} featured={featured} />
      </div>
      <Delta series={series} />
    </div>
  )
}

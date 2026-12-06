import { useState } from 'react'
import { weekBounds, WEEKS } from '../../lib/dashboard'

const fmt = (t: number) => new Date(t).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' })

/**
 * עמודות שבועיות. השבוע החדש משמאל (כמקובל בעברית), השבוע הנוכחי בהדגשה,
 * והקו המקווקו הוא הממוצע. פרטים בעברית מופיעים במעבר עכבר או בלחיצה.
 */
export default function WeeklyBars({ series, nowMs }: { series: number[]; nowMs: number }) {
  const [active, setActive] = useState<number | null>(null)
  const W = 640
  const H = 200
  const PAD_TOP = 24
  const PAD_BOTTOM = 28
  const max = Math.max(1, ...series)
  const avg = series.reduce((a, b) => a + b, 0) / series.length
  const slot = W / WEEKS
  const barW = slot * 0.56
  const innerH = H - PAD_TOP - PAD_BOTTOM
  const yOf = (v: number) => PAD_TOP + innerH - (v / max) * innerH
  // האינדקס i בתצוגה הוא השבוע i מהחדש לישן, כלומר מיקום מתחילת הציר משמאל
  const ordered = series.map((v, idx) => ({ v, idx })).reverse()

  return (
    // במסכים צרים הגרף נגלל לצדדים, כדי שהתוויות יישארו קריאות
    <div className="relative overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full min-w-[560px] md:min-w-0" role="img" aria-label="שיתופים לפי שבוע, 8 שבועות אחרונים">
        {/* קווי רשת עדינים */}
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={0} x2={W} y1={PAD_TOP + innerH * f} y2={PAD_TOP + innerH * f} stroke="var(--line)" strokeWidth={1} />
        ))}
        {ordered.map(({ v, idx }, pos) => {
          const isCurrent = idx === WEEKS - 1
          const x = pos * slot + (slot - barW) / 2
          const y = yOf(v)
          const { from, to } = weekBounds(nowMs, idx)
          return (
            <g
              key={idx}
              onMouseEnter={() => setActive(idx)}
              onMouseLeave={() => setActive(null)}
              onClick={() => setActive(active === idx ? null : idx)}
            >
              <rect
                className="anim-bar"
                style={{ ['--d' as string]: `${pos * 40}ms` }}
                x={x}
                y={y}
                width={barW}
                height={Math.max(0, PAD_TOP + innerH - y)}
                fill={isCurrent ? 'var(--accent)' : 'var(--chalk-dim)'}
                opacity={isCurrent ? 1 : 0.35}
              />
              <text x={x + barW / 2} y={y - 6} textAnchor="middle" className="font-num" fill={isCurrent ? 'var(--accent-text)' : 'var(--chalk-dim)'} fontSize={18}>
                {v}
              </text>
              <text x={x + barW / 2} y={H - 6} textAnchor="middle" fill="var(--chalk-dim)" fontSize={12}>
                {fmt(from)}–{fmt(to - 1)}
              </text>
              <rect x={pos * slot} y={0} width={slot} height={H} fill="transparent" />
              <title>{`${fmt(from)}–${fmt(to - 1)}: ${v} שיתופים`}</title>
              {active === idx && (
                <text x={x + barW / 2} y={12} textAnchor="middle" fill="var(--chalk)" fontSize={13}>
                  {`${fmt(from)}–${fmt(to - 1)}: ${v} שיתופים`}
                </text>
              )}
            </g>
          )
        })}
        {/* הממוצע: קו מקווקו */}
        <line x1={0} x2={W} y1={yOf(avg)} y2={yOf(avg)} stroke="var(--chalk)" strokeWidth={1.5} strokeDasharray="6 5" />
        <text x={4} y={yOf(avg) - 6} textAnchor="start" fill="var(--chalk)" fontSize={12}>
          ממוצע {avg.toFixed(1)}
        </text>
      </svg>
    </div>
  )
}

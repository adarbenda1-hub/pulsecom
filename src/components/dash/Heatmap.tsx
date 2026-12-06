import { useState } from 'react'

const DAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳']
const DAYS_FULL = ['יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'שבת']
const HOURS = Array.from({ length: 16 }, (_, i) => i + 6)

/**
 * מפת חום: מאילו שיעורים יוצאים הכי הרבה שיתופים. שורות לפי שעת שיעור, עמודות לפי יום.
 * הצבע כתום לפי עוצמה. במגע או במעבר עכבר מופיע פירוט בעברית.
 */
export default function Heatmap({ heat, max }: { heat: number[][]; max: number }) {
  const [sel, setSel] = useState<{ row: number; col: number } | null>(null)
  const info = sel
    ? `${DAYS_FULL[sel.col]}, ${String(HOURS[sel.row]).padStart(2, '0')}:00: ${heat[sel.row][sel.col]} שיתופים`
    : 'לחצי על תא כדי לראות כמה שיתופים יצאו מהשיעור הזה'

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-[52px_repeat(7,minmax(0,1fr))] gap-[3px]" role="grid" aria-label="שיתופים לפי יום ושעת שיעור">
        <span />
        {DAYS.map((d) => (
          <span key={d} className="pb-1 text-center text-[12px] text-chalk-dim">{d}</span>
        ))}
        {HOURS.map((h, row) => (
          <div key={h} className="contents">
            <span className="flex items-center text-[12px] text-chalk-dim">{String(h).padStart(2, '0')}:00</span>
            {DAYS.map((_, col) => {
              const v = heat[row][col]
              const isSel = sel?.row === row && sel?.col === col
              return (
                <button
                  key={col}
                  type="button"
                  onMouseEnter={() => setSel({ row, col })}
                  onClick={() => setSel({ row, col })}
                  title={`${DAYS_FULL[col]}, ${String(h).padStart(2, '0')}:00: ${v} שיתופים`}
                  aria-label={`${DAYS_FULL[col]}, ${String(h).padStart(2, '0')}:00: ${v} שיתופים`}
                  className={`h-[22px] min-w-0 rounded-[2px] ${isSel ? 'outline outline-2 outline-chalk' : ''}`}
                  style={{
                    background: v === 0 || max === 0 ? 'var(--surface-2)' : 'var(--accent)',
                    opacity: v === 0 || max === 0 ? 1 : 0.22 + 0.78 * (v / max),
                  }}
                />
              )
            })}
          </div>
        ))}
      </div>
      <p role="status" className="min-h-[20px] text-[14px] text-chalk">{info}</p>
    </div>
  )
}

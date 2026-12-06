/** משפך: שלושה פסים שמתקצרים, עם אחוז המרה בין השלבים. ההדגשה על הלידים, התוצאה הסופית */
export default function Funnel({ shares, visits, leads }: { shares: number; visits: number; leads: number }) {
  const stages = [
    { label: 'שיתופים', value: shares, accent: false },
    { label: 'כניסות לקישור', value: visits, accent: false },
    { label: 'לידים', value: leads, accent: true },
  ]
  const pct = (a: number, b: number) => (b === 0 ? '—' : `${Math.round((a / b) * 100)}%`)
  return (
    <div className="flex flex-col gap-2">
      {stages.map((s, i) => {
        const width = shares === 0 ? 0 : Math.max(4, Math.round((s.value / shares) * 100))
        const delay = `${i * 150}ms`
        return (
          <div key={s.label} className="flex flex-col gap-2">
            {i > 0 && (
              <span className="text-[13px] text-chalk-dim">
                ↓ המרה: {pct(s.value, stages[i - 1].value)}
              </span>
            )}
            <div className="flex items-center gap-4">
              <span className="w-[110px] shrink-0 text-[14px] text-chalk-dim">{s.label}</span>
              <div className="relative h-[40px] flex-1 bg-surface-2">
                <div
                  className={`anim-fill h-full ${s.accent ? 'bg-accent' : 'bg-chalk-dim/40'}`}
                  style={{ width: `${width}%`, marginInlineStart: 'auto', ['--d' as string]: delay }}
                />
              </div>
              <span className={`font-num w-[60px] shrink-0 text-left text-[32px] leading-none ${s.accent ? 'text-accent-text' : 'text-chalk'}`}>
                {s.value}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

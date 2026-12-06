import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Sunrise } from 'lucide-react'

/** הכתובת של נכסי המותג (הלוגואים והאייקון), יחסית כדי לעבוד גם ב-GitHub Pages */
export const BRAND = `${import.meta.env.BASE_URL}brand/assets/Logos`

/** הלוגו המלא, בגרסת נייר או לילה לפי ערכת הנושא. ההחלפה נעשית ב-CSS */
export function BrandLogo({ className = '' }: { className?: string }) {
  return (
    <>
      <img src={`${BRAND}/pulsecom-logo-paper.svg`} alt="PulseCom" className={`rt-logo-paper ${className}`} />
      <img src={`${BRAND}/pulsecom-logo-night.svg`} alt="PulseCom" className={`rt-logo-night ${className}`} />
    </>
  )
}

/** כרטיסייה מנוקבת: כל אימון הוא חור ניקוב שנקרע בזה אחר זה */
export function PunchCard({
  count,
  total = 20,
  label,
  title,
  line,
  tag,
}: {
  count: number
  total?: number
  label: string
  title: string
  line: string
  tag?: string
}) {
  return (
    <div className="rt-punch" role="img" aria-label={`${count} אימונים מתוך ${total} בכרטיסייה. ${title}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-sticker text-[13px] text-ink-soft">{label}</div>
          <div className="font-title mt-0.5 text-[28px] leading-[1.1]">{title}</div>
        </div>
        <div className="font-num text-[72px] leading-[0.9] text-tomato [text-shadow:3px_3px_0_var(--ink)]" dir="ltr">
          {count}
          <small className="text-[28px] text-ink [text-shadow:none]">/{total}</small>
        </div>
      </div>
      <div className="rt-holes">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} aria-hidden className={`rt-punch-hole${i < count ? ' on' : ''}`} style={{ animationDelay: `${i * 70}ms` }}>
            {i + 1}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-[17px] font-medium">{line}</span>
        {tag && <span className="rt-tag">{tag}</span>}
      </div>
    </div>
  )
}

export type TicketItem = { key: string; label: string; value: string; sub: string; code: string; best?: boolean }

/** כרטיסי כניסה קרועים: הכי שלך מקבל חותמת */
export function EntryTickets({ items, label }: { items: TicketItem[]; label: string }) {
  const best = items.find((i) => i.best)
  return (
    <div className="rt-tickets" role="img" aria-label={`${label}. ${items.map((i) => `${i.label} ${i.value}`).join(', ')}.${best ? ` ${best.label} הכי שלך.` : ''}`}>
      {items.map((t) => (
        <div key={t.key} className={`rt-ticket-wrap${t.best ? ' best' : ''}`}>
          {t.best && <div className="rt-stamp">הכי<br />שלך</div>}
          <div className="rt-ticket">
            <div className="rt-ticket-k">{t.label}</div>
            <div className="rt-ticket-n">{t.value}</div>
            <div className="rt-ticket-s">{t.sub}</div>
            <div className="rt-perf" />
            <div className="rt-code">{t.code}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

/** פאץ' רקום עם תפר מקווקו */
export function Patch({
  tone,
  title,
  sub,
  icon,
}: {
  tone: 'marigold' | 'pool' | 'tomato'
  title: string
  sub?: string
  icon?: ReactNode
}) {
  return (
    <div className={`rt-patch ${tone}`} role="img" aria-label={`פאץ': ${title}${sub ? `, ${sub}` : ''}`}>
      <div>
        {icon ?? <Sunrise aria-hidden strokeWidth={2.2} />}
        <b>{title}</b>
        {sub && <small>{sub}</small>}
      </div>
    </div>
  )
}

/** מדליה על סרט: נדנוד אחד בכניסה */
export function Medal({ caption, sub }: { caption: string; sub?: string }) {
  return (
    <div className="grid place-items-center">
      <svg className="rt-medal" viewBox="0 0 220 260" width="200" height="236" role="img" aria-label={caption}>
        <g strokeWidth="3" strokeLinejoin="round" stroke="var(--ink)">
          <path d="M60 0h44l26 120H86z" fill="var(--pool)" />
          <path d="M68 0h12l26 120h-12z" fill="var(--marigold)" stroke="none" />
          <path d="M160 0h-44l-26 120h44z" fill="var(--tomato)" />
          <path d="M152 0h-12l-26 120h12z" fill="var(--marigold)" stroke="none" />
          <rect x="76" y="112" width="68" height="20" rx="4" fill="var(--marigold)" />
          <circle cx="110" cy="190" r="66" fill="var(--marigold)" />
          <circle cx="110" cy="190" r="52" fill="none" strokeDasharray="5 6" />
        </g>
        <text x="110" y="206" textAnchor="middle" style={{ fontFamily: 'var(--font-retro)', fontSize: 50, fill: 'var(--on-tomato)' }}>
          PR
        </text>
      </svg>
      <div className="font-title mt-1.5 text-center text-[28px]">{caption}</div>
      {sub && <div className="text-center text-[15px] text-ink-soft">{sub}</div>}
    </div>
  )
}

/** כפתור בשפת המותג: מתכווץ בלחיצה, מינימום 52px */
export function RetroButton({
  variant = 'second',
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'second' | 'sun' }) {
  return <button type="button" className={`rt-btn ${variant} ${className}`} {...rest} />
}

/** שייקר: שכבות צבע לפי יחס הסוגים, מתמלאות מלמטה למעלה */
export function Shaker({ layers, label }: { layers: { label: string; value: number; color: string }[]; label: string }) {
  const total = layers.reduce((s, l) => s + l.value, 0) || 1
  const H = 180
  let y = H
  const rects = layers.map((l, i) => {
    const h = (l.value / total) * H
    y -= h
    return { ...l, y, h, i }
  })
  return (
    <figure className="rt-shaker m-0">
      <svg className="rt-shaker-jar" viewBox="0 0 180 220" role="img" aria-label={`${label}: ${layers.map((l) => `${l.label} ${l.value}`).join(', ')}`}>
        <g>
          {rects.map((r) => (
            <rect key={r.label} className="rt-shaker-layer" style={{ ['--d' as string]: `${r.i * 120}ms` }} x="18" y={r.y + 20} width="144" height={r.h} fill={r.color} stroke="var(--ink)" strokeWidth="2.5" />
          ))}
          <rect x="14" y="20" width="152" height="184" rx="18" fill="none" stroke="var(--ink)" strokeWidth="3.5" />
          <rect x="30" y="0" width="120" height="22" rx="6" fill="var(--ink)" />
        </g>
      </svg>
      <figcaption className="flex flex-wrap justify-center gap-2 text-[13px]">
        {layers.map((l) => (
          <span key={l.label} className="inline-flex items-center gap-1.5">
            <i className="inline-block h-3 w-3 rounded-full border-2 border-ink" style={{ background: l.color }} aria-hidden />
            {l.label} <bdi>{l.value}</bdi>
          </span>
        ))}
      </figcaption>
    </figure>
  )
}

/** טריוויה בגירוד: שכבה כסופה שמגרדים (בגרירה), עם כפתור "גלו את התשובה" */
export function ScratchTrivia({ question, answer }: { question: string; answer: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [revealed, setRevealed] = useState(false)
  const drawing = useRef(false)

  useEffect(() => {
    const c = canvasRef.current
    if (!c || revealed) return
    const ctx = c.getContext('2d')!
    const dpr = window.devicePixelRatio || 1
    const { width, height } = c.getBoundingClientRect()
    c.width = width * dpr
    c.height = height * dpr
    ctx.scale(dpr, dpr)
    ctx.fillStyle = '#b8b5ad'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = 'rgba(246,238,223,0.35)'
    for (let x = 0; x < width; x += 10) ctx.fillRect(x, 0, 1, height)
  }, [revealed])

  function scratch(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || !canvasRef.current) return
    const c = canvasRef.current
    const ctx = c.getContext('2d')!
    const r = c.getBoundingClientRect()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(e.clientX - r.left, e.clientY - r.top, 16, 0, Math.PI * 2)
    ctx.fill()
  }

  return (
    <div className="rt-scratch" role="group" aria-label="טריוויה בגירוד">
      <p className="font-title m-0 text-[22px]">{question}</p>
      <div className="rt-scratch-area">
        <div className="rt-scratch-answer" aria-live="polite" style={{ position: 'relative' }}>
          {revealed ? answer : ''}
        </div>
        {!revealed && (
          <canvas
            ref={canvasRef}
            className="rt-scratch-canvas"
            aria-hidden
            onPointerDown={(e) => {
              drawing.current = true
              scratch(e)
            }}
            onPointerMove={scratch}
            onPointerUp={() => (drawing.current = false)}
            onPointerLeave={() => (drawing.current = false)}
          />
        )}
      </div>
      <RetroButton variant="sun" onClick={() => setRevealed(true)} disabled={revealed}>
        {revealed ? 'התשובה למעלה' : 'גלו את התשובה'}
      </RetroButton>
    </div>
  )
}

/** פולרואיד עם סלוטייפ וכיתוב בכתב יד */
export function Polaroid({ caption, children }: { caption: string; children?: ReactNode }) {
  return (
    <figure className="rt-polaroid m-0" aria-label={caption}>
      <span className="rt-tape" aria-hidden />
      <div className="rt-polaroid-photo">{children}</div>
      <figcaption className="rt-polaroid-caption">{caption}</figcaption>
    </figure>
  )
}

/** לוח WOD: גיר לבן על לוח ירוק-שחור, נכתב שורה אחרי שורה */
export function WodBoard({ title, lines }: { title: string; lines: string[] }) {
  return (
    <section className="rt-wod" aria-label={`${title}: ${lines.join(', ')}`}>
      <h3>{title}</h3>
      {lines.map((l, i) => (
        <p key={i} className="rt-write" style={{ ['--d' as string]: `${i * 140}ms` }}>
          {l}
        </p>
      ))}
    </section>
  )
}

import { useState } from 'react'
import { waLink } from '../../lib/whatsapp'
import { LEAD_STAGE_LABEL, type Lead, type LeadStage } from '../../lib/types'

const BTN = 'min-h-[44px] border border-line px-4 text-[14px] text-chalk hover:bg-surface-2'

/**
 * הודעה עם טיוטה שניתנת לעריכה. הכפתור רק פותח וואטסאפ עם הטקסט:
 * שום דבר לא נשלח מעצמו, והשליחה נעשית ידנית בוואטסאפ.
 */
export function MessageAction({
  label,
  draft,
  phone,
  sendLabel = 'פתחי בוואטסאפ',
}: {
  label: string
  draft: string
  phone?: string
  sendLabel?: string
}) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState(draft)
  return (
    <div className="flex w-full flex-col gap-3">
      <button type="button" className={`${BTN} self-start`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {label}
      </button>
      {open && (
        <div className="anim-fade flex flex-col gap-3 border-l-2 border-accent bg-surface-2 p-4">
          <label className="flex flex-col gap-2 text-[13px] text-chalk-dim">
            הטיוטה (אפשר לערוך)
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              className="w-full resize-y border-b border-line bg-transparent py-2 text-[15px] text-chalk focus:border-accent focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={waLink(text, phone)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center bg-accent px-4 text-[15px] font-bold text-accent-ink no-underline hover:brightness-95"
            >
              {sendLabel}
            </a>
            <span className="text-[13px] text-chalk-dim">השליחה נעשית ידנית בוואטסאפ.</span>
          </div>
        </div>
      )}
    </div>
  )
}

/** פעולות על ליד: וואטסאפ, התקשרות, ושינוי שלב */
export function LeadActions({ lead, onChange, welcome }: { lead: Lead; onChange: (stage: LeadStage) => void; welcome: string }) {
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <a href={waLink(welcome, lead.phone)} target="_blank" rel="noreferrer" className={`${BTN} inline-flex items-center no-underline`}>
          וואטסאפ
        </a>
        <a href={`tel:${lead.phone.replace(/\s|-/g, '')}`} className={`${BTN} inline-flex items-center no-underline`}>
          התקשרי
        </a>
        <label className="flex items-center gap-2 text-[13px] text-chalk-dim">
          שלב
          <select
            value={lead.stage ?? 'new'}
            onChange={(e) => onChange(e.target.value as LeadStage)}
            className="min-h-[44px] border-b border-line bg-transparent px-2 text-[14px] text-chalk focus:border-accent focus:outline-none"
          >
            {(Object.keys(LEAD_STAGE_LABEL) as LeadStage[]).map((s) => (
              <option key={s} value={s} className="bg-surface">
                {LEAD_STAGE_LABEL[s]}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}

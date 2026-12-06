import type { ButtonHTMLAttributes, ReactNode } from 'react'
import type { MemberStatus } from '../lib/types'

const BUTTON_BASE =
  'inline-flex min-h-[56px] items-center justify-center rounded-[2px] px-5 text-[17px] font-bold select-none active:translate-y-px active:brightness-[0.92] disabled:opacity-50'

export function buttonClass(variant: 'primary' | 'secondary' = 'primary', block = false): string {
  const v =
    variant === 'primary'
      ? 'bg-accent text-accent-ink hover:brightness-95'
      : 'border border-line bg-transparent text-chalk hover:bg-surface-2'
  return `${BUTTON_BASE} ${v} ${block ? 'w-full' : ''}`
}

export function Button({
  variant = 'primary',
  block = false,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary'; block?: boolean }) {
  return <button type="button" {...props} className={`${buttonClass(variant, block)} ${className}`} />
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[2px] border border-line bg-surface p-5 ${className}`}>{children}</div>
}

/** תא סטטיסטיקה: תווית קטנה למעלה, מספר גדול למטה. קו עליון בצבע הדגשה רק בתא החשוב */
export function Stat({
  label,
  value,
  hint,
  featured = false,
}: {
  label: string
  value: string
  hint?: string
  featured?: boolean
}) {
  return (
    <div
      className={`flex flex-col gap-3 rounded-[2px] border border-line bg-surface p-5 ${
        featured ? 'border-t-2 border-t-accent' : ''
      }`}
    >
      <span className="text-[13px] font-medium tracking-[0.04em] text-chalk-dim">{label}</span>
      <span className="font-num text-[44px] text-chalk">{value}</span>
      {hint && <span className="text-sm text-chalk-dim">{hint}</span>}
    </div>
  )
}

type TagKind = 'shared' | 'stopped' | 'warn' | 'plain'

const TAG_CLASS: Record<TagKind, string> = {
  shared: 'border border-chalk-dim text-chalk-dim',
  stopped: 'border border-accent text-accent-text',
  warn: 'bg-warn text-accent-ink',
  plain: 'border border-line text-chalk',
}

/** תג סטטוס: "שיתף" במסגרת אפורה, "הפסיק לשתף" במסגרת כתומה, ו"במילואים" או "בפציעה" על צהוב */
export function StatusTag({ kind, children }: { kind: TagKind; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-[12px] font-medium ${TAG_CLASS[kind]}`}>
      {children}
    </span>
  )
}

export function memberStatusTag(status: MemberStatus | undefined, label: Record<MemberStatus, string>) {
  if (!status) return null
  const kind: TagKind = status === 'reserve' || status === 'injured' ? 'warn' : 'plain'
  return <StatusTag kind={kind}>{label[status]}</StatusTag>
}

export function Field({
  label,
  ...input
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[13px] text-chalk-dim">{label}</span>
      <input {...input} className={`field ${input.className ?? ''}`} />
    </label>
  )
}

/** סוגרי פינה סביב תוכן, כמו סימון רצפה */
export function Corners({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      {children}
      <span className="corner tl" aria-hidden />
      <span className="corner tr" aria-hidden />
      <span className="corner bl" aria-hidden />
      <span className="corner br" aria-hidden />
    </div>
  )
}

export function WarnStripe({ className = '' }: { className?: string }) {
  return <div className={`warn-stripe ${className}`} aria-hidden />
}

/** מספור בסגנון סטנסיל: "01 / 04" */
export function SectionNum({ n, total }: { n: number; total: number }) {
  const pad = (x: number) => String(x).padStart(2, '0')
  return (
    <span className="font-num text-[15px] tracking-[0.06em] text-chalk-dim">
      {pad(n)} / {pad(total)}
    </span>
  )
}

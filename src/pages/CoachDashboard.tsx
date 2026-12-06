import { useMemo, useState, type ReactNode } from 'react'
import { Button, SectionNum, Stat, WarnStripe } from '../components/ui'
import studio from '../config/studio.json'
import { now } from '../lib/clock'
import { displayName, formatDate } from '../lib/display'
import {
  leadsInRange,
  monthRange,
  shareRateFirstMonth,
  sharersInRange,
  isOnBreak,
  stoppedSharing,
} from '../lib/metrics'
import { getState, resolveOffer } from '../lib/store'
import { insightSentence, weekCounts } from '../lib/insight'
import { STATUS_LABEL, type OfferType } from '../lib/types'

const OFFER_LABEL: Record<OfferType, string> = {
  praise: 'פרגון לחוזר',
  personal: 'הודעה אישית',
  thanks: 'תודה למפנה',
}

function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function monthOptions(anchor: Date): Array<{ value: string; label: string }> {
  const out = []
  for (let i = 0; i < 3; i++) {
    const d = new Date(anchor.getFullYear(), anchor.getMonth() - i, 1)
    out.push({
      value: monthKey(d),
      label: d.toLocaleDateString('he-IL', { month: 'long', year: 'numeric' }),
    })
  }
  return out
}

/** מקטע עם כותרת Karantina ומספור סטנסיל: "01 / 05" */
function Section({ n, total, title, children }: { n: number; total: number; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <header className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
        <h2 className="font-title text-[32px] leading-[0.95] text-chalk">{title}</h2>
        <SectionNum n={n} total={total} />
      </header>
      {children}
    </section>
  )
}

/** שורת טבלה: בלי כרטיסים בתוך כרטיסים */
function Row({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[52px] items-center justify-between gap-4 border-b border-line py-3 text-[15px]">
      {children}
    </div>
  )
}

const TOTAL_SECTIONS = 5

export default function CoachDashboard() {
  const [, setVersion] = useState(0)
  const { members, workouts, shares, leads, offers } = getState()
  const pendingOffers = offers.filter((o) => o.status === 'pending')

  function decide(id: string, status: 'approved' | 'skipped') {
    resolveOffer(id, status)
    setVersion((v) => v + 1)
  }

  // החודש שמוצג: זה של הפעילות האחרונה בנתונים, כדי שהלוח לא יופיע ריק
  const anchor = useMemo(() => {
    const sharesTimes = shares.map((s) => Date.parse(s.date))
    const leadTimes = leads.map((l) => Date.parse(l.date))
    const times = sharesTimes.length ? sharesTimes : leadTimes
    return new Date(times.length ? Math.max(...times) : now())
  }, [shares, leads])
  const options = useMemo(() => monthOptions(anchor), [anchor])
  const [month, setMonth] = useState(options[0].value)

  const { from, to } = monthRange(month)
  // לא מציגים עתיד: סוף החודש או הרגע הנוכחי, המוקדם מביניהם
  const endMs = Math.min(to, now())

  const kpi = shareRateFirstMonth(members, workouts, shares)
  const sharedIds = sharersInRange(shares, from, to)
  const sharedNow = members.filter((m) => sharedIds.has(m.id))
  const stopped = stoppedSharing(members, shares, endMs)
  const fromLinks = leadsInRange(leads, from, to)
  const onBreak = members.filter(isOnBreak)

  const lastShareOf = (id: string) => {
    const ts = shares.filter((s) => s.memberId === id && Date.parse(s.date) >= from && Date.parse(s.date) < to)
    return ts.sort((a, b) => b.date.localeCompare(a.date))[0]?.date
  }
  const lastShareEver = (id: string) => {
    const ts = shares.filter((s) => s.memberId === id)
    return ts.sort((a, b) => b.date.localeCompare(a.date))[0]?.date
  }

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-5">
        <WarnStripe className="h-2" />
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-2">
            <span className="text-[13px] tracking-[0.04em] text-chalk-dim">{studio.name} · לוח בקרה</span>
            <h1 className="font-title text-[56px] leading-[0.95] text-chalk">שיתוף בחודש הראשון</h1>
            <p className="max-w-2xl text-[17px] text-chalk">
              {insightSentence(weekCounts(members, shares, leads, now()))}
            </p>
          </div>
          <label className="flex items-center gap-3 text-[13px] text-chalk-dim">
            חודש
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="min-h-[44px] border-b-2 border-line bg-transparent px-2 text-[15px] text-chalk focus:border-accent focus:outline-none"
            >
              {options.map((o) => (
                <option key={o.value} value={o.value} className="bg-surface">
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <div className="flex flex-col gap-3 border-t-2 border-accent bg-surface p-6">
          <span className="text-[13px] tracking-[0.04em] text-chalk-dim">
            מתאמנים ששיתפו לפחות פעם בחודש הראשון
          </span>
          <span className="font-num text-[96px] text-accent-text">{kpi}%</span>
        </div>
        <Stat label="שיתפו החודש" value={String(sharedNow.length)} />
        <Stat label="הפסיקו לשתף" value={String(stopped.length)} hint="שיתפו בעבר, ולא ב-14 הימים האחרונים" />
        <Stat label="הגיעו דרך קישור" value={String(fromLinks.length)} />
      </div>

      <Section n={1} total={TOTAL_SECTIONS} title="הצעות לאישור">
        {pendingOffers.length === 0 && <p className="text-[15px] text-chalk-dim">אין הצעות ממתינות.</p>}
        {pendingOffers.map((o) => {
          const m = members.find((x) => x.id === o.memberId)
          return (
            <div key={o.id} className="flex flex-col gap-3 border-b border-line py-4">
              <div className="flex justify-between text-[13px] text-chalk-dim">
                <span className="font-medium text-chalk">{OFFER_LABEL[o.type]}</span>
                <span>{m ? displayName(m) : ''}</span>
              </div>
              <p className="text-[16px] leading-relaxed text-chalk">{o.draft}</p>
              <div className="flex gap-3">
                <Button onClick={() => decide(o.id, 'approved')} className="min-h-[44px] px-4">
                  אשר
                </Button>
                <Button variant="secondary" onClick={() => decide(o.id, 'skipped')} className="min-h-[44px] px-4">
                  דלג
                </Button>
              </div>
            </div>
          )
        })}
        <p className="text-[13px] text-chalk-dim">אישור שומר את ההצעה כמאושרת בלבד. בגרסה זו ההודעה לא נשלחת.</p>
      </Section>

      <Section n={2} total={TOTAL_SECTIONS} title="שיתפו החודש">
        {sharedNow.length === 0 && <p className="text-[15px] text-chalk-dim">אין שיתופים בחודש הזה.</p>}
        {sharedNow.map((m) => (
          <Row key={m.id}>
            <span>{displayName(m)}</span>
            <span className="text-[13px] text-chalk-dim">{formatDate(lastShareOf(m.id)!)}</span>
          </Row>
        ))}
      </Section>

      <Section n={3} total={TOTAL_SECTIONS} title="הפסיקו לשתף">
        {stopped.length === 0 && <p className="text-[15px] text-chalk-dim">אין מתאמנים כאלה.</p>}
        {stopped.map((m) => (
          <Row key={m.id}>
            <span>{displayName(m)}</span>
            <span className="text-[13px] text-chalk-dim">שיתוף אחרון: {formatDate(lastShareEver(m.id)!)}</span>
          </Row>
        ))}
      </Section>

      <Section n={4} total={TOTAL_SECTIONS} title="הגיעו דרך קישור">
        {fromLinks.length === 0 && <p className="text-[15px] text-chalk-dim">אין לידים בחודש הזה.</p>}
        {fromLinks.map((l) => {
          const ref = members.find((m) => m.id === l.referrerId)
          return (
            <Row key={l.id}>
              <span className="font-medium">{l.name}</span>
              <span className="text-[13px] text-chalk-dim">
                הפנה: {ref ? displayName(ref) : 'לא ידוע'} · {formatDate(l.date)}
              </span>
            </Row>
          )
        })}
      </Section>

      <Section n={5} total={TOTAL_SECTIONS} title="בהפסקה">
        <p className="text-[13px] text-chalk-dim">לא נספרים ברשימת "הפסיקו לשתף".</p>
        {onBreak.length === 0 && <p className="text-[15px] text-chalk-dim">אין מתאמנים בהפסקה.</p>}
        {onBreak.map((m) => (
          <Row key={m.id}>
            <span>{displayName(m)}</span>
            <span className="text-[13px] text-accent-text">{STATUS_LABEL[m.status!]}</span>
          </Row>
        ))}
      </Section>

      <p className="text-[13px] text-chalk-dim">נתוני הדמו בדויים. הנתונים נשמרים בדפדפן בלבד.</p>
    </div>
  )
}

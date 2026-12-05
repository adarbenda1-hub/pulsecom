import { useMemo, useState } from 'react'
import StatTile from '../components/StatTile'
import studio from '../config/studio.json'
import { displayName, formatDate } from '../lib/display'
import { STATUS_LABEL } from '../lib/types'
import {
  leadsInRange,
  monthRange,
  shareRateFirstMonth,
  sharersInRange,
  isOnBreak,
  stoppedSharing,
} from '../lib/metrics'
import { getState, resolveOffer } from '../lib/store'
import type { OfferType } from '../lib/types'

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
    return new Date(times.length ? Math.max(...times) : Date.now())
  }, [shares, leads])
  const options = useMemo(() => monthOptions(anchor), [anchor])
  const [month, setMonth] = useState(options[0].value)

  const { from, to } = monthRange(month)
  // לא מציגים עתיד: סוף החודש או הרגע הנוכחי, המוקדם מביניהם
  const endMs = Math.min(to, Date.now())

  const kpi = shareRateFirstMonth(members, workouts, shares)
  const sharedIds = sharersInRange(shares, from, to)
  const sharedNow = members.filter((m) => sharedIds.has(m.id))
  const stopped = stoppedSharing(members, shares, endMs)
  const fromLinks = leadsInRange(leads, from, to)

  const lastShareOf = (id: string) => {
    const ts = shares.filter((s) => s.memberId === id && Date.parse(s.date) >= from && Date.parse(s.date) < to)
    return ts.sort((a, b) => b.date.localeCompare(a.date))[0]?.date
  }
  const lastShareEver = (id: string) => {
    const ts = shares.filter((s) => s.memberId === id)
    return ts.sort((a, b) => b.date.localeCompare(a.date))[0]?.date
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-white/50">{studio.name} · לוח בקרה</p>
          <h1 className="mt-1 text-4xl font-extrabold">שיתוף בחודש הראשון</h1>
        </div>
        <label className="flex items-center gap-3 text-sm text-white/70">
          חודש
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="rounded-full bg-white/10 px-4 py-2 text-white"
          >
            {options.map((o) => (
              <option key={o.value} value={o.value} className="bg-[#0d0e0d]">
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">הצעות לאישור ({pendingOffers.length})</h2>
        {pendingOffers.length === 0 && <p className="text-sm text-white/50">אין הצעות ממתינות.</p>}
        <div className="grid gap-4 md:grid-cols-2">
          {pendingOffers.map((o) => {
            const m = members.find((x) => x.id === o.memberId)
            return (
              <article key={o.id} className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div className="flex justify-between text-sm">
                  <span className="font-bold">{OFFER_LABEL[o.type]}</span>
                  <span className="text-white/60">{m ? displayName(m) : ''}</span>
                </div>
                <p className="text-base leading-relaxed">{o.draft}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => decide(o.id, 'approved')}
                    className="flex-1 rounded-full bg-[var(--accent)] py-2 font-bold text-black"
                  >
                    אשר
                  </button>
                  <button
                    type="button"
                    onClick={() => decide(o.id, 'skipped')}
                    className="flex-1 rounded-full border border-white/20 py-2 font-bold"
                  >
                    דלג
                  </button>
                </div>
              </article>
            )
          })}
        </div>
        <p className="text-xs text-white/40">אישור שומר את ההצעה כמאושרת בלבד. בגרסה זו ההודעה לא נשלחת.</p>
      </section>

      <div className="rounded-3xl bg-white/[0.05] p-8">
        <div className="text-sm text-white/60">אחוז המתאמנים ששיתפו לפחות פעם אחת בחודש הראשון</div>
        <div className="mt-2 text-7xl font-extrabold text-[var(--accent)]">{kpi}%</div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatTile label="שיתפו החודש" value={String(sharedNow.length)} />
        <StatTile label="הפסיקו לשתף" value={String(stopped.length)} hint="שיתפו בעבר, ולא ב-14 הימים האחרונים" />
        <StatTile label="הגיעו דרך קישור" value={String(fromLinks.length)} />
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">שיתפו החודש</h2>
          {sharedNow.length === 0 && <p className="text-sm text-white/50">אין שיתופים בחודש הזה.</p>}
          {sharedNow.map((m) => (
            <div key={m.id} className="flex justify-between rounded-2xl bg-white/[0.05] px-4 py-3">
              <span>{displayName(m)}</span>
              <span className="text-sm text-white/50">{formatDate(lastShareOf(m.id)!)}</span>
            </div>
          ))}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">הפסיקו לשתף</h2>
          {stopped.length === 0 && <p className="text-sm text-white/50">אין מתאמנים כאלה.</p>}
          {stopped.map((m) => (
            <div key={m.id} className="flex justify-between rounded-2xl bg-white/[0.05] px-4 py-3">
              <span>{displayName(m)}</span>
              <span className="text-sm text-white/50">שיתוף אחרון: {formatDate(lastShareEver(m.id)!)}</span>
            </div>
          ))}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">הגיעו דרך קישור</h2>
          {fromLinks.length === 0 && <p className="text-sm text-white/50">אין לידים בחודש הזה.</p>}
          {fromLinks.map((l) => {
            const ref = members.find((m) => m.id === l.referrerId)
            return (
              <div key={l.id} className="flex flex-col gap-1 rounded-2xl bg-white/[0.05] px-4 py-3">
                <div className="flex justify-between">
                  <span className="font-bold">{l.name}</span>
                  <span className="text-sm text-white/50">{formatDate(l.date)}</span>
                </div>
                <span className="text-sm text-white/60">הפנה: {ref ? displayName(ref) : 'לא ידוע'}</span>
              </div>
            )
          })}
        </section>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">בהפסקה</h2>
        <p className="text-sm text-white/50">לא נספרים ברשימת "הפסיקו לשתף".</p>
        <div className="grid gap-3 md:grid-cols-3">
          {members.filter(isOnBreak).map((m) => (
            <div key={m.id} className="flex justify-between rounded-2xl bg-white/[0.05] px-4 py-3">
              <span>{displayName(m)}</span>
              <span className="text-sm text-[var(--accent)]">{STATUS_LABEL[m.status!]}</span>
            </div>
          ))}
        </div>
      </section>

      <p className="text-xs text-white/40">
        נתוני הדמו בדויים. הנתונים נשמרים בדפדפן בלבד.
      </p>
    </div>
  )
}

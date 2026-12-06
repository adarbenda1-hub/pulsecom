import { useMemo, useState, type ReactNode } from 'react'
import { Button, SectionNum, WarnStripe } from '../components/ui'
import Funnel from '../components/dash/Funnel'
import Avatar from '../components/dash/Avatar'
import Heatmap from '../components/dash/Heatmap'
import MetricCard from '../components/dash/MetricCard'
import StoryGallery from '../components/dash/StoryGallery'
import WeeklyBars from '../components/dash/WeeklyBars'
import studio from '../config/studio.json'
import { now } from '../lib/clock'
import { buildDashboard } from '../lib/dashboard'
import { displayName, formatDate } from '../lib/display'
import { insightSentence, weekCounts } from '../lib/insight'
import { getState, resolveOffer, setLeadStage } from '../lib/store'
import { checkInDraft, leadWelcomeDraft, shortThanksDraft } from '../lib/templates'
import { LeadActions, MessageAction } from '../components/dash/Actions'
import { STATUS_LABEL, type LeadStage, type OfferType } from '../lib/types'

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
    out.push({ value: monthKey(d), label: d.toLocaleDateString('he-IL', { month: 'long', year: 'numeric' }) })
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


const TOTAL_SECTIONS = 6

/** שורה ברשימה: נכנסת בהדרגה, ומתמלאת בצבע ברחיפה */
function Row({ children, index = 0 }: { children: ReactNode; index?: number }) {
  return (
    <div
      className="anim-rise flex min-h-[52px] items-center justify-between gap-4 border-b border-line px-1 py-3 text-[15px] transition-colors duration-150 hover:bg-surface-2"
      style={{ ['--d' as string]: `${index * 30}ms` }}
    >
      {children}
    </div>
  )
}

export default function CoachDashboard() {
  const [, setVersion] = useState(0)
  const state = getState()
  const { members, shares, leads } = state
  const nowMs = now()

  // החודש שמוצג: זה של הפעילות האחרונה בנתונים, כדי שהלוח לא יופיע ריק
  const anchor = useMemo(() => {
    const times = shares.length ? shares.map((s) => Date.parse(s.date)) : leads.map((l) => Date.parse(l.date))
    return new Date(times.length ? Math.max(...times) : nowMs)
  }, [shares, leads, nowMs])
  const options = useMemo(() => monthOptions(anchor), [anchor])
  const [month, setMonth] = useState(options[0].value)

  const d = buildDashboard(state, month, nowMs)
  const insight = insightSentence(weekCounts(members, shares, leads, nowMs))
  const maxHeat = d.heatMax

  function changeStage(id: string, stage: LeadStage) {
    setLeadStage(id, stage)
    setVersion((v) => v + 1)
  }

  function decide(id: string, status: 'approved' | 'skipped') {
    resolveOffer(id, status)
    setVersion((v) => v + 1)
  }

  return (
    <div key={month} className="anim-fade flex flex-col gap-12">
      <div className="flex flex-col gap-5">
        <WarnStripe className="h-2" />
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-3">
            <span className="text-[13px] tracking-[0.04em] text-chalk-dim">{studio.name} · לוח בקרה</span>
            <h1 className="font-title text-[56px] leading-[0.95] text-chalk">שיתוף בחודש הראשון</h1>
            <p className="max-w-2xl text-[17px] text-chalk">{insight}</p>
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
        <MetricCard label="מתאמנים ששיתפו לפחות פעם בחודש הראשון" value={d.kpi.value} suffix="%" series={d.kpi.series} featured />
        <MetricCard label="שיתפו החודש" value={d.sharedCard.value} series={d.sharedCard.series} />
        <MetricCard label="הפסיקו לשתף" value={d.stoppedCard.value} series={d.stoppedCard.series} />
        <MetricCard label="הגיעו דרך קישור" value={d.leadsCard.value} series={d.leadsCard.series} />
      </div>

      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <section className="flex flex-col gap-4">
          <h2 className="text-[15px] text-chalk-dim">שיתופים בשמונה השבועות האחרונים</h2>
          <WeeklyBars series={d.sharesWeekly} nowMs={nowMs} />
        </section>
        <section className="flex flex-col gap-4">
          <h2 className="text-[15px] text-chalk-dim">המשפך בחודש הנבחר</h2>
          <Funnel shares={d.funnel.shares} visits={d.funnel.visits} leads={d.funnel.leads} />
        </section>
      </div>

      <Section n={1} total={TOTAL_SECTIONS} title="סטוריז שששותפו">
        <StoryGallery items={d.gallery} />
      </Section>

      <Section n={2} total={TOTAL_SECTIONS} title="הצעות לאישור">
        {d.pendingOffers.length === 0 && <p className="text-[15px] text-chalk-dim">אין הצעות ממתינות.</p>}
        {d.pendingOffers.map(({ offer, member }) => (
          <div key={offer.id} className="flex flex-col gap-3 border-b border-line py-4">
            <div className="flex justify-between text-[13px] text-chalk-dim">
              <span className="font-medium text-chalk">{OFFER_LABEL[offer.type]}</span>
              <span>{member ? displayName(member) : ''}</span>
            </div>
            <p className="text-[16px] leading-relaxed text-chalk">{offer.draft}</p>
            <div className="flex gap-3">
              <Button onClick={() => decide(offer.id, 'approved')} className="min-h-[44px] px-4">
                אשר
              </Button>
              <Button variant="secondary" onClick={() => decide(offer.id, 'skipped')} className="min-h-[44px] px-4">
                דלג
              </Button>
            </div>
          </div>
        ))}
        <p className="text-[13px] text-chalk-dim">אישור שומר את ההצעה כמאושרת בלבד. בגרסה זו ההודעה לא נשלחת.</p>
      </Section>

      <Section n={3} total={TOTAL_SECTIONS} title="מתי משתפים">
        <p className="text-[14px] text-chalk-dim">שיתופים לפי יום ושעת שיעור בחודש הנבחר. הכתום כהה יותר ככל שיש יותר שיתופים.</p>
        <Heatmap heat={d.heat} max={maxHeat} />
      </Section>

      <Section n={4} total={TOTAL_SECTIONS} title="שיתפו החודש">
        {d.shared.length === 0 && <p className="text-[15px] text-chalk-dim">אין שיתופים בחודש הזה.</p>}
        {d.shared.map(({ member, lastShare }, i) => (
          <Row key={member.id} index={i}>
            <span className="flex items-center gap-3"><Avatar member={member} />{displayName(member)}</span>
            <span className="flex items-center gap-4">
              <span className="text-[13px] text-chalk-dim">{formatDate(lastShare)}</span>
              <MessageAction label="תודה" draft={shortThanksDraft(member.firstName)} sendLabel="פתחי בוואטסאפ" />
            </span>
          </Row>
        ))}
      </Section>

      <Section n={5} total={TOTAL_SECTIONS} title="הפסיקו לשתף">
        {d.stopped.length === 0 && <p className="text-[15px] text-chalk-dim">אין מתאמנים כאלה.</p>}
        {d.stopped.map(({ member, lastShare }, i) => (
          <Row key={member.id} index={i}>
            <span className="flex items-center gap-3"><Avatar member={member} />{displayName(member)}</span>
            <span className="flex items-center gap-4">
              <span className="text-[13px] text-chalk-dim">שיתוף אחרון: {formatDate(lastShare)}</span>
              <MessageAction label="שלחי הודעה" draft={checkInDraft(member.firstName)} />
            </span>
          </Row>
        ))}
        {d.onBreak.length > 0 && (
          <div className="flex flex-col gap-2 pt-2">
            <span className="text-[13px] text-chalk-dim">בהפסקה (לא נספרים ברשימה למעלה)</span>
            {d.onBreak.map((m) => (
              <Row key={m.id}>
                <span>{displayName(m)}</span>
                <span className="text-[13px] text-accent-text">{STATUS_LABEL[m.status!]}</span>
              </Row>
            ))}
          </div>
        )}
      </Section>

      <Section n={6} total={TOTAL_SECTIONS} title="הגיעו דרך קישור">
        {d.leads.length === 0 && <p className="text-[15px] text-chalk-dim">אין לידים בחודש הזה.</p>}
        {d.leads.map(({ lead, referrer }, i) => (
          <Row key={lead.id} index={i}>
            <div className="flex w-full flex-col gap-3">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-medium">{lead.name}</span>
                <span className="text-[13px] text-chalk-dim">
                  הפנה: {referrer ? displayName(referrer) : 'לא ידוע'} · {formatDate(lead.date)}
                </span>
              </div>
              <LeadActions
                lead={lead}
                welcome={leadWelcomeDraft(lead.name.split(' ')[0], referrer ? referrer.firstName : 'חבר')}
                onChange={(stage) => changeStage(lead.id, stage)}
              />
            </div>
          </Row>
        ))}
      </Section>

      <p className="text-[13px] text-chalk-dim">נתוני הדמו בדויים. הנתונים נשמרים בדפדפן בלבד.</p>
    </div>
  )
}

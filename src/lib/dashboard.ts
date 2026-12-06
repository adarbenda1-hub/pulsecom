import { DAY, isOnBreak, leadsInRange, monthRange, sharersInRange, shareRateFirstMonth, stoppedSharing } from './metrics'
import type { AppState } from './store'
import type { Lead, LinkVisit, Member, Offer, ShareEvent, StoryTemplate, Workout } from './types'

/** מספר השבועות בגרפים. כל שבוע הוא חלון של 7 ימים שמסתיים ב"עכשיו" */
export const WEEKS = 8

/** חלון שבוע i (0 = הישן ביותר, WEEKS-1 = השבוע הנוכחי): [from, to) */
export function weekBounds(nowMs: number, i: number): { from: number; to: number } {
  return {
    from: nowMs - (WEEKS - i) * 7 * DAY,
    to: nowMs - (WEEKS - i - 1) * 7 * DAY,
  }
}

/** כמה אירועים נפלו בכל שבוע, מהישן לחדש */
export function countPerWeek(times: number[], nowMs: number): number[] {
  return Array.from({ length: WEEKS }, (_, i) => {
    const { from, to } = weekBounds(nowMs, i)
    return times.filter((t) => t >= from && t < to).length
  })
}

/** כמה מתאמנים שונים שיתפו בכל שבוע */
function sharersPerWeek(shares: ShareEvent[], nowMs: number): number[] {
  return Array.from({ length: WEEKS }, (_, i) => {
    const { from, to } = weekBounds(nowMs, i)
    return sharersInRange(shares, from, to).size
  })
}

export type StatCard = {
  value: number
  /** ערך לכל שבוע, מהישן לחדש */
  series: number[]
}

/** שינוי באחוזים בין השבוע הנוכחי לקודם. null אם אין בסיס להשוואה */
export function weekDelta(series: number[]): number | null {
  const cur = series[series.length - 1]
  const prev = series[series.length - 2]
  if (!prev) return null
  return Math.round(((cur - prev) / prev) * 100)
}

export type Dashboard = {
  endMs: number
  month: { from: number; to: number }
  /** שיתפו בחודש הנבחר */
  shared: Array<{ member: Member; lastShare: string }>
  /** הפסיקו לשתף (לא כולל במילואים ובפציעה) */
  stopped: Array<{ member: Member; lastShare: string }>
  /** לידים שנכנסו בחודש הנבחר */
  leads: Array<{ lead: Lead; referrer?: Member }>
  onBreak: Member[]
  pendingOffers: Array<{ offer: Offer; member?: Member }>
  kpi: StatCard
  sharedCard: StatCard
  stoppedCard: StatCard
  leadsCard: StatCard
  /** מגמת שיתופים ב-8 השבועות, לפי מספר שיתופים (לא מתאמנים שונים) */
  sharesWeekly: number[]
  funnel: { shares: number; visits: number; leads: number }
  /** מפת חום: שורות לפי שעה (6..21), עמודות לפי יום בשבוע (0 = ראשון) */
  heat: number[][]
  heatMax: number
  gallery: Array<{
    share: ShareEvent
    member: Member
    workout: Workout
    template: StoryTemplate
    showName: boolean
    background: string
  }>
}

const HOURS = Array.from({ length: 16 }, (_, i) => i + 6)

export function buildDashboard(state: AppState, month: string, nowMs: number): Dashboard {
  const { members, workouts, shares, leads, offers, visits } = state
  const range = monthRange(month)
  const endMs = Math.min(range.to, nowMs)
  const byId = new Map(members.map((m) => [m.id, m]))
  const workoutById = new Map(workouts.map((w) => [w.id, w]))

  const sharedIds = sharersInRange(shares, range.from, range.to)
  const shared = members
    .filter((m) => sharedIds.has(m.id))
    .map((m) => ({
      member: m,
      lastShare: shares
        .filter((s) => s.memberId === m.id && Date.parse(s.date) >= range.from && Date.parse(s.date) < range.to)
        .sort((a, b) => b.date.localeCompare(a.date))[0].date,
    }))
  const stopped = stoppedSharing(members, shares, endMs).map((m) => ({
    member: m,
    lastShare: shares
      .filter((s) => s.memberId === m.id)
      .sort((a, b) => b.date.localeCompare(a.date))[0].date,
  }))
  const monthLeads = leadsInRange(leads, range.from, range.to)
  const monthShares = shares.filter((s) => Date.parse(s.date) >= range.from && Date.parse(s.date) < range.to)
  const monthVisits: LinkVisit[] = visits.filter((v) => Date.parse(v.date) >= range.from && Date.parse(v.date) < range.to)

  // מפת חום: רק שיתופים שיש להם אימון מתועד (לשיתופים ישנים אין שיעור)
  const heat = HOURS.map(() => [0, 0, 0, 0, 0, 0, 0])
  let heatMax = 0
  for (const s of monthShares) {
    const w = workoutById.get(s.workoutId)
    if (!w) continue
    const d = new Date(w.date)
    const row = d.getHours() - 6
    if (row < 0 || row >= HOURS.length) continue
    heat[row][d.getDay()]++
    heatMax = Math.max(heatMax, heat[row][d.getDay()])
  }

  const gallery = shares
    .filter((s) => workoutById.has(s.workoutId) && byId.has(s.memberId))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 12)
    .map((s) => {
      const member = byId.get(s.memberId)!
      return {
        share: s,
        member,
        workout: workoutById.get(s.workoutId)!,
        template: s.template ?? 'board',
        showName: s.showName ?? member.showFullName,
        background: s.background ?? 'concrete',
      }
    })

  const leadTimes = leads.map((l) => Date.parse(l.date))
  const weekEnd = (i: number) => weekBounds(nowMs, i).to
  const stoppedSeries = Array.from({ length: WEEKS }, (_, i) => stoppedSharing(members, shares, weekEnd(i)).length)
  const kpiSeries = Array.from({ length: WEEKS }, (_, i) => {
    const end = weekEnd(i)
    return shareRateFirstMonth(
      members,
      workouts.filter((w) => Date.parse(w.date) < end),
      shares.filter((s) => Date.parse(s.date) < end),
    )
  })

  return {
    endMs,
    month: range,
    shared,
    stopped,
    leads: monthLeads.map((lead) => ({ lead, referrer: byId.get(lead.referrerId) })),
    onBreak: members.filter(isOnBreak),
    pendingOffers: offers
      .filter((o) => o.status === 'pending')
      .map((offer) => ({ offer, member: byId.get(offer.memberId) })),
    kpi: {
      value: shareRateFirstMonth(members, workouts, shares),
      series: kpiSeries,
    },
    sharedCard: {
      value: shared.length,
      series: sharersPerWeek(shares, nowMs),
    },
    stoppedCard: {
      value: stopped.length,
      series: stoppedSeries,
    },
    leadsCard: {
      value: monthLeads.length,
      series: countPerWeek(leadTimes, nowMs),
    },
    sharesWeekly: countPerWeek(shares.map((s) => Date.parse(s.date)), nowMs),
    funnel: {
      shares: monthShares.length,
      visits: monthVisits.length,
      leads: monthLeads.length,
    },
    heat,
    heatMax,
    gallery,
  }
}

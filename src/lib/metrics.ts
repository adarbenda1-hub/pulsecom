import type { Lead, Member, ShareEvent, Workout } from './types'

export const DAY = 24 * 60 * 60 * 1000

/** אחוז המתאמנים ששיתפו לפחות פעם אחת ב-30 הימים הראשונים מהאימון הראשון שלהם */
export function shareRateFirstMonth(members: Member[], workouts: Workout[], shares: ShareEvent[]): number {
  let eligible = 0
  let sharedOnce = 0
  for (const m of members) {
    const ws = workouts.filter((w) => w.memberId === m.id)
    if (ws.length === 0) continue
    const first = Math.min(...ws.map((w) => Date.parse(w.date)))
    eligible++
    const ok = shares.some((s) => {
      if (s.memberId !== m.id) return false
      const t = Date.parse(s.date)
      return t >= first && t < first + 30 * DAY
    })
    if (ok) sharedOnce++
  }
  return eligible === 0 ? 0 : Math.round((sharedOnce / eligible) * 100)
}

/** מתאמנים ששיתפו לפחות פעם אחת בטווח [from, to) */
export function sharersInRange(shares: ShareEvent[], from: number, to: number): Set<string> {
  const ids = new Set<string>()
  for (const s of shares) {
    const t = Date.parse(s.date)
    if (t >= from && t < to) ids.add(s.memberId)
  }
  return ids
}

/** הפסיקו לשתף: שיתפו ב-60 הימים שלפני השבועיים האחרונים, ולא שיתפו ב-14 הימים שלפני `endMs` */
export function isOnBreak(m: Member): boolean {
  return m.status === 'reserve' || m.status === 'injured'
}

export function stoppedSharing(members: Member[], shares: ShareEvent[], endMs: number): Member[] {
  return members.filter((m) => {
    if (isOnBreak(m)) return false
    const mine = shares.filter((s) => s.memberId === m.id).map((s) => Date.parse(s.date))
    const activeBefore = mine.some((t) => t >= endMs - 60 * DAY && t < endMs - 14 * DAY)
    const recent = mine.some((t) => t >= endMs - 14 * DAY && t < endMs)
    return activeBefore && !recent
  })
}

export function monthRange(month: string): { from: number; to: number } {
  const [y, m] = month.split('-').map(Number)
  return {
    from: new Date(y, m - 1, 1).getTime(),
    to: new Date(y, m, 1).getTime(),
  }
}

export function leadsInRange(leads: Lead[], from: number, to: number): Lead[] {
  return leads.filter((l) => {
    const t = Date.parse(l.date)
    return t >= from && t < to
  })
}

import { describe, expect, it } from 'vitest'
import { DAY } from './metrics'
import { insightSentence, weekCounts } from './insight'
import type { Lead, Member, ShareEvent } from './types'

const NOW = Date.UTC(2026, 11, 18, 10)
const m = (id: string, status?: Member['status']): Member => ({
  id, firstName: id, lastInitial: 'א', nickname: id, code: id, showFullName: false, status,
})
const share = (memberId: string, daysAgo: number): ShareEvent => ({
  id: `s-${memberId}-${daysAgo}`, memberId, workoutId: 'w', date: new Date(NOW - daysAgo * DAY).toISOString(),
})
const lead = (id: string, daysAgo: number): Lead => ({
  id, name: id, phone: '', referrerId: 'a', date: new Date(NOW - daysAgo * DAY).toISOString(),
})

describe('weekCounts', () => {
  it('סופר מתאמנים שיתפו וחברים שנכנסו בשבוע האחרון בלבד', () => {
    const members = [m('a'), m('b'), m('c')]
    const shares = [share('a', 1), share('a', 2), share('b', 3), share('c', 10)]
    const leads = [lead('l1', 2), lead('l2', 9)]
    const c = weekCounts(members, shares, leads, NOW)
    expect(c.sharers).toBe(2)
    expect(c.leads).toBe(1)
  })

  it('לא סופר מי שבמילואים כ"כדאי לבדוק"', () => {
    const members = [m('a'), m('b', 'reserve')]
    const shares = [share('a', 30), share('b', 30)]
    expect(weekCounts(members, shares, [], NOW).toCheck).toBe(1)
  })
})

describe('insightSentence', () => {
  it('מנסח עם מספרים רבים', () => {
    expect(insightSentence({ sharers: 7, leads: 2, toCheck: 3 })).toBe(
      'השבוע 7 מתאמנים שיתפו, 2 חברים השאירו פרטים, ו-3 מתאמנים כדאי לבדוק מה שלומם.',
    )
  })

  it('מנסח נכון ליחיד', () => {
    expect(insightSentence({ sharers: 1, leads: 1, toCheck: 1 })).toBe(
      'השבוע מתאמן אחד שיתף, חבר השאיר פרטים, ומתאמן אחד כדאי לבדוק מה שלומו.',
    )
  })

  it('מטפל באפסים בלי משפטים שבורים', () => {
    expect(insightSentence({ sharers: 0, leads: 0, toCheck: 0 })).toBe(
      'השבוע אף מתאמן לא שיתף, ולא נכנסו לידים חדשים, ואין מתאמנים שהפסיקו לשתף.',
    )
  })
})

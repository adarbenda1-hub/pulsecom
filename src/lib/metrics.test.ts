import { describe, expect, it } from 'vitest'
import { DAY, shareRateFirstMonth, stoppedSharing } from './metrics'
import type { Member, ShareEvent, Workout } from './types'

const base = Date.UTC(2026, 9, 1)
const members: Member[] = [
  { id: 'a', firstName: 'א', lastInitial: 'ב', nickname: 'אב', code: 'a1', showFullName: true },
  { id: 'b', firstName: 'ג', lastInitial: 'ד', nickname: 'גד', code: 'b1', showFullName: false },
]
const workouts: Workout[] = [
  { id: 'w1', memberId: 'a', date: new Date(base).toISOString(), title: 'x', metricLabel: 'y', metricValue: '1' },
  { id: 'w2', memberId: 'b', date: new Date(base).toISOString(), title: 'x', metricLabel: 'y', metricValue: '1' },
]

describe('shareRateFirstMonth', () => {
  it('מחשב אחוז מתאמנים ששיתפו בחודש הראשון', () => {
    const shares: ShareEvent[] = [
      { id: 's1', memberId: 'a', workoutId: 'w1', date: new Date(base + DAY).toISOString() },
    ]
    expect(shareRateFirstMonth(members, workouts, shares)).toBe(50)
  })

  it('לא סופר שיתוף שקרה אחרי החודש הראשון', () => {
    const shares: ShareEvent[] = [
      { id: 's1', memberId: 'a', workoutId: 'w1', date: new Date(base + 40 * DAY).toISOString() },
    ]
    expect(shareRateFirstMonth(members, workouts, shares)).toBe(0)
  })
})

describe('stoppedSharing', () => {
  it('מזהה מי ששיתף בעבר ולא בשבועיים האחרונים', () => {
    const end = base + 60 * DAY
    const shares: ShareEvent[] = [
      { id: 's1', memberId: 'a', workoutId: 'w1', date: new Date(base + 5 * DAY).toISOString() },
    ]
    expect(stoppedSharing(members, shares, end).map((m) => m.id)).toEqual(['a'])
  })
})

describe('מי שבמילואים או בפציעה', () => {
  it('לא נספר ב"הפסיקו לשתף"', () => {
    const end = base + 60 * DAY
    const shares: ShareEvent[] = [
      { id: 's1', memberId: 'a', workoutId: 'w1', date: new Date(base + 5 * DAY).toISOString() },
    ]
    const onReserve = members.map((m) => (m.id === 'a' ? { ...m, status: 'reserve' as const } : m))
    expect(stoppedSharing(onReserve, shares, end)).toEqual([])
  })
})


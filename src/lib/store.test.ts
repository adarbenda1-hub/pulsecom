import { describe, expect, it } from 'vitest'
import { DEMO_DATA_VERSION, buildDemo } from '../data/demo'
import { parseState } from './store'
import { leadsInRange, monthRange } from './metrics'

describe('גרסת נתוני הדמו', () => {
  it('נתונים בלי גרסה נחשבים ישנים ונטענים מחדש', () => {
    const old = JSON.stringify({ members: [], workouts: [], shares: [], leads: [] })
    expect(parseState(old)).toBeNull()
  })

  it('נתונים בגרסה ישנה מהקוד נטענים מחדש', () => {
    const old = JSON.stringify({ ...buildDemo(), dataVersion: DEMO_DATA_VERSION - 1 })
    expect(parseState(old)).toBeNull()
  })

  it('נתונים בגרסה הנוכחית נשמרים, עם שדות חסרים מתמלאים', () => {
    const { visits, offers, ...rest } = buildDemo()
    const parsed = parseState(JSON.stringify(rest))
    expect(parsed).not.toBeNull()
    expect(parsed!.visits).toEqual([])
    expect(parsed!.offers).toEqual([])
    expect(parsed!.members.length).toBe(25)
    void visits
    void offers
  })

  it('JSON פגום מחזיר null', () => {
    expect(parseState('{not json')).toBeNull()
  })
})

describe('לידים בדמו לפי חודש', () => {
  // הספירה חייבת להתאים לרשימה שמוצגת בלוח: אותה פונקציה, אותו טווח
  const demo = buildDemo()
  const count = (month: string) => {
    const { from, to } = monthRange(month)
    return leadsInRange(demo.leads, from, to).length
  }

  it('יש 6 לידים בסך הכול', () => {
    expect(demo.leads.length).toBe(6)
  })

  it('דצמבר 2026: 3 לידים, נובמבר: 2, אוקטובר: 1', () => {
    expect(count('2026-12')).toBe(3)
    expect(count('2026-11')).toBe(2)
    expect(count('2026-10')).toBe(1)
  })
})

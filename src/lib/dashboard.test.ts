import { describe, expect, it } from 'vitest'
import { buildDemo } from '../data/demo'
import { DEMO_NOW } from './clock'
import { buildDashboard, countPerWeek, weekDelta, WEEKS, weekBounds } from './dashboard'
import { DAY } from './metrics'
import type { AppState } from './store'

const demo = buildDemo() as unknown as AppState
const NOW = DEMO_NOW
const dash = buildDashboard(demo, '2026-12', NOW)

describe('כל מספר בלוח תואם לרשימה שמתחתיו (דמו, דצמבר)', () => {
  it('"שיתפו החודש" = מספר המתאמנים ברשימה', () => {
    expect(dash.sharedCard.value).toBe(dash.shared.length)
  })

  it('"הפסיקו לשתף" = מספר המתאמנים ברשימה', () => {
    expect(dash.stoppedCard.value).toBe(dash.stopped.length)
  })

  it('"הגיעו דרך קישור" = מספר הלידים ברשימה = המשפך', () => {
    expect(dash.leadsCard.value).toBe(dash.leads.length)
    expect(dash.funnel.leads).toBe(dash.leads.length)
  })

  it('מפת החום סוכמת לכל השיתופים בחודש שיש להם אימון', () => {
    const total = dash.heat.flat().reduce((a, b) => a + b, 0)
    const monthShares = demo.shares.filter((s) => {
      const t = Date.parse(s.date)
      return t >= dash.month.from && t < dash.month.to && demo.workouts.some((w) => w.id === s.workoutId)
    })
    expect(total).toBe(monthShares.length)
  })
})

describe('משפך', () => {
  it('שלב הלידים לא גדול משלב הכניסות בדמו', () => {
    expect(dash.funnel.leads).toBeLessThanOrEqual(dash.funnel.visits)
  })
})

describe('גלריית סטוריז', () => {
  it('עד 12 פריטים, מהחדש לישן, ורק שיתופים עם אימון מתועד', () => {
    expect(dash.gallery.length).toBeLessThanOrEqual(12)
    const dates = dash.gallery.map((g) => g.share.date)
    expect([...dates].sort().reverse()).toEqual(dates)
    expect(dash.gallery.every((g) => !g.share.workoutId.startsWith('old-'))).toBe(true)
  })
})

describe('מגמות שבועיות', () => {
  it('יש 8 שבועות, והשבוע האחרון הוא הנוכחי', () => {
    expect(dash.sharesWeekly.length).toBe(WEEKS)
    expect(weekBounds(NOW, WEEKS - 1).to).toBe(NOW)
  })

  it('אירוע מהשבוע האחרון נספר באינדקס האחרון', () => {
    expect(countPerWeek([NOW - DAY], NOW)).toEqual([0, 0, 0, 0, 0, 0, 0, 1])
  })

  it('שינוי באחוזים מול השבוע הקודם', () => {
    expect(weekDelta([10, 8, 12, 6])).toBe(-50)
    expect(weekDelta([0, 0, 5])).toBeNull()
  })
})

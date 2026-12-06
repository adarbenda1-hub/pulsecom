import { now } from '../lib/clock'
import { personalDraft, praiseDraft, thanksDraft } from '../lib/templates'
import type { Lead, LeadStage, LinkVisit, Member, MemberStatus, Offer, ShareEvent, StoryTemplate, Workout } from '../lib/types'

/**
 * גרסת נתוני הדמו. כשמעלים את המספר, כל דפדפן שפתח את האתר בגרסה ישנה
 * יקבל את הדמו החדש בפתיחה הבאה (ונתוני הניסוי השמורים שלו יימחקו).
 */
export const DEMO_DATA_VERSION = 4

const STATUS: Record<string, MemberStatus> = {
  m7: 'reserve',
  m16: 'reserve',
  m12: 'injured',
  m14: 'returned',
}

const DAY = 24 * 60 * 60 * 1000

// מחולל מספרים פסאודו-אקראי עם זרע קבוע, כך שהדמו זהה בכל טעינה
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(7)
const pick = <T,>(xs: T[]): T => xs[Math.floor(rand() * xs.length)]

const NAMES: Array<[string, string]> = [
  ['נועה', 'ש'], ['יואב', 'ד'], ['מיכל', 'ב'], ['רון', 'מ'], ['דנה', 'ל'],
  ['אורי', 'כ'], ['שירה', 'ח'], ['תומר', 'ג'], ['ליאור', 'פ'], ['עומר', 'ב'],
  ['הילה', 'ר'], ['גל', 'ס'], ['איתי', 'ו'], ['מאיה', 'ק'], ['נדב', 'ט'],
  ['יעל', 'מ'], ['אלון', 'ז'], ['רותם', 'ע'], ['ניר', 'ה'], ['ענבל', 'ש'],
  ['מתן', 'ל'], ['אביגיל', 'ד'], ['בר', 'ר'], ['שחר', 'ק'], ['עדי', 'ב'],
]

const WORKOUTS = [
  { title: 'WOD של הבוקר', metricLabel: 'זמן', values: ['12:40', '14:05', '11:52', '16:20'] },
  { title: 'סימולציית HYROX', metricLabel: 'זמן כולל', values: ['1:18:44', '1:24:10', '1:15:30'] },
  { title: 'קרוספיט: כוח', metricLabel: 'משקל מקסימלי', values: ['82 ק״ג', '90 ק״ג', '75 ק״ג'] },
  { title: 'פילאטיס על רפורמר', metricLabel: 'סבבים', values: ['6', '8', '10'] },
  { title: 'ריצה בטרקלין', metricLabel: 'מרחק', values: ['5.2 ק״מ', '7.8 ק״מ', '10.1 ק״מ'] },
]

/** שעות שיעור אפשריות, עם משקל: רוב השיעורים בבוקר */
const CLASS_HOURS = [6, 7, 8, 9, 12, 17, 18, 19, 20]
const CLASS_WEIGHTS = [30, 28, 8, 4, 4, 8, 8, 6, 4]

/** מקדם שבועי לשיתוף: שבוע 0 הוא השבוע הנוכחי. יש שבועות חזקים וחלשים */
const WEEK_FACTOR = [0.9, 0.45, 0.8, 1, 0.35, 0.75, 0.6, 1]

const TEMPLATES: StoryTemplate[] = ['board', 'plate', 'area']
const BACKGROUNDS = ['concrete', 'magnesia', 'floor', 'plate']

export const TODAY = now()

const iso = (t: number) => new Date(t).toISOString()

function pickHour(): number {
  const total = CLASS_WEIGHTS.reduce((a, b) => a + b, 0)
  let r = rand() * total
  for (let i = 0; i < CLASS_HOURS.length; i++) {
    r -= CLASS_WEIGHTS[i]
    if (r < 0) return CLASS_HOURS[i]
  }
  return CLASS_HOURS[0]
}

/** שיעור שהתקיים לפני `daysAgo` ימים בשעה `hour`. ביום הנוכחי לא עתידים: שיעור מאוחר נדחה לשש בבוקר */
function classTime(daysAgo: number, hour: number): number {
  const d = new Date(TODAY - daysAgo * DAY)
  d.setHours(daysAgo === 0 && hour > 9 ? 6 : hour, 0, 0, 0)
  return d.getTime()
}

export function buildDemo(): {
  dataVersion: number
  members: Member[]
  workouts: Workout[]
  shares: ShareEvent[]
  leads: Lead[]
  offers: Offer[]
  visits: LinkVisit[]
} {
  const members: Member[] = NAMES.map(([firstName, lastInitial], i) => ({
    id: `m${i + 1}`,
    firstName,
    lastInitial,
    nickname: firstName,
    code: `${firstName.slice(0, 2)}${i + 11}`.replace(/\s/g, ''),
    showFullName: i % 3 !== 0,
    status: STATUS[`m${i + 1}`],
  }))

  const workouts: Workout[] = []
  const shares: ShareEvent[] = []
  const stopper = new Set(['m5', 'm9', 'm12', 'm14', 'm21']) // שיתפו בעבר והפסיקו
  const sharer = new Set(members.filter((_, i) => i % 5 !== 3).map((m) => m.id))

  for (const m of members) {
    const count = 4 + Math.floor(rand() * 9)
    const offsets = Array.from({ length: count }, () => Math.floor(rand() * 56)).sort((a, b) => b - a)
    // האימון האחרון של כל מתאמן הוא בעשרת הימים האחרונים, כך שההפסקה נובעת משיתוף ולא מחוסר פעילות
    offsets[offsets.length - 1] = Math.floor(rand() * 10)
    offsets.forEach((daysAgo, j) => {
      const w = pick(WORKOUTS)
      const hour = pickHour()
      const when = classTime(daysAgo, hour)
      const wid = `w${m.id}-${j}`
      workouts.push({
        id: wid,
        memberId: m.id,
        date: iso(when),
        title: w.title,
        metricLabel: w.metricLabel,
        metricValue: pick(w.values),
      })
      const recentThree = j >= count - 3
      const weekFactor = WEEK_FACTOR[Math.min(Math.floor(daysAgo / 7), WEEK_FACTOR.length - 1)]
      // בשיעורי בוקר משתפים יותר, ובשבועות חלשים פחות
      const chance = 0.7 * weekFactor * (hour <= 7 ? 1.2 : 0.6)
      if (sharer.has(m.id) && recentThree && (j === count - 1 || rand() < chance)) {
        if (stopper.has(m.id) && daysAgo < 20) return
        shares.push({
          id: `s${shares.length + 1}`,
          memberId: m.id,
          workoutId: wid,
          date: iso(when + 30 * 60 * 1000),
          template: pick(TEMPLATES),
          showName: m.showFullName,
          background: pick(BACKGROUNDS),
        })
      }
    })
    if (stopper.has(m.id)) {
      // שיתוף אחד ישן, ואז שקט
      shares.push({ id: `s${shares.length + 1}`, memberId: m.id, workoutId: `old-${m.id}`, date: iso(TODAY - 45 * DAY) })
    }
  }

  const referrers = members.filter((m) => sharer.has(m.id) && !stopper.has(m.id)).slice(0, 6)
  const leadNames = [
    ['עמית לוי', '050-555-0101'],
    ['שלי כהן', '052-555-0142'],
    ['דור אברהם', '054-555-0177'],
    ['ים שטרן', '058-555-0119'],
    ['רוני גבאי', '050-555-0163'],
    ['אלה פרץ', '053-555-0188'],
  ]
  const leadStages: LeadStage[] = ['booked', 'new', 'signed', 'new', 'booked', 'new']
  const leadDaysAgo = [2, 6, 13, 21, 35, 48]
  const leads: Lead[] = leadNames.map(([name, phone], i) => ({
    id: `l${i + 1}`,
    name,
    phone,
    referrerId: referrers[i % referrers.length].id,
    date: iso(TODAY - leadDaysAgo[i] * DAY),
    stage: leadStages[i],
  }))

  // כניסות לדף הנחיתה: שתי כניסות לפני כל ליד (אלה שהובילו אליו), ועוד כניסות שלא הפכו לליד
  const visits: LinkVisit[] = []
  for (const l of leads) {
    for (const back of [1, 3]) {
      visits.push({
        id: `v${visits.length + 1}`,
        referrerId: l.referrerId,
        date: iso(Date.parse(l.date) - back * DAY - 2 * 60 * 60 * 1000),
      })
    }
  }
  for (const r of referrers) {
    const extra = 1 + Math.floor(rand() * 4)
    for (let k = 0; k < extra; k++) {
      visits.push({
        id: `v${visits.length + 1}`,
        referrerId: r.id,
        date: iso(TODAY - Math.floor(rand() * 56) * DAY - Math.floor(rand() * 10) * 3600 * 1000),
      })
    }
  }

  // נועה (המתאמנת הראשית): 9 אימונים החודש, ו-3 מהם בשבוע האחרון, כדי שהמספרים במסך יתאימו לדמו
  const ME = 'm1'
  const myTitles = ['WOD של הבוקר', 'סימולציית HYROX', 'קרוספיט: כוח', 'פילאטיס על רפורמר', 'WOD של הבוקר', 'קרוספיט: כוח', 'WOD של הבוקר', 'פילאטיס על רפורמר', 'סימולציית HYROX']
  const myOffsets = [1, 2, 4, 8, 9, 10, 12, 14, 16]
  const mine: Workout[] = myOffsets.map((d, k) => {
    const meta = WORKOUTS.find((w) => w.title === myTitles[k])!
    return {
      id: `w${ME}-${k}`,
      memberId: ME,
      date: iso(classTime(d, 7)),
      title: meta.title,
      metricLabel: meta.metricLabel,
      metricValue: meta.values[k % meta.values.length],
    }
  })
  for (let i = workouts.length - 1; i >= 0; i--) if (workouts[i].memberId === ME) workouts.splice(i, 1)
  for (let i = shares.length - 1; i >= 0; i--) if (shares[i].memberId === ME) shares.splice(i, 1)
  workouts.push(...mine)
  shares.push({ id: 's-m1', memberId: ME, workoutId: mine[0].id, date: iso(TODAY - 1 * DAY), template: 'board', showName: true, background: 'concrete' })

  workouts.sort((a, b) => b.date.localeCompare(a.date))

  const offers: Offer[] = []
  const first = (id: string) => members.find((m) => m.id === id)!.firstName
  const stamp = iso(TODAY)
  // הצעות פרגון למי שחזר
  for (const m of members.filter((x) => x.status === 'returned')) {
    offers.push({ id: `o${offers.length + 1}`, type: 'praise', memberId: m.id, status: 'pending', date: stamp,
      draft: praiseDraft(m.firstName, 3) })
  }
  // הודעה אישית למי שהפסיק לשתף
  for (const id of ['m5', 'm9', 'm21']) {
    offers.push({ id: `o${offers.length + 1}`, type: 'personal', memberId: id, status: 'pending', date: stamp,
      draft: personalDraft(first(id)) })
  }
  // תודה למי שהביא ליד
  for (const l of leads.slice(0, 3)) {
    const ref = members.find((m) => m.id === l.referrerId)!
    offers.push({ id: `o${offers.length + 1}`, type: 'thanks', memberId: ref.id, status: 'pending', date: stamp,
      draft: thanksDraft(ref.firstName, l.name.split(' ')[0]) })
  }
  return { dataVersion: DEMO_DATA_VERSION, members, workouts, shares, leads, offers, visits }
}

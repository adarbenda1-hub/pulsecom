import { DAY, stoppedSharing } from './metrics'
import type { Lead, Member, ShareEvent } from './types'

type Counts = { sharers: number; leads: number; toCheck: number }

/** ספירות השבוע האחרון (7 הימים שלפני `nowMs`), לשורת התובנה */
export function weekCounts(members: Member[], shares: ShareEvent[], leads: Lead[], nowMs: number): Counts {
  const from = nowMs - 7 * DAY
  const sharers = new Set(
    shares.filter((s) => Date.parse(s.date) >= from && Date.parse(s.date) < nowMs).map((s) => s.memberId),
  ).size
  const newLeads = leads.filter((l) => Date.parse(l.date) >= from && Date.parse(l.date) < nowMs).length
  const toCheck = stoppedSharing(members, shares, nowMs).length
  return { sharers, leads: newLeads, toCheck }
}

/** "מתאמן אחד" / "2 מתאמנים" ודומיהם: נכון לעברית לפי מספר */
function plural(n: number, one: string, many: string): string {
  if (n === 1) return one
  return `${n} ${many}`
}


/** משפט תובנה אחד, מתבנית בעברית ובלי מודל שפה */
export function insightSentence(c: Counts): string {
  const sharePart =
    c.sharers === 0
      ? 'השבוע אף מתאמן לא שיתף'
      : `השבוע ${plural(c.sharers, 'מתאמן אחד שיתף', 'מתאמנים שיתפו')}`
  const leadPart =
    c.leads === 0 ? 'ולא נכנסו לידים חדשים' : plural(c.leads, 'חבר השאיר פרטים', 'חברים השאירו פרטים')
  const checkPart =
    c.toCheck === 0
      ? 'ואין מתאמנים שהפסיקו לשתף'
      : c.toCheck === 1
        ? 'ומתאמן אחד כדאי לבדוק מה שלומו'
        : `ו-${c.toCheck} מתאמנים כדאי לבדוק מה שלומם`
  return `${sharePart}, ${leadPart}, ${checkPart}.`
}

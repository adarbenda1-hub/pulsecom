export type MemberStatus = 'reserve' | 'injured' | 'returned'

export const STATUS_LABEL: Record<MemberStatus, string> = {
  reserve: 'במילואים',
  injured: 'בפציעה',
  returned: 'חזרתי',
}

export type Member = {
  id: string
  status?: MemberStatus
  firstName: string
  lastInitial: string
  nickname: string
  code: string
  showFullName: boolean
}

export type Workout = {
  id: string
  memberId: string
  /** זמן השיעור עצמו: השעה בתאריך היא שעת השיעור */
  date: string
  title: string
  metricLabel: string
  metricValue: string
}

export type StoryTemplate = 'board' | 'plate' | 'area'

export type ShareEvent = {
  id: string
  memberId: string
  workoutId: string
  date: string
  /** התבנית שנבחרה בסטורי (בנתונים ישנים אין שדה זה) */
  template?: StoryTemplate
  /** האם הסטורי הציג את השם המלא */
  showName?: boolean
  /** רקע התבנית 'שטח' (מזהה מ-lib/backgrounds) */
  background?: string
}

/** כניסה לדף הנחיתה דרך קישור הפניה של מתאמן */
export type LinkVisit = {
  id: string
  referrerId: string
  date: string
}

export type LeadStage = 'new' | 'booked' | 'signed'

export const LEAD_STAGE_LABEL: Record<LeadStage, string> = {
  new: 'חדש',
  booked: 'נקבע אימון ניסיון',
  signed: 'נרשם',
}

export type Lead = {
  id: string
  name: string
  phone: string
  referrerId: string
  date: string
  stage?: LeadStage
}

export type OfferType = 'praise' | 'personal' | 'thanks'

export type Offer = {
  id: string
  type: OfferType
  memberId: string
  draft: string
  status: 'pending' | 'approved' | 'skipped'
  date: string
}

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
  date: string
  title: string
  metricLabel: string
  metricValue: string
}

export type ShareEvent = {
  id: string
  memberId: string
  workoutId: string
  date: string
}

export type Lead = {
  id: string
  name: string
  phone: string
  referrerId: string
  date: string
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

import { buildDemo, DEMO_DATA_VERSION } from '../data/demo'
import { now } from './clock'
import { praiseDraft } from './templates'
import type { Lead, LeadStage, LinkVisit, Member, MemberStatus, Offer, ShareEvent, StoryTemplate, Workout } from './types'

const KEY = 'pulsecom.v2'

export type AppState = {
  /** גרסת נתוני הדמו. אם הגרסה השמורה ישנה מהגרסה בקוד, הדמו נטען מחדש */
  dataVersion: number
  members: Member[]
  workouts: Workout[]
  shares: ShareEvent[]
  leads: Lead[]
  offers: Offer[]
  visits: LinkVisit[]
}

/** מפרש את הנתונים השמורים. מחזיר null אם צריך לטעון דמו מחדש (אין גרסה, או גרסה ישנה) */
export function parseState(raw: string | null): AppState | null {
  if (!raw) return null
  try {
    const s = JSON.parse(raw) as Partial<AppState>
    if (!s.dataVersion || s.dataVersion < DEMO_DATA_VERSION) return null
    return { offers: [], visits: [], ...s } as AppState
  } catch {
    return null
  }
}

function seed(): AppState {
  const demo = buildDemo()
  localStorage.setItem(KEY, JSON.stringify(demo))
  return demo
}

export function getState(): AppState {
  return parseState(localStorage.getItem(KEY)) ?? seed()
}

function save(state: AppState) {
  localStorage.setItem(KEY, JSON.stringify(state))
}

export function resetDemo(): AppState {
  return seed()
}

export function addShare(
  memberId: string,
  workoutId: string,
  opts: { template?: StoryTemplate; showName?: boolean; background?: string } = {},
): AppState {
  const state = getState()
  state.shares.push({
    id: `s${Date.now()}`,
    memberId,
    workoutId,
    date: new Date(now()).toISOString(),
    template: opts.template,
    showName: opts.showName,
    background: opts.background,
  })
  save(state)
  return state
}

export function addVisit(referrerId: string): AppState {
  const state = getState()
  state.visits.push({ id: `v${Date.now()}`, referrerId, date: new Date(now()).toISOString() })
  save(state)
  return state
}

export function addLead(referrerId: string, name: string, phone: string): AppState {
  const state = getState()
  state.leads.push({
    id: `l${Date.now()}`,
    name,
    phone,
    referrerId,
    date: new Date(now()).toISOString(),
    stage: 'new',
  })
  save(state)
  return state
}

export function setLeadStage(leadId: string, stage: LeadStage): AppState {
  const state = getState()
  const l = state.leads.find((x) => x.id === leadId)
  if (l) l.stage = stage
  save(state)
  return state
}

export function setStatus(memberId: string, status: MemberStatus | undefined): AppState {
  const state = getState()
  const m = state.members.find((x) => x.id === memberId)
  if (m) m.status = status
  // "חזרתי" יוצר הצעת פרגון, אלא אם כבר יש אחת ממתינה
  if (m && status === 'returned') {
    const hasPending = state.offers.some((o) => o.memberId === m.id && o.type === 'praise' && o.status === 'pending')
    if (!hasPending) {
      const monthStart = new Date(now())
      monthStart.setDate(1)
      monthStart.setHours(0, 0, 0, 0)
      const monthly = state.workouts.filter((w) => w.memberId === m.id && Date.parse(w.date) >= monthStart.getTime()).length
      state.offers.push({
        id: `o${Date.now()}`,
        type: 'praise',
        memberId: m.id,
        draft: praiseDraft(m.firstName, monthly),
        status: 'pending',
        date: new Date(now()).toISOString(),
      })
    }
  }
  save(state)
  return state
}

export function resolveOffer(offerId: string, status: 'approved' | 'skipped'): AppState {
  const state = getState()
  const o = state.offers.find((x) => x.id === offerId)
  if (o) o.status = status
  save(state)
  return state
}

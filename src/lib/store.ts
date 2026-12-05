import { buildDemo } from '../data/demo'
import type { Lead, Member, MemberStatus, ShareEvent, Workout } from './types'

const KEY = 'pulsecom.v2'

export type AppState = {
  members: Member[]
  workouts: Workout[]
  shares: ShareEvent[]
  leads: Lead[]
}

function seed(): AppState {
  const demo = buildDemo()
  localStorage.setItem(KEY, JSON.stringify(demo))
  return demo
}

export function getState(): AppState {
  const raw = localStorage.getItem(KEY)
  if (!raw) return seed()
  try {
    return JSON.parse(raw) as AppState
  } catch {
    return seed()
  }
}

function save(state: AppState) {
  localStorage.setItem(KEY, JSON.stringify(state))
}

export function resetDemo(): AppState {
  return seed()
}

export function addShare(memberId: string, workoutId: string): AppState {
  const state = getState()
  state.shares.push({
    id: `s${Date.now()}`,
    memberId,
    workoutId,
    date: new Date().toISOString(),
  })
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
    date: new Date().toISOString(),
  })
  save(state)
  return state
}

export function setStatus(memberId: string, status: MemberStatus | undefined): AppState {
  const state = getState()
  const m = state.members.find((x) => x.id === memberId)
  if (m) m.status = status
  save(state)
  return state
}

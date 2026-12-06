import type { Member } from './types'

/** המתאמן בוחר אם להופיע בשמו המלא (שם ואות ראשונה) או בכינוי בלבד */
export function displayName(m: Member): string {
  return m.showFullName ? `${m.firstName} ${m.lastInitial}׳` : m.nickname
}

export const CURRENT_MEMBER_ID = 'm1'

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** קישור ההפניה האישי, בפורמט ה-hash של האפליקציה */
export function referralUrl(code: string): string {
  const base = window.location.href.split('#')[0]
  return `${base}#/r/${code}`
}

/** ניסוח נכון לפי מספר: "אימון אחד", "2 אימונים" */
export function workoutsPhrase(n: number): string {
  if (n === 0) return 'אין אימונים'
  if (n === 1) return 'אימון אחד'
  return `${n} אימונים`
}

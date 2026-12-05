import type { CSSProperties } from 'react'

export type ThemeId = 'current' | 'paper' | 'industrial' | 'warm'

type Tokens = Record<string, string>

export const THEMES: Array<{ id: ThemeId; label: string; tokens: Tokens }> = [
  {
    id: 'current',
    label: 'נוכחי',
    tokens: {
      '--bg': '#0d0e0d',
      '--fg': '#f1eee6',
      '--muted': 'rgba(241,238,230,0.6)',
      '--surface': 'rgba(255,255,255,0.05)',
      '--surface-2': 'rgba(255,255,255,0.1)',
      '--line': 'rgba(255,255,255,0.1)',
      '--line-strong': 'rgba(255,255,255,0.2)',
      '--on-accent': '#000000',
      '--mark': 'var(--accent)',
      '--font-body': "'Assistant', system-ui, sans-serif",
      '--font-display': "'Assistant', system-ui, sans-serif",
      '--font-num': "'Assistant', system-ui, sans-serif",
      '--story-bg': '#0d0e0d',
      '--story-fg': '#f1eee6',
      '--story-sub': 'rgba(241,238,230,0.6)',
      '--story-value': 'var(--accent)',
    },
  },
  {
    id: 'paper',
    label: 'נייר ודיו',
    tokens: {
      '--bg': '#F9F8F5',
      '--fg': '#141414',
      '--muted': '#6b6862',
      '--surface': 'transparent',
      '--surface-2': 'transparent',
      '--line': 'rgba(20,20,20,0.18)',
      '--line-strong': '#141414',
      '--on-accent': '#141414',
      '--mark': '#E4572E',
      '--font-body': "'Assistant', system-ui, sans-serif",
      '--font-display': "'Frank Ruhl Libre', serif",
      '--font-num': "'Frank Ruhl Libre', serif",
      '--story-bg': '#F9F8F5',
      '--story-fg': '#141414',
      '--story-sub': '#6b6862',
      '--story-value': '#E4572E',
    },
  },
  {
    id: 'industrial',
    label: 'תעשייתי',
    tokens: {
      '--bg': '#2f3130',
      '--fg': '#ECEAE4',
      '--muted': '#a8aca8',
      '--surface': '#3b3e3d',
      '--surface-2': '#474b4a',
      '--line': '#545857',
      '--line-strong': '#8a8f8d',
      '--on-accent': '#111111',
      '--mark': '#F28C1B',
      '--font-body': "'Assistant', system-ui, sans-serif",
      '--font-display': "'Assistant', system-ui, sans-serif",
      '--font-num': "'Barlow Condensed', 'Assistant', sans-serif",
      '--story-bg': '#2f3130',
      '--story-fg': '#ECEAE4',
      '--story-sub': '#a8aca8',
      '--story-value': 'var(--accent)',
    },
  },
  {
    id: 'warm',
    label: 'חם וקהילתי',
    tokens: {
      '--bg': '#EFE6D6',
      '--fg': '#1E2B24',
      '--muted': '#5f6b62',
      '--surface': 'rgba(31,77,58,0.08)',
      '--surface-2': 'rgba(31,77,58,0.14)',
      '--line': 'rgba(31,77,58,0.2)',
      '--line-strong': '#1F4D3A',
      '--on-accent': '#1E2B24',
      '--mark': '#1F4D3A',
      '--font-body': "'Assistant', system-ui, sans-serif",
      '--font-display': "'Varela Round', 'Assistant', sans-serif",
      '--font-num': "'Varela Round', 'Assistant', sans-serif",
      '--story-bg': '#1F4D3A',
      '--story-fg': '#EFE6D6',
      '--story-sub': 'rgba(239,230,214,0.7)',
      '--story-value': 'var(--accent)',
    },
  },
]

export const THEME_KEY = 'pulsecom.theme'

export function getTheme(): ThemeId {
  const v = localStorage.getItem(THEME_KEY) as ThemeId | null
  return THEMES.some((t) => t.id === v) ? (v as ThemeId) : 'current'
}

export function setTheme(id: ThemeId) {
  localStorage.setItem(THEME_KEY, id)
}

/** משתני הערכה לעטיפה. צבע ההדגשה של הסטודיו נשאר במשתנה --accent הגלובלי ולא נדרס כאן */
export function themeStyle(id: ThemeId): CSSProperties {
  const t = THEMES.find((x) => x.id === id)!
  return t.tokens as CSSProperties
}

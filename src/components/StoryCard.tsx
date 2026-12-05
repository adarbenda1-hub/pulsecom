import studio from '../config/studio.json'
import { getTheme, THEMES, type ThemeId } from '../lib/themes'

export type Template = 'graphite' | 'accent' | 'chalk' | 'theme'

export const TEMPLATES: Array<{ id: Template; label: string }> = [
  { id: 'theme', label: 'לפי הערכה' },
  { id: 'graphite', label: 'גרפיט' },
  { id: 'accent', label: 'הדגשה' },
  { id: 'chalk', label: 'גיר' },
]

export type StoryData = {
  template: Template
  themeId?: ThemeId
  title: string
  metricLabel: string
  metricValue: string
  name: string
  date: string
  bgImage?: string
}

type Palette = { bg: string; fg: string; sub: string; value: string; font: string; border: boolean }

const ACCENT = studio.accent

/** צבעי הכרטיס: לפי תבנית קבועה, או לפי הערכה כשהתבנית היא "לפי הערכה" */
export function paletteFor(template: Template, themeId: ThemeId = getTheme()): Palette {
  if (template !== 'theme') {
    const fixed: Record<Exclude<Template, 'theme'>, Palette> = {
      graphite: { bg: '#0d0e0d', fg: '#f1eee6', sub: 'rgba(241,238,230,0.6)', value: ACCENT, font: "'Assistant'", border: false },
      accent: { bg: ACCENT, fg: '#0d0e0d', sub: 'rgba(13,14,13,0.65)', value: '#0d0e0d', font: "'Assistant'", border: false },
      chalk: { bg: '#f1eee6', fg: '#0d0e0d', sub: 'rgba(13,14,13,0.6)', value: '#0d0e0d', font: "'Assistant'", border: false },
    }
    return fixed[template]
  }
  const t = THEMES.find((x) => x.id === themeId) ?? THEMES[0]
  const v = (k: string) => {
    const raw = t.tokens[k]
    return raw === 'var(--accent)' ? ACCENT : raw
  }
  return {
    bg: v('--story-bg'),
    fg: v('--story-fg'),
    sub: v('--story-sub'),
    value: v('--story-value'),
    font: v('--font-num'),
    border: themeId === 'paper',
  }
}

/** כרטיס הסטורי על המסך: יחס 9:16 */
export default function StoryCard(props: StoryData) {
  const p = paletteFor(props.template, props.themeId)
  const radius = props.themeId === 'warm' ? 28 : props.themeId === 'industrial' ? 4 : props.themeId === 'paper' ? 0 : 16
  return (
    <div
      className="relative flex aspect-[9/16] w-[270px] flex-col justify-between overflow-hidden p-6"
      style={{
        background: props.bgImage ? `center / cover url(${props.bgImage})` : p.bg,
        color: p.fg,
        borderRadius: radius,
        border: p.border ? `1px solid ${p.fg}` : undefined,
      }}
    >
      {props.bgImage && <div className="absolute inset-0 bg-black/55" />}
      <div className="relative flex items-center justify-between">
        <span className="text-lg font-extrabold tracking-tight">{studio.logoText}</span>
        <span className="text-xs" style={{ color: p.sub }}>
          {studio.city}
        </span>
      </div>

      <div className="relative flex flex-col gap-3">
        <span className="text-sm font-semibold" style={{ color: p.sub }}>
          {props.title}
        </span>
        <span className="text-[68px] font-extrabold leading-none" style={{ color: p.value, fontFamily: p.font }}>
          {props.metricValue}
        </span>
        <span className="text-base font-semibold" style={{ color: p.sub }}>
          {props.metricLabel}
        </span>
      </div>

      <div className="relative flex items-end justify-between text-sm">
        <span className="font-bold">{props.name}</span>
        <span style={{ color: p.sub }}>{props.date}</span>
      </div>
    </div>
  )
}

/** מייצר תמונת PNG בגודל סטורי (1080×1920) כדי להוריד או לשתף */
export async function renderStoryPng(data: StoryData): Promise<Blob> {
  const W = 1080
  const H = 1920
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const p = paletteFor(data.template, data.themeId)

  await document.fonts.load('800 120px Assistant')

  ctx.fillStyle = p.bg
  ctx.fillRect(0, 0, W, H)

  if (data.bgImage) {
    const img = new Image()
    img.src = data.bgImage
    await img.decode()
    const scale = Math.max(W / img.width, H / img.height)
    const w = img.width * scale
    const h = img.height * scale
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h)
    ctx.fillStyle = 'rgba(0,0,0,0.55)'
    ctx.fillRect(0, 0, W, H)
  }

  ctx.direction = 'rtl'
  ctx.textAlign = 'right'
  ctx.fillStyle = p.fg
  ctx.font = '800 72px Assistant'
  ctx.fillText(studio.logoText, W - 96, 150)

  ctx.font = '600 56px Assistant'
  ctx.fillStyle = p.sub
  ctx.fillText(data.title, W - 96, 1000)

  ctx.fillStyle = p.value
  ctx.font = `800 300px ${p.font.replace(/'/g, '')}`
  ctx.fillText(data.metricValue, W - 96, 1250)

  ctx.fillStyle = p.sub
  ctx.font = '600 60px Assistant'
  ctx.fillText(data.metricLabel, W - 96, 1340)

  ctx.fillStyle = p.fg
  ctx.font = '700 60px Assistant'
  ctx.fillText(data.name, W - 96, H - 150)
  ctx.fillStyle = p.sub
  ctx.font = '500 48px Assistant'
  ctx.fillText(data.date, W - 96, H - 80)

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('לא הצלחנו ליצור תמונה'))), 'image/png'),
  )
}

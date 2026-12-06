import studio from '../config/studio.json'
import { BRAND } from './retro/Retro'

export type Template = 'board' | 'plate' | 'area'

export const TEMPLATES: Array<{ id: Template; label: string }> = [
  { id: 'board', label: 'לוח WOD' },
  { id: 'plate', label: 'פולרואיד' },
  { id: 'area', label: 'כרטיס כניסה' },
]

export type StoryData = {
  template: Template
  title: string
  metricLabel: string
  metricValue: string
  name: string
  date: string
  bgImage?: string
}

/** צבעי ערכת היום של ספר המותג, כערכים לציור ה-PNG */
export const COLORS = {
  bg: '#f6eedf',
  surface: '#ede1c8',
  surface2: '#e2d0ad',
  line: '#1d1916',
  chalk: '#1d1916',
  chalkDim: '#5a5148',
  accent: '#ee4b2b',
  accentText: '#c2321a',
  accentInk: '#1d1916',
  chalkboard: '#22302b',
  marigold: '#ffb627',
}

/** כרטיס הסטורי על המסך: 9:16, בשפת המותג (נייר, דיו, צל הדפסה) */
export default function StoryCard(props: StoryData & { width?: number }) {
  const { template, title, metricLabel, metricValue, name, date, bgImage, width } = props
  return (
    <div
      className="rt-story"
      role="img"
      aria-label={`${title}: ${metricValue} ${metricLabel}, ${name}, ${date}`}
      style={width ? { width } : undefined}
    >
      <div className="rt-story-head">
        <span className="rt-studio">{studio.logoText}</span>
        <span className="rt-date">{date}</span>
      </div>

      {template === 'board' && (
        <div className="relative z-[1] mt-6 flex flex-1 flex-col gap-4">
          <div className="rt-wod">
            <h3>{title}</h3>
            <p>{metricLabel}</p>
          </div>
          <div className="font-num mt-auto text-center text-[104px] leading-[0.95] text-tomato-text [text-shadow:4px_4px_0_var(--ink)]" dir="ltr">
            {metricValue}
          </div>
        </div>
      )}

      {template === 'plate' && (
        <div className="relative z-[1] flex flex-1 flex-col items-center justify-center gap-4">
          <div className="font-title text-[26px]">{title}</div>
          <div className="rt-polaroid" style={{ width: '86%' }}>
            <span className="rt-tape" aria-hidden />
            <div
              className="rt-polaroid-photo"
              style={bgImage ? { backgroundImage: `url("${bgImage}")`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
            >
              <span className="font-num text-[84px] text-tomato-text">{metricValue}</span>
            </div>
            <div className="rt-polaroid-caption">{metricLabel}</div>
          </div>
        </div>
      )}

      {template === 'area' && (
        <div className="relative z-[1] mt-6 flex flex-1 flex-col items-center justify-center gap-4">
          <div className="rt-ticket-wrap best">
            <div className="rt-ticket" style={{ width: 240, padding: '20px 20px 18px' }}>
              <div className="rt-ticket-k">{title}</div>
              <div className="rt-ticket-n font-num" style={{ fontSize: 96 }}>
                {metricValue}
              </div>
              <div className="rt-ticket-s">{metricLabel}</div>
              <div className="rt-perf" />
              <div className="rt-code">PC · STORY</div>
            </div>
          </div>
        </div>
      )}

      <div className="rt-done" aria-hidden>
        בוצע
      </div>

      <div className="rt-story-foot">
        <p>
          <b className="font-medium">{name}</b>
          <br />
          <span className="text-ink-soft">{date}</span>
        </p>
        <img src={`${BRAND}/pulsecom-icon.svg`} alt="" />
      </div>
    </div>
  )
}

function coverDraw(ctx: CanvasRenderingContext2D, img: HTMLImageElement, W: number, H: number) {
  const scale = Math.max(W / img.width, H / img.height)
  const w = img.width * scale
  const h = img.height * scale
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h)
}

/** מייצר PNG בגודל סטורי (1080×1920) לפי התבנית, בשפת המותג, כדי להוריד או לשתף */
export async function renderStoryPng(data: StoryData): Promise<Blob> {
  const W = 1080
  const H = 1920
  await Promise.all([
    document.fonts.load('400 96px "Suez One"'),
    document.fonts.load('400 120px Shrikhand'),
    document.fonts.load('500 40px Rubik'),
    document.fonts.load('700 40px Rubik'),
    document.fonts.load('700 40px Fredoka'),
  ])

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const C = COLORS

  ctx.fillStyle = C.bg
  ctx.fillRect(0, 0, W, H)

  if (data.template === 'area' && data.bgImage) {
    const img = new Image()
    img.src = data.bgImage
    await img.decode()
    ctx.globalAlpha = 0.35
    coverDraw(ctx, img, W, H)
    ctx.globalAlpha = 1
  }

  ctx.direction = 'rtl'

  // שם הסטודיו בתג דיו, ותאריך
  ctx.fillStyle = C.chalk
  ctx.fillRect(96, 110, 360, 110)
  ctx.textAlign = 'center'
  ctx.fillStyle = C.bg
  ctx.font = '700 58px Fredoka'
  ctx.fillText(studio.logoText, 276, 178)

  if (data.template === 'board') {
    ctx.fillStyle = C.chalkboard
    ctx.fillRect(96, 430, W - 192, 560)
    ctx.textAlign = 'right'
    ctx.fillStyle = C.marigold
    ctx.font = '700 64px Fredoka'
    ctx.fillText(data.title, W - 140, 530)
    ctx.fillStyle = C.bg
    ctx.font = '500 52px Rubik'
    ctx.fillText(data.metricLabel, W - 140, 620)
    ctx.textAlign = 'center'
    ctx.fillStyle = C.accentText
    ctx.font = '400 300px Shrikhand'
    ctx.fillText(data.metricValue, W / 2, 1290)
  }

  if (data.template === 'plate') {
    ctx.fillStyle = '#fffaf0'
    ctx.strokeStyle = C.line
    ctx.lineWidth = 8
    ctx.fillRect(170, 380, 740, 900)
    ctx.strokeRect(170, 380, 740, 900)
    ctx.textAlign = 'center'
    ctx.fillStyle = C.surface2
    ctx.fillRect(210, 420, 660, 660)
    ctx.fillStyle = C.accentText
    ctx.font = '400 260px Shrikhand'
    ctx.fillText(data.metricValue, W / 2, 880)
    ctx.fillStyle = C.chalk
    ctx.font = '500 48px Rubik'
    ctx.fillText(data.metricLabel, W / 2, 1170)
    ctx.fillStyle = C.chalk
    ctx.font = '400 80px "Suez One"'
    ctx.fillText(data.title, W / 2, 1420)
  }

  if (data.template === 'area') {
    ctx.fillStyle = C.surface
    ctx.strokeStyle = C.line
    ctx.lineWidth = 10
    ctx.fillRect(160, 480, 760, 860)
    ctx.strokeRect(160, 480, 760, 860)
    ctx.textAlign = 'center'
    ctx.fillStyle = C.chalk
    ctx.font = '700 60px Fredoka'
    ctx.fillText(data.title, W / 2, 620)
    ctx.fillStyle = C.accentText
    ctx.font = '400 280px Shrikhand'
    ctx.fillText(data.metricValue, W / 2, 1030)
    ctx.fillStyle = C.chalkDim
    ctx.font = '500 48px Rubik'
    ctx.fillText(data.metricLabel, W / 2, 1140)
  }

  // חותמת "בוצע" בזווית, כמו בתצוגה
  ctx.save()
  ctx.translate(W - 230, 1480)
  ctx.rotate(-0.21)
  ctx.strokeStyle = C.accent
  ctx.lineWidth = 10
  ctx.strokeRect(-150, -55, 300, 110)
  ctx.fillStyle = C.accent
  ctx.font = '700 80px Fredoka'
  ctx.textAlign = 'center'
  ctx.fillText('בוצע', 0, 26)
  ctx.restore()

  // תחתית: שם ותאריך
  ctx.textAlign = 'right'
  ctx.fillStyle = C.chalk
  ctx.font = '700 60px Rubik'
  ctx.fillText(data.name, W - 96, H - 150)
  ctx.fillStyle = C.chalkDim
  ctx.font = '500 46px Rubik'
  ctx.fillText(data.date, W - 96, H - 80)

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('לא הצלחנו ליצור תמונה'))), 'image/png'),
  )
}

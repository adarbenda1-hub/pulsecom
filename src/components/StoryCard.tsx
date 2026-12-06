import studio from '../config/studio.json'
import { readableOn } from '../lib/color'
import { Corners, WarnStripe } from './ui'

export type Template = 'board' | 'plate' | 'area'

export const TEMPLATES: Array<{ id: Template; label: string }> = [
  { id: 'board', label: 'לוח' },
  { id: 'plate', label: 'פלטה' },
  { id: 'area', label: 'שטח' },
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

/** צבעי הטוקנים, כערכים לציור ה-PNG (הקומפוננטה עצמה משתמשת במשתני ה-CSS) */
export const COLORS = {
  bg: '#1B1C1E',
  surface: '#242629',
  surface2: '#2E3034',
  line: '#3A3D42',
  chalk: '#EEEBE5',
  chalkDim: '#9C9A94',
  accent: studio.accent,
  accentText: readableOn(studio.accent, '#1B1C1E'),
  accentInk: '#1B1C1E',
}

/** כרטיס הסטורי על המסך: יחס 9:16 */
export default function StoryCard(props: StoryData & { width?: number }) {
  const { template, title, metricLabel, metricValue, name, date, bgImage, width = 270 } = props
  return (
    <div
      className="relative flex aspect-[9/16] flex-col overflow-hidden rounded-[2px] border border-line bg-bg text-chalk"
      style={{ width }}
    >
      {template === 'area' && bgImage && (
        <div
          className="absolute inset-0"
          style={{ backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'grayscale(1) contrast(1.2)' }}
        />
      )}
      {template === 'area' && <div className="absolute inset-0 bg-bg/40" />}

      {template === 'board' && <WarnStripe className="absolute inset-x-0 top-0" />}

      <div className="relative z-[1] flex items-center justify-between p-5">
        <span className="font-title text-[26px]">{studio.logoText}</span>
        <span className="text-[12px] text-chalk-dim">{studio.city}</span>
      </div>

      {template === 'board' && (
        <div className="relative z-[1] flex flex-1 flex-col justify-center gap-3 px-5">
          <span className="font-title -rotate-1 text-[44px] text-chalk">{title}</span>
          <span className="font-num text-[124px] text-accent-text">{metricValue}</span>
          <span className="text-[16px] text-chalk-dim">{metricLabel}</span>
        </div>
      )}

      {template === 'plate' && (
        <div className="relative z-[1] flex flex-1 flex-col items-center justify-center gap-4 px-5">
          <span className="font-title text-[30px] text-chalk">{title}</span>
          <div className="flex h-[220px] w-[220px] items-center justify-center rounded-full border-[14px] border-surface-2 bg-surface">
            <div className="flex h-[168px] w-[168px] flex-col items-center justify-center rounded-full border-2 border-accent">
              <span className="font-num text-[68px] text-accent-text">{metricValue}</span>
              <span className="text-[12px] text-chalk-dim">{metricLabel}</span>
            </div>
          </div>
        </div>
      )}

      {template === 'area' && (
        <div className="relative z-[1] flex flex-1 flex-col justify-end gap-6 px-5 pb-5">
          <span className="font-title text-[30px] text-chalk">{title}</span>
          <Corners className="self-start px-4 py-2">
            <span className="font-num text-[84px] text-accent-text">{metricValue}</span>
          </Corners>
          <span className="text-[14px] text-chalk-dim">{metricLabel}</span>
        </div>
      )}

      <div className="relative z-[1] flex items-end justify-between p-5 text-sm">
        <span className="font-medium text-chalk">{name}</span>
        <span className="text-chalk-dim">{date}</span>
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

/** מייצר PNG בגודל סטורי (1080×1920) לפי התבנית, כדי להוריד או לשתף */
export async function renderStoryPng(data: StoryData): Promise<Blob> {
  const W = 1080
  const H = 1920
  await Promise.all([
    document.fonts.load('700 96px Karantina'),
    document.fonts.load('800 120px "Barlow Condensed"'),
    document.fonts.load('500 40px Rubik'),
    document.fonts.load('700 40px Rubik'),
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
    ctx.filter = 'grayscale(1) contrast(1.2)'
    coverDraw(ctx, img, W, H)
    ctx.filter = 'none'
    ctx.fillStyle = 'rgba(27,28,30,0.4)'
    ctx.fillRect(0, 0, W, H)
  }

  ctx.direction = 'rtl'

  if (data.template === 'board') {
    // פס אזהרה בראש: פסים אלכסוניים בכתום על בטון
    ctx.fillStyle = C.accent
    ctx.fillRect(0, 0, W, 24)
    ctx.strokeStyle = C.bg
    ctx.lineWidth = 8
    for (let x = -24; x < W; x += 32) {
      ctx.beginPath()
      ctx.moveTo(x, 24)
      ctx.lineTo(x + 24, 0)
      ctx.stroke()
    }
    ctx.save()
    ctx.textAlign = 'right'
    ctx.translate(W - 96, 760)
    ctx.rotate(-0.017)
    ctx.fillStyle = C.chalk
    ctx.font = '700 150px Karantina'
    ctx.fillText(data.title, 0, 0)
    ctx.restore()
    ctx.textAlign = 'right'
    ctx.fillStyle = C.accentText
    ctx.font = '800 380px "Barlow Condensed"'
    ctx.fillText(data.metricValue, W - 96, 1130)
    ctx.fillStyle = C.chalkDim
    ctx.font = '500 56px Rubik'
    ctx.fillText(data.metricLabel, W - 96, 1230)
  }

  if (data.template === 'plate') {
    ctx.beginPath()
    ctx.arc(W / 2, 860, 330, 0, Math.PI * 2)
    ctx.fillStyle = C.surface2
    ctx.fill()
    ctx.beginPath()
    ctx.arc(W / 2, 860, 260, 0, Math.PI * 2)
    ctx.fillStyle = C.surface
    ctx.fill()
    ctx.beginPath()
    ctx.arc(W / 2, 860, 200, 0, Math.PI * 2)
    ctx.strokeStyle = C.accent
    ctx.lineWidth = 6
    ctx.stroke()
    ctx.textAlign = 'center'
    ctx.fillStyle = C.accentText
    ctx.font = '800 220px "Barlow Condensed"'
    ctx.fillText(data.metricValue, W / 2, 920)
    ctx.fillStyle = C.chalkDim
    ctx.font = '500 44px Rubik'
    ctx.fillText(data.metricLabel, W / 2, 1010)
    ctx.textAlign = 'center'
    ctx.fillStyle = C.chalk
    ctx.font = '700 84px Karantina'
    ctx.fillText(data.title, W / 2, 1300)
  }

  if (data.template === 'area') {
    // מסגרת סימון רצפה בכתום, והנתון בפינה
    ctx.setLineDash([28, 18])
    ctx.strokeStyle = C.accent
    ctx.lineWidth = 6
    ctx.strokeRect(40, 40, W - 80, H - 80)
    ctx.setLineDash([])
    ctx.textAlign = 'left'
    ctx.fillStyle = C.accentText
    ctx.font = '800 300px "Barlow Condensed"'
    ctx.fillText(data.metricValue, 96, 1480)
    ctx.fillStyle = C.chalk
    ctx.font = '700 80px Karantina'
    ctx.fillText(data.title, 96, 1380)
    ctx.fillStyle = C.chalkDim
    ctx.font = '500 48px Rubik'
    ctx.fillText(data.metricLabel, 96, 1560)
  }

  // כותרת ותחתית משותפות
  ctx.textAlign = 'right'
  ctx.fillStyle = C.chalk
  ctx.font = '700 84px Karantina'
  ctx.fillText(studio.logoText, W - 96, 150)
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

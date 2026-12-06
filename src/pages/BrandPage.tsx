import type { CSSProperties, ReactNode } from 'react'
import { IconPulse, WordmarkPulse } from '../components/LogoPulse'
import { backgroundUrl } from '../lib/backgrounds'

/** עמוד הלוגו הסופי: המילה, הגרסה הכהה, מעל תמונה, והאייקון בגדלים */
export default function BrandPage() {
  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-3">
        <h1 className="font-title text-[44px] leading-[1.05] text-ink">הלוגו</h1>
        <p className="max-w-2xl text-[15px] text-ink-soft">
          הדופק מחליף את המילה pulse, ואחריו com. הפעימה בעגבנייה, ה-com בדיו. כל הקווים בעובי גזע האותיות.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card label="על נייר">
          <WordmarkPulse id="a" accent className="h-auto w-full max-w-[600px]" />
        </Card>
        <Card label="על כהה" dark>
          <WordmarkPulse id="a" tone="paper" accent className="h-auto w-full max-w-[600px]" />
        </Card>
        <Card
          label="לבן מעל תמונה"
          style={{ backgroundImage: `linear-gradient(rgba(27,28,30,0.6), rgba(27,28,30,0.6)), url("${backgroundUrl('concrete')}")`, backgroundSize: 'cover' }}
        >
          <WordmarkPulse id="a" tone="paper" accent className="h-auto w-full max-w-[600px]" />
        </Card>
        <Card label="32px גובה">
          <WordmarkPulse id="a" accent className="h-[32px] w-auto" />
        </Card>
      </div>

      <div className="flex flex-wrap items-end gap-10 border border-line bg-paper-2 p-8">
        <IconPulse className="h-[160px] w-[160px]" />
        <IconPulse className="h-[64px] w-[64px]" />
        <IconPulse className="h-[32px] w-[32px]" />
        <span className="text-[13px] text-ink-soft">אייקון ו-favicon: 160px, 64px, 32px</span>
      </div>
    </div>
  )
}

function Card({
  label,
  dark = false,
  style,
  children,
}: {
  label: string
  dark?: boolean
  style?: CSSProperties
  children: ReactNode
}) {
  return (
    <div
      className={`flex min-h-[220px] flex-col justify-between gap-6 border border-line p-6 ${dark ? 'bg-ink' : 'bg-paper-2'}`}
      style={style}
    >
      <span className={`text-[13px] ${dark ? 'text-paper/70' : 'text-ink-soft'}`}>{label}</span>
      <div className="flex flex-1 items-center justify-center">{children}</div>
    </div>
  )
}

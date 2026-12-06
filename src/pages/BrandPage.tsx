import type { CSSProperties, ReactNode } from 'react'
import { IconPulse, WordmarkPulse, type VariantId } from '../components/LogoPulse'
import { backgroundUrl } from '../lib/backgrounds'

const VARIANTS: Array<{ id: VariantId; title: string; note: string }> = [
  {
    id: 'a',
    title: 'א. דופק + com',
    note: 'קו ישר קצר, פעימה אחת, וקו ישר שנגמר לפני ה-c. הפעימה בעגבנייה, ה-com בדיו.',
  },
  {
    id: 'b',
    title: 'ב. הקו הופך ל-c (מועדפת)',
    note: 'אותו קו, בלי הרמת עט: אחרי הפעימה הוא מתעגל לתוך ה-c, וה-c היא סוף הקו. אחריה om.',
  },
  {
    id: 'c',
    title: 'ג. דופק + "קום"',
    note: 'אותו דופק, ואחריו "קום" בפונט דק. הקו מגיע מימין ונגמר לפני ה-ק.',
  },
]

/** עמוד בחירת לוגו: שלוש גרסאות, כל אחת בנייר, בכהה, מעל תמונה ו-32px */
export default function BrandPage() {
  return (
    <div className="flex flex-col gap-16">
      <div className="flex flex-col gap-3">
        <h1 className="font-title text-[44px] leading-[1.05] text-ink">הלוגו</h1>
        <p className="max-w-2xl text-[15px] text-ink-soft">
          הדופק מחליף את המילה pulse. פונט Outfit ו-Rubik במשקל 300. כל הקווים בעובי גזע האותיות.
        </p>
      </div>

      {VARIANTS.map(({ id, title, note }) => (
        <section key={id} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 border-b border-line pb-3">
            <h2 className="font-title text-[30px] leading-[1.05] text-ink">{title}</h2>
            <p className="text-[14px] text-ink-soft">{note}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card label="על נייר">
              <WordmarkPulse id={id} accent className="h-auto w-full max-w-[600px]" />
            </Card>
            <Card label="על כהה" dark>
              <WordmarkPulse id={id} tone="paper" accent className="h-auto w-full max-w-[600px]" />
            </Card>
            <Card
              label="לבן מעל תמונה"
              style={{ backgroundImage: `linear-gradient(rgba(27,28,30,0.6), rgba(27,28,30,0.6)), url("${backgroundUrl('concrete')}")`, backgroundSize: 'cover' }}
            >
              <WordmarkPulse id={id} tone="paper" accent className="h-auto w-full max-w-[600px]" />
            </Card>
            <Card label="32px גובה, על נייר">
              <WordmarkPulse id={id} accent className="h-[32px] w-auto" />
            </Card>
          </div>

          <div className="flex flex-wrap items-end gap-10 border border-line bg-paper-2 p-8">
            <IconPulse id={id} className="h-[160px] w-[160px]" />
            <IconPulse id={id} className="h-[64px] w-[64px]" />
            <IconPulse id={id} className="h-[32px] w-[32px]" />
            <span className="text-[13px] text-ink-soft">אייקון משותף: 160px, 64px, 32px</span>
          </div>
        </section>
      ))}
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

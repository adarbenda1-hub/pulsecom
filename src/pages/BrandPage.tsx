import type { CSSProperties, ReactNode } from 'react'
import { IconV3, WordmarkV3, type VariantId } from '../components/LogoV3'
import { backgroundUrl } from '../lib/backgrounds'

const VARIANTS: Array<{ id: VariantId; title: string; note: string }> = [
  {
    id: 'a',
    title: 'א. ה-l היא הפעימה',
    note: 'קו אמצע דק נכנס משמאל. ה-l היא הקפיצה של הפעימה. הפעימה בעגבנייה, האותיות בדיו.',
  },
  {
    id: 'b',
    title: 'ב. L בקו אחד, דק',
    note: 'ה-l כקו רציף אחד: גזע, רגל, פעימה קטנה וחדה, וחזרה לקו שנגמר לפני ה-s.',
  },
  {
    id: 'c',
    title: 'ג. מילה נקייה וסימן',
    note: 'pulsecom רגילה, ולפניה סימן נפרד: פעימה אחת בקו דק בתוך עיגול דק.',
  },
]

/** עמוד בחירת לוגו: שלוש גרסאות, כל אחת בנייר, בכהה, מעל תמונה, ובגדלי אייקון */
export default function BrandPage() {
  return (
    <div className="flex flex-col gap-16">
      <div className="flex flex-col gap-3">
        <h1 className="font-title text-[44px] leading-[1.05] text-ink">הלוגו</h1>
        <p className="max-w-2xl text-[15px] text-ink-soft">
          שלוש גרסאות בפונט Outfit במשקל 300, באותיות קטנות. כל הקווים בעובי גזע האותיות, עם פינות חדות.
        </p>
      </div>

      {VARIANTS.map(({ id, title, note }) => (
        <section key={id} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 border-b border-line pb-3">
            <h2 className="font-title text-[30px] leading-[1.05] text-ink">{title}</h2>
            <p className="text-[14px] text-ink-soft">{note}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card label="על נייר, הפעימה בעגבנייה">
              <WordmarkV3 id={id} accent className="h-auto w-full max-w-[600px]" />
            </Card>
            <Card label="על נייר, הכול בדיו">
              <WordmarkV3 id={id} accent={false} className="h-auto w-full max-w-[600px]" />
            </Card>
            <Card label="על כהה" dark>
              <WordmarkV3 id={id} tone="paper" accent className="h-auto w-full max-w-[600px]" />
            </Card>
            <Card
              label="לבן מעל תמונה"
              style={{ backgroundImage: `linear-gradient(rgba(27,28,30,0.6), rgba(27,28,30,0.6)), url("${backgroundUrl('concrete')}")`, backgroundSize: 'cover' }}
            >
              <WordmarkV3 id={id} tone="paper" accent={false} className="h-auto w-full max-w-[600px]" />
            </Card>
          </div>

          <div className="flex flex-wrap items-end gap-10 border border-line bg-paper-2 p-8">
            <IconV3 id={id} className="h-[160px] w-[160px]" />
            <IconV3 id={id} className="h-[64px] w-[64px]" />
            <IconV3 id={id} className="h-[32px] w-[32px]" />
            <span className="text-[13px] text-ink-soft">אייקון: 160px, 64px, 32px</span>
            <div className="ms-auto flex items-center gap-4">
              <WordmarkV3 id={id} accent className="h-[32px] w-auto" />
              <span className="text-[13px] text-ink-soft">32px גובה</span>
            </div>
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
      className={`flex min-h-[260px] flex-col justify-between gap-6 border border-line p-6 ${
        dark ? 'bg-ink' : 'bg-paper-2'
      }`}
      style={style}
    >
      <span className={`text-[13px] ${dark ? 'text-paper/70' : 'text-ink-soft'}`}>{label}</span>
      <div className="flex flex-1 items-center justify-center">{children}</div>
    </div>
  )
}

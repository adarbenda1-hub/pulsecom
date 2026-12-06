import Logo, { LogoMark } from '../components/Logo'

/** עמוד לבדיקת הלוגו: הגרסאות בגדלים שונים, כולל favicon ב-32px */
export default function BrandPage() {
  return (
    <div className="flex flex-col gap-12">
      <h1 className="font-title text-[44px] leading-[1.05] text-ink">הלוגו</h1>

      <section className="flex flex-col gap-4 border border-line bg-paper-2 p-8">
        <span className="text-[13px] text-ink-soft">מילולי, על נייר</span>
        <Logo variant="wordmark" className="h-auto w-full max-w-[640px]" />
      </section>

      <div className="grid gap-8 md:grid-cols-2">
        <section className="flex flex-col items-center gap-4 border border-line bg-paper-2 p-8">
          <span className="self-start text-[13px] text-ink-soft">מדבקה עגולה</span>
          <Logo variant="badge" className="h-[300px] w-[300px]" />
        </section>
        <section className="flex flex-col gap-6 border border-line bg-paper-2 p-8">
          <span className="text-[13px] text-ink-soft">סימן לאייקון (ריבוע עגבנייה)</span>
          <div className="flex items-end gap-8">
            <LogoMark className="h-[160px] w-[160px]" />
            <LogoMark className="h-[64px] w-[64px]" />
            <LogoMark className="h-[32px] w-[32px]" />
          </div>
          <span className="text-[13px] text-ink-soft">32px: ה-L והפעימה נשארים קריאים</span>
        </section>
      </div>

      <section className="flex flex-col gap-4 border border-line bg-paper-2 p-8">
        <span className="text-[13px] text-ink-soft">בגודל קטן (אותו מילולי ב-32px גובה)</span>
        <Logo variant="wordmark" className="h-[32px] w-auto" />
      </section>
    </div>
  )
}

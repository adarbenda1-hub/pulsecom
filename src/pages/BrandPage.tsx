import Logo, { LogoBadge, LogoIcon } from '../components/Logo'

/** עמוד לבדיקת הלוגו: שתי גרסאות זו לצד זו, והסימנים בגדלים שונים */
export default function BrandPage() {
  return (
    <div className="flex flex-col gap-12">
      <h1 className="font-title text-[44px] leading-[1.05] text-ink">הלוגו</h1>

      <div className="grid gap-8">
        <section className="flex flex-col gap-4 border border-line bg-paper-2 p-8">
          <span className="text-[13px] text-ink-soft">א. ה-L בדיו, כמו שאר האותיות</span>
          <Logo lColor="ink" className="h-auto w-full max-w-[640px]" />
        </section>
        <section className="flex flex-col gap-4 border border-line bg-paper-2 p-8">
          <span className="text-[13px] text-ink-soft">ב. ה-L בעגבנייה, כל השאר בדיו</span>
          <Logo lColor="tomato" className="h-auto w-full max-w-[640px]" />
        </section>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <section className="flex flex-col items-center gap-4 border border-line bg-paper-2 p-8">
          <span className="self-start text-[13px] text-ink-soft">מדבקה עגולה</span>
          <LogoBadge className="h-[300px] w-[300px]" />
        </section>
        <section className="flex flex-col gap-6 border border-line bg-paper-2 p-8">
          <span className="text-[13px] text-ink-soft">אייקון: 160px, 64px, 32px</span>
          <div className="flex items-end gap-8">
            <LogoIcon className="h-[160px] w-[160px]" />
            <LogoIcon className="h-[64px] w-[64px]" />
            <LogoIcon className="h-[32px] w-[32px]" />
          </div>
        </section>
      </div>

      <section className="flex flex-col gap-4 border border-line bg-paper-2 p-8">
        <span className="text-[13px] text-ink-soft">בגודל הכותרת (32px גובה), גרסה א</span>
        <Logo lColor="ink" className="h-[32px] w-auto" />
      </section>
    </div>
  )
}

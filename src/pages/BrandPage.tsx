import { BRAND, BrandLogo, EntryTickets, Medal, Patch, PunchCard, Polaroid, RetroButton, ScratchTrivia, Shaker, WodBoard } from '../components/retro/Retro'

const SWATCHES = [
  ['paper', 'נייר', 'var(--paper)'],
  ['card', 'קרטון', 'var(--card)'],
  ['kraft', 'קראפט', 'var(--kraft)'],
  ['ink', 'דיו', 'var(--ink)'],
  ['tomato', 'עגבנייה', 'var(--tomato)'],
  ['marigold', 'צהוב', 'var(--marigold)'],
  ['pool', 'בריכה', 'var(--pool)'],
  ['bubblegum', 'ורוד מסטיק', 'var(--bubblegum)'],
  ['chalkboard', 'לוח גיר', 'var(--chalkboard)'],
] as const

/** עמוד המותג: הלוגו, הצבעים, הכפתורים והחפצים, בשפה של ספר המותג */
export default function BrandPage() {
  return (
    <div className="flex flex-col gap-16">
      <section className="flex flex-col gap-6">
        <h1 className="font-title text-[44px] leading-[1.05]">PulseCom</h1>
        <p className="max-w-2xl text-[16px] text-ink-soft">קום. המועדון מחכה.</p>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex items-center justify-center border-2 border-ink bg-card p-10 shadow-[var(--shadow-print)]">
            <img src={`${BRAND}/pulsecom-logo-paper.svg`} alt="PulseCom" className="h-auto w-full max-w-[460px]" />
          </div>
          <div className="flex items-center justify-center border-2 border-ink bg-ink p-10 shadow-[var(--shadow-print)]">
            <img src={`${BRAND}/pulsecom-logo-night.svg`} alt="PulseCom" className="h-auto w-full max-w-[460px]" />
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-8 border-2 border-ink bg-card p-8">
          <img src={`${BRAND}/pulsecom-icon.svg`} alt="אייקון PulseCom" className="h-[160px] w-[160px]" />
          <img src={`${BRAND}/pulsecom-icon.svg`} alt="" className="h-[64px] w-[64px]" />
          <img src={`${BRAND}/pulsecom-icon.svg`} alt="" className="h-[32px] w-[32px]" />
          <div className="ms-auto flex items-center gap-4">
            <BrandLogo className="h-[32px] w-auto" />
            <span className="text-[13px] text-ink-soft">32px גובה</span>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="font-title text-[30px]">צבעים</h2>
        <div className="grid grid-cols-3 gap-3 md:grid-cols-9">
          {SWATCHES.map(([id, label, value]) => (
            <div key={id} className="flex flex-col gap-2 text-[13px]">
              <div className="h-16 border-2 border-ink" style={{ background: value }} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="font-title text-[30px]">כפתורים</h2>
        <div className="flex flex-wrap gap-4">
          <RetroButton variant="primary">צור סטורי</RetroButton>
          <RetroButton variant="second">שיתוף</RetroButton>
          <RetroButton variant="sun">גלו את התשובה</RetroButton>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="font-title text-[30px]">חפצים</h2>
        <PunchCard count={9} label="כרטיסיית אימונים · BOX 7" title="דצמבר של נועה" line="עוד 11 ניקובים, ואימון חבר עלינו." tag="ציפור בוקר" />
        <EntryTickets
          label="הקצב היומי"
          items={[
            { key: 'b', label: 'בוקר', value: '14', sub: '06:00 עד 11:00', code: 'PC · 01', best: true },
            { key: 'n', label: 'צהריים', value: '2', sub: '11:00 עד 17:00', code: 'PC · 02' },
            { key: 'e', label: 'ערב', value: '5', sub: '17:00 עד 22:00', code: 'PC · 03' },
          ]}
        />
        <div className="flex flex-wrap items-center justify-center gap-10">
          <Patch tone="marigold" title="ציפור בוקר" sub="6:00 בבוקר" />
          <Patch tone="pool" title="הקבוע של שישי" sub="שמונה חודשים ברצף" />
          <Patch tone="tomato" title="לא מוותר על WOD" />
        </div>
        <Medal caption="שיא אישי בדדליפט: 80 ק״ג" sub="שבע וחצי קילו יותר מנובמבר." />
        <div className="grid gap-10 md:grid-cols-2">
          <Shaker
            label="סוגי השיעורים"
            layers={[
              { label: 'כוח', value: 6, color: 'var(--tomato)' },
              { label: 'קרדיו', value: 3, color: 'var(--marigold)' },
              { label: 'גמישות', value: 1, color: 'var(--pool)' },
            ]}
          />
          <ScratchTrivia question="כמה אימונים נרשמו לנועה בדצמבר?" answer="9" />
          <Polaroid caption="נובמבר, חדר הכושר">
            <span className="font-num text-[64px] text-tomato-text">11</span>
          </Polaroid>
          <WodBoard title="WOD היום" lines={['5 סבבים', '10 ח׳ נוכחה', '20 שכיבות', '400 מ׳ ריצה']} />
        </div>
      </section>
    </div>
  )
}

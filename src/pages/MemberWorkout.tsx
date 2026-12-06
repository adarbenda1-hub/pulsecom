import { useState } from 'react'
import { Link } from 'react-router-dom'
import { buttonClass, Card, Stat } from '../components/ui'
import { EntryTickets, PunchCard, RetroButton, type TicketItem } from '../components/retro/Retro'
import studio from '../config/studio.json'
import { CURRENT_MEMBER_ID, formatDate, workoutsPhrase } from '../lib/display'
import { now } from '../lib/clock'
import { DAY } from '../lib/metrics'
import { getState, setStatus } from '../lib/store'
import { STATUS_LABEL, type MemberStatus } from '../lib/types'

const STATUS_OPTIONS: Array<{ value: MemberStatus | undefined; label: string }> = [
  { value: undefined, label: 'פעיל' },
  { value: 'reserve', label: STATUS_LABEL.reserve },
  { value: 'injured', label: STATUS_LABEL.injured },
  { value: 'returned', label: STATUS_LABEL.returned },
]

/** חלוקת האימונים החודשיים לחלקי היום, לפי שעת האימון */
function dayParts(list: Array<{ date: string }>, monthRef: Date): TicketItem[] {
  const counts = { בוקר: 0, צהריים: 0, ערב: 0 }
  for (const w of list) {
    const d = new Date(w.date)
    if (d.getMonth() !== monthRef.getMonth() || d.getFullYear() !== monthRef.getFullYear()) continue
    const h = d.getHours()
    if (h < 11) counts['בוקר']++
    else if (h < 17) counts['צהריים']++
    else counts['ערב']++
  }
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
  const sub: Record<string, string> = { בוקר: '06:00 עד 11:00', צהריים: '11:00 עד 17:00', ערב: '17:00 עד 22:00' }
  return (Object.keys(counts) as Array<keyof typeof counts>).map((k, i) => ({
    key: k,
    label: k,
    value: String(counts[k]),
    sub: sub[k],
    code: `PC · 0${i + 1}`,
    best: k === best && counts[k] > 0,
  }))
}

export default function MemberWorkout() {
  const [, setVersion] = useState(0)
  const { workouts, members } = getState()
  const me = members.find((m) => m.id === CURRENT_MEMBER_ID)!
  const mine = workouts.filter((w) => w.memberId === me.id)
  const last = mine[0]

  const t = now()
  const monthRef = new Date(t)
  const thisWeek = mine.filter((w) => Date.parse(w.date) >= t - 7 * DAY).length
  const thisMonth = mine.filter((w) => {
    const d = new Date(w.date)
    return d.getMonth() === monthRef.getMonth() && d.getFullYear() === monthRef.getFullYear()
  }).length

  function chooseStatus(value: MemberStatus | undefined) {
    setStatus(me.id, value)
    setVersion((v) => v + 1)
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className="font-title text-[26px] text-chalk-dim">{studio.name}</span>
        <p className="text-[15px] text-chalk-dim">שלום, {me.firstName}</p>
        <h1 className="font-title text-[52px] text-chalk">האימון שלך הסתיים</h1>
      </div>

      <PunchCard
        count={thisMonth}
        label="כרטיסיית אימונים"
        title={`החודש של ${me.firstName}`}
        line={thisMonth >= 20 ? 'הכרטיסייה מלאה. כל הכבוד.' : `עוד ${20 - thisMonth} ניקובים, ואימון חבר עלינו.`}
        tag={thisMonth >= 8 ? 'ציפור בוקר' : undefined}
      />

      <EntryTickets label="הקצב היומי של החודש" items={dayParts(mine, monthRef)} />

      {last && (
        <Card className="flex flex-col gap-4 p-6">
          <div className="flex items-center justify-between text-sm text-chalk-dim">
            <span>{last.title}</span>
            <span>{formatDate(last.date)}</span>
          </div>
          <div className="font-num text-[64px] leading-none text-accent-text">{last.metricValue}</div>
          <div className="text-[14px] text-chalk-dim">{last.metricLabel}</div>
          <div className="grid grid-cols-2 gap-3">
            <Stat label="אימונים החודש" value={String(thisMonth)} />
            <Stat label="רצף שבועי" value={String(thisWeek)} hint={`${workoutsPhrase(thisWeek)} השבוע`} featured />
          </div>
          <Link to={`/member/story/${last.id}`} className={`${buttonClass('primary', true)} no-underline`}>
            צור סטורי
          </Link>
        </Card>
      )}

      <Card className="flex flex-col gap-4">
        <h2 className="font-title text-[30px] text-chalk">הסטטוס שלך</h2>
        <p className="text-sm text-chalk-dim">מי שבמילואים או בפציעה לא נחשב אצל המאמן כמי שהפסיק לשתף.</p>
        <div className="grid grid-cols-2 gap-2">
          {STATUS_OPTIONS.map((o) => {
            const selected = me.status === o.value
            return (
              <button
                key={o.label}
                type="button"
                aria-pressed={selected}
                onClick={() => chooseStatus(o.value)}
                className={`min-h-[52px] rounded-[2px] text-[15px] font-medium hover:bg-surface-2 ${
                  selected ? 'border-2 border-accent text-chalk' : 'border border-line text-chalk-dim'
                }`}
              >
                {o.label}
              </button>
            )
          })}
        </div>
      </Card>

      <p className="text-sm text-chalk-dim">
        הסטורי כולל רק את הנתון שבחרת. שם מלא יופיע רק אם הפעלת את האפשרות בהגדרות הפרטיות.
      </p>
    </div>
  )
}


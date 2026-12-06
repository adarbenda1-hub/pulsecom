import { useState } from 'react'
import { Link } from 'react-router-dom'
import { buttonClass, Card, Corners, Stat } from '../components/ui'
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

      {last && (
        <Card className="flex flex-col gap-6 p-6">
          <div className="flex items-center justify-between text-sm text-chalk-dim">
            <span>{last.title}</span>
            <span>{formatDate(last.date)}</span>
          </div>
          <div className="text-[13px] tracking-[0.04em] text-chalk-dim">{last.metricLabel}</div>
          <Corners className="self-start px-5 py-4">
            <div className="font-num text-[96px] text-accent-text">{last.metricValue}</div>
          </Corners>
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


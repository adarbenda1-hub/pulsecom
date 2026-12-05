import { useState } from 'react'
import { Link } from 'react-router-dom'
import StatTile from '../components/StatTile'
import { CURRENT_MEMBER_ID, formatDate } from '../lib/display'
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

  function chooseStatus(value: MemberStatus | undefined) {
    setStatus(me.id, value)
    setVersion((v) => v + 1)
  }
  const mine = workouts.filter((w) => w.memberId === me.id)
  const last = mine[0]
  const now = Date.now()
  const thisWeek = mine.filter((w) => Date.parse(w.date) >= now - 7 * DAY).length
  const thisMonth = mine.filter((w) => {
    const d = new Date(w.date)
    const n = new Date()
    return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear()
  }).length

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <div>
        <p className="text-sm text-white/50">שלום {me.firstName}</p>
        <h1 className="mt-1 text-4xl font-extrabold leading-tight">האימון שלך הסתיים</h1>
      </div>

      {last && (
        <div className="flex flex-col gap-5 rounded-3xl bg-white/[0.05] p-6">
          <div className="flex items-center justify-between text-sm text-white/60">
            <span>{last.title}</span>
            <span>{formatDate(last.date)}</span>
          </div>
          <div>
            <div className="text-sm text-white/60">{last.metricLabel}</div>
            <div className="text-6xl font-extrabold text-[var(--accent)]">{last.metricValue}</div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <StatTile label="אימונים החודש" value={String(thisMonth)} />
            <StatTile label="השבוע" value={String(thisWeek)} hint={`${thisWeek} אימונים השבוע`} />
          </div>
          <Link
            to={`/member/story/${last.id}`}
            className="rounded-full bg-[var(--accent)] py-4 text-center text-lg font-bold text-black"
          >
            צור סטורי
          </Link>
        </div>
      )}

      <section className="flex flex-col gap-3 rounded-3xl bg-white/[0.05] p-6">
        <h2 className="text-lg font-bold">הסטטוס שלך</h2>
        <p className="text-sm text-white/60">מי שבמילואים או בפציעה לא נחשב אצל המאמן כמי שהפסיק לשתף.</p>
        <div className="grid grid-cols-2 gap-2">
          {STATUS_OPTIONS.map((o) => (
            <button
              key={o.label}
              type="button"
              aria-pressed={me.status === o.value}
              onClick={() => chooseStatus(o.value)}
              className={`rounded-full py-3 text-sm font-bold ${
                me.status === o.value ? 'bg-[var(--accent)] text-black' : 'bg-white/10 text-white/80'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </section>

      <p className="text-sm text-white/50">
        הסטורי כולל רק את הנתון שבחרת. שם מלא יופיע רק אם הפעלת את האפשרות בהגדרות הפרטיות.
      </p>
    </div>
  )
}

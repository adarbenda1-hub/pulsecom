import { Link } from 'react-router-dom'
import StatTile from '../components/StatTile'
import { CURRENT_MEMBER_ID, formatDate } from '../lib/display'
import { DAY } from '../lib/metrics'
import { getState } from '../lib/store'

export default function MemberWorkout() {
  const { workouts, members } = getState()
  const me = members.find((m) => m.id === CURRENT_MEMBER_ID)!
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

      <p className="text-sm text-white/50">
        הסטורי כולל רק את הנתון שבחרת. שם מלא יופיע רק אם הפעלת את האפשרות בהגדרות הפרטיות.
      </p>
    </div>
  )
}

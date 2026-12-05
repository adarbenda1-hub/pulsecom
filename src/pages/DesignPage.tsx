import { Link } from 'react-router-dom'
import StoryCard from '../components/StoryCard'
import studio from '../config/studio.json'
import { CURRENT_MEMBER_ID, formatDate } from '../lib/display'
import { getState } from '../lib/store'
import { THEMES, themeStyle } from '../lib/themes'
import MemberWorkout from './MemberWorkout'

/** עמוד השוואה זמני: מסך המתאמן וכרטיס הסטורי בכל ערכה, זה לצד זה */
export default function DesignPage() {
  const { workouts, members } = getState()
  const me = members.find((m) => m.id === CURRENT_MEMBER_ID)!
  const last = workouts.find((w) => w.memberId === me.id)!

  return (
    <div className="-mx-5 -my-10 flex flex-col">
      <div className="px-5 py-6">
        <p className="text-sm text-muted">{studio.name} · השוואת ערכות עיצוב (זמני)</p>
        <Link to="/member" className="text-sm underline">חזרה לאפליקציה</Link>
      </div>

      {THEMES.map((t) => (
        <section
          key={t.id}
          data-theme={t.id}
          style={themeStyle(t.id)}
          className="flex flex-col gap-8 bg-app px-5 py-10 text-fg"
        >
          <div className="floor-mark" />
          <h2 className="text-3xl font-extrabold">{t.label}</h2>
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div className="max-w-md">
              <MemberWorkout />
            </div>
            <div className="flex flex-col gap-3">
              <span className="text-sm text-muted">כרטיס סטורי</span>
              <StoryCard
                template="theme"
                themeId={t.id}
                title={last.title}
                metricLabel={last.metricLabel}
                metricValue={last.metricValue}
                name={me.showFullName ? `${me.firstName} ${me.lastInitial}׳` : me.nickname}
                date={formatDate(last.date)}
              />
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}

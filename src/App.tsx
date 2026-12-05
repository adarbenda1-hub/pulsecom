import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import studio from './config/studio.json'
import { resetDemo } from './lib/store'
import CoachDashboard from './pages/CoachDashboard'
import MemberWorkout from './pages/MemberWorkout'
import ReferralLanding from './pages/ReferralLanding'
import StoryMaker from './pages/StoryMaker'

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-baseline gap-3">
            <span className="text-xl font-extrabold tracking-tight">PulseCom</span>
            <span className="text-sm text-white/50">{studio.name}</span>
          </div>
          <nav className="flex items-center gap-2 text-sm">
            <NavLink
              to="/member"
              className={({ isActive }) =>
                `rounded-full px-4 py-2 ${isActive ? 'bg-[var(--accent)] font-bold text-black' : 'text-white/70 hover:text-white'}`
              }
            >
              מתאמן
            </NavLink>
            <NavLink
              to="/coach"
              className={({ isActive }) =>
                `rounded-full px-4 py-2 ${isActive ? 'bg-[var(--accent)] font-bold text-black' : 'text-white/70 hover:text-white'}`
              }
            >
              מאמן
            </NavLink>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('לאפס את הנתונים לדמו המקורי?')) {
                  resetDemo()
                  window.location.reload()
                }
              }}
              className="rounded-full px-3 py-2 text-white/40 hover:text-white"
            >
              איפוס דמו
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        <Routes>
          <Route path="/" element={<Navigate to="/member" replace />} />
          <Route path="/member" element={<MemberWorkout />} />
          <Route path="/member/story/:workoutId" element={<StoryMaker />} />
          <Route path="/r/:code" element={<ReferralLanding />} />
          <Route path="/coach" element={<CoachDashboard />} />
          <Route path="*" element={<Navigate to="/member" replace />} />
        </Routes>
      </main>
    </div>
  )
}

import { useState } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import studio from './config/studio.json'
import { resetDemo } from './lib/store'
import { getTheme, setTheme, THEMES, themeStyle, type ThemeId } from './lib/themes'
import CoachDashboard from './pages/CoachDashboard'
import DesignPage from './pages/DesignPage'
import MemberWorkout from './pages/MemberWorkout'
import ReferralLanding from './pages/ReferralLanding'
import StoryMaker from './pages/StoryMaker'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-2 ${isActive ? 'bg-[var(--accent)] font-bold text-on-accent' : 'text-muted hover:text-fg'}`

export default function App() {
  const [theme, setThemeState] = useState<ThemeId>(getTheme())

  function chooseTheme(id: ThemeId) {
    setTheme(id)
    setThemeState(id)
  }

  return (
    <div data-theme={theme} style={themeStyle(theme)} className="min-h-screen bg-app text-fg">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-baseline gap-3">
            <span className="text-xl font-extrabold tracking-tight">PulseCom</span>
            <span className="text-sm text-muted">{studio.name}</span>
          </div>
          <nav className="flex flex-wrap items-center gap-2 text-sm">
            <NavLink to="/member" className={navClass}>
              מתאמן
            </NavLink>
            <NavLink to="/coach" className={navClass}>
              מאמן
            </NavLink>
            <div role="group" aria-label="ערכת עיצוב" className="flex items-center gap-1 rounded-full border border-line px-1 py-1">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={theme === t.id}
                  onClick={() => chooseTheme(t.id)}
                  className={`rounded-full px-3 py-1 ${theme === t.id ? 'bg-surface-2 font-bold text-fg' : 'text-muted hover:text-fg'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('לאפס את הנתונים לדמו המקורי?')) {
                  resetDemo()
                  window.location.reload()
                }
              }}
              className="rounded-full px-3 py-2 text-muted hover:text-fg"
            >
              איפוס דמו
            </button>
          </nav>
        </div>
        <div className="floor-mark" />
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        <Routes>
          <Route path="/" element={<Navigate to="/member" replace />} />
          <Route path="/member" element={<MemberWorkout />} />
          <Route path="/member/story/:workoutId" element={<StoryMaker />} />
          <Route path="/r/:code" element={<ReferralLanding />} />
          <Route path="/coach" element={<CoachDashboard />} />
          <Route path="/design" element={<DesignPage />} />
          <Route path="*" element={<Navigate to="/member" replace />} />
        </Routes>
      </main>
    </div>
  )
}

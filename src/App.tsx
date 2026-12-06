import { useState } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { BrandLogo } from './components/retro/Retro'
import studio from './config/studio.json'
import { resetDemo } from './lib/store'
import BrandPage from './pages/BrandPage'
import CoachDashboard from './pages/CoachDashboard'
import MemberWorkout from './pages/MemberWorkout'
import ReferralLanding from './pages/ReferralLanding'
import StoryMaker from './pages/StoryMaker'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-[44px] items-center border-b-2 px-1 text-[15px] font-medium ${
    isActive ? 'border-accent text-chalk' : 'border-transparent text-chalk-dim hover:text-chalk'
  }`

const THEME_KEY = 'pulsecom.theme'

/** ערכת נושא: נייר (ברירת מחדל) או לילה. נשמרת בדפדפן */
function useTheme() {
  const [theme, setTheme] = useState<'paper' | 'night'>(() => {
    const saved = localStorage.getItem(THEME_KEY)
    return saved === 'night' ? 'night' : 'paper'
  })
  function toggle() {
    const next = theme === 'paper' ? 'night' : 'paper'
    document.documentElement.dataset.theme = next
    localStorage.setItem(THEME_KEY, next)
    setTheme(next)
  }
  if (document.documentElement.dataset.theme !== theme) document.documentElement.dataset.theme = theme
  return { theme, toggle }
}

export default function App() {
  const { theme, toggle } = useTheme()
  return (
    <div className="paper-grain min-h-screen bg-paper text-ink">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-baseline gap-3">
            <BrandLogo className="h-[44px] w-auto" />
            <span className="text-sm text-chalk-dim">{studio.name}</span>
          </div>
          <nav className="flex flex-wrap items-center gap-6">
            <NavLink to="/member" className={navClass}>
              מתאמן
            </NavLink>
            <NavLink to="/coach" className={navClass}>
              מאמן
            </NavLink>
            <button type="button" onClick={toggle} aria-pressed={theme === 'night'} className="min-h-[44px] px-1 text-[15px] text-chalk-dim hover:text-chalk">
              {theme === 'night' ? 'יום' : 'לילה'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('לאפס את הנתונים לדמו המקורי?')) {
                  resetDemo()
                  window.location.reload()
                }
              }}
              className="min-h-[44px] px-1 text-[15px] text-chalk-dim hover:text-chalk"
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
          <Route path="/logo" element={<BrandPage />} />
          <Route path="*" element={<Navigate to="/member" replace />} />
        </Routes>
      </main>
    </div>
  )
}

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import studio from './config/studio.json'
import { inkOn, readableOn } from './lib/color'
import './index.css'

// צבע הסטודיו נכנס למשתנים הגלובליים. לטקסט הוא מובהר אוטומטית אם הניגודיות נמוכה מדי
const PAPER = '#F4EDE0'
const root = document.documentElement.style
root.setProperty('--accent', studio.accent)
root.setProperty('--accent-text', readableOn(studio.accent, PAPER))
root.setProperty('--accent-ink', inkOn(studio.accent))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)

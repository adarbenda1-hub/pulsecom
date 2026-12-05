import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import studio from './config/studio.json'
import './index.css'

// צבע ההדגשה של הסטודיו נקבע בקובץ ההגדרות, ונכנס למשתנה CSS אחד
document.documentElement.style.setProperty('--accent', studio.accent)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)

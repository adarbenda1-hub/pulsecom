/**
 * רקעים גרפיים ל-SVG בשפה של "גיר ופלדה". בלי צילומים ובלי פרצופים.
 * כל רקע הוא SVG בגודל סטורי (1080×1920) שמוטמע כ-data URL.
 * אפשר להחליף בתמונות אמיתיות בהמשך דרך העלאה.
 */

const BG = '#1B1C1E'
const SURFACE = '#242629'
const SURFACE2 = '#2E3034'
const LINE = '#3A3D42'
const CHALK = '#EEEBE5'
const ACCENT = '#FF5A1F'

/** מחולל מספרים דטרמיניסטי, כדי שהרקע יהיה זהה בכל רינדור */
function rng(seed: number) {
  let a = seed
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0
    return a / 4294967296
  }
}

const NOISE = `<filter id="noise" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="4" result="t"/>
  <feColorMatrix in="t" type="matrix" values="0 0 0 0 0.93  0 0 0 0 0.92  0 0 0 0 0.90  0 0 0 0.09 0"/>
  <feComposite in2="SourceGraphic" operator="in"/>
</filter>`

const SVG_OPEN = '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">'

/** בטון: משטח כהה עם גרגר עדין */
function concrete(): string {
  return `${SVG_OPEN}<defs>${NOISE}</defs>
    <rect width="1080" height="1920" fill="${SURFACE2}"/>
    <rect width="1080" height="1920" fill="#000" filter="url(#noise)" opacity="0.9"/>
    <path d="M0 1480 H1080" stroke="${LINE}" stroke-width="3"/>
    <path d="M540 0 V240" stroke="${LINE}" stroke-width="3"/>
  </svg>`
}

/** אבק מגנזיה: נקודות בהירות מפוזרות על רקע כהה, עם כתם רך במרכז */
function magnesia(): string {
  const r = rng(11)
  let dots = ''
  for (let i = 0; i < 260; i++) {
    const x = r() * 1080
    const y = r() * 1920
    const rad = 1 + r() * r() * 9
    const op = (0.04 + r() * 0.22).toFixed(3)
    dots += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rad.toFixed(1)}" fill="${CHALK}" opacity="${op}"/>`
  }
  return `${SVG_OPEN}<defs><filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="90"/></filter></defs>
    <rect width="1080" height="1920" fill="${BG}"/>
    <ellipse cx="540" cy="900" rx="520" ry="380" fill="${CHALK}" opacity="0.07" filter="url(#soft)"/>
    ${dots}
  </svg>`
}

/** סימוני רצפה: קווי צבע, פינות וצלב, כמו בשטח אימון */
function floorMarks(): string {
  const corner = (x: number, y: number, dx: number, dy: number) =>
    `<path d="M${x} ${y + dy * 140} V${y} H${x + dx * 140}" fill="none" stroke="${ACCENT}" stroke-width="12"/>`
  return `${SVG_OPEN}
    <rect width="1080" height="1920" fill="${SURFACE}"/>
    <rect x="70" y="70" width="940" height="1780" fill="none" stroke="${ACCENT}" stroke-width="6" stroke-dasharray="28 18" opacity="0.55"/>
    ${corner(70, 70, 1, 1)}${corner(1010, 70, -1, 1)}${corner(70, 1850, 1, -1)}${corner(1010, 1850, -1, -1)}
    <path d="M440 1040 H640 M540 940 V1140" stroke="${CHALK}" stroke-width="4" opacity="0.5"/>
  </svg>`
}

/** פלטה: מבט מלמעלה על משקולת, עם טבעות ופס הבהרה */
function plate(): string {
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2
    const x1 = 540 + Math.cos(a) * 470
    const y1 = 960 + Math.sin(a) * 470
    const x2 = 540 + Math.cos(a) * 492
    const y2 = 960 + Math.sin(a) * 492
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${LINE}" stroke-width="3"/>`
  }).join('')
  return `${SVG_OPEN}
    <rect width="1080" height="1920" fill="${BG}"/>
    <circle cx="540" cy="960" r="500" fill="${SURFACE}" stroke="${LINE}" stroke-width="6"/>
    <circle cx="540" cy="960" r="400" fill="${SURFACE2}"/>
    <circle cx="540" cy="960" r="330" fill="${SURFACE}" stroke="${LINE}" stroke-width="4"/>
    <circle cx="540" cy="960" r="150" fill="${BG}" stroke="${ACCENT}" stroke-width="6" opacity="0.8"/>
    ${ticks}
  </svg>`
}

export const BACKGROUNDS = [
  { id: 'concrete', label: 'בטון', build: concrete },
  { id: 'magnesia', label: 'מגנזיה', build: magnesia },
  { id: 'floor', label: 'סימון רצפה', build: floorMarks },
  { id: 'plate', label: 'פלטה', build: plate },
] as const

export type BackgroundId = (typeof BACKGROUNDS)[number]['id']

/** כתובת data URL של הרקע, לשימוש ב-CSS ובציור ה-PNG */
export function backgroundUrl(id: string): string {
  // מזהה לא מוכר (למשל תמונה שהועלתה, שלא נשמרת) נופל לבטון
  const bg = BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[0]
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(bg.build())}`
}

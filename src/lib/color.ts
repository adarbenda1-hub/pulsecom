/** בדיקות ניגודיות לפי WCAG: טקסט רגיל דורש 4.5:1 לפחות */

function channel(c: number): number {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((x) => x + x).join('') : h
  const n = parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function rgbToHex([r, g, b]: [number, number, number]): string {
  return '#' + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('').toUpperCase()
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

export function contrast(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  const [hi, lo] = la > lb ? [la, lb] : [lb, la]
  return (hi + 0.05) / (lo + 0.05)
}

/** אם הצבע לא עובר את הסף מול הרקע, מבהירים (או מכהים) אותו בצעדים עד שהוא עובר */
export function readableOn(color: string, bg: string, min = 4.5): string {
  if (contrast(color, bg) >= min) return color.toUpperCase()
  const target: [number, number, number] = luminance(bg) < 0.18 ? [255, 255, 255] : [0, 0, 0]
  const [r, g, b] = hexToRgb(color)
  for (let step = 1; step <= 100; step++) {
    const t = step / 100
    const mixed: [number, number, number] = [r + (target[0] - r) * t, g + (target[1] - g) * t, b + (target[2] - b) * t]
    const hex = rgbToHex(mixed)
    if (contrast(hex, bg) >= min) return hex
  }
  return rgbToHex(target)
}

/** הטקסט שעל הצבע: כהה או לבן, לפי מה שמתאים יותר */
export function inkOn(color: string, dark = '#1B1C1E', light = '#FFFFFF'): string {
  return contrast(color, dark) >= contrast(color, light) ? dark : light
}

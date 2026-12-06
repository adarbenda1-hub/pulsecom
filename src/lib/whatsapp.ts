/** מספר טלפון ישראלי לקישור וואטסאפ: 050-555-0101 → 972505550101 */
export function waNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  return digits.startsWith('0') ? `972${digits.slice(1)}` : digits
}

/** קישור wa.me עם טקסט מוכן. בלי מספר הקישור פותח בחירת נמען */
export function waLink(text: string, phone?: string): string {
  const base = phone ? `https://wa.me/${waNumber(phone)}` : 'https://wa.me/'
  return `${base}?text=${encodeURIComponent(text)}`
}

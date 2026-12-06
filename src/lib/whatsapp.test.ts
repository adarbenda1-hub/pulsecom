import { describe, expect, it } from 'vitest'
import { waLink, waNumber } from './whatsapp'

describe('קישורי וואטסאפ', () => {
  it('ממיר טלפון ישראלי לפורמט בינלאומי', () => {
    expect(waNumber('050-555-0101')).toBe('972505550101')
    expect(waNumber('052 555 0142')).toBe('972525550142')
  })

  it('מקודד את הטקסט בקישור', () => {
    expect(waLink('היי נועה', '050-555-0101')).toBe('https://wa.me/972505550101?text=%D7%94%D7%99%D7%99%20%D7%A0%D7%95%D7%A2%D7%94')
  })

  it('בלי טלפון פותח בחירת נמען', () => {
    expect(waLink('היי').startsWith('https://wa.me/?text=')).toBe(true)
  })
})

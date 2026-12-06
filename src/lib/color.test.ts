import { describe, expect, it } from 'vitest'
import { contrast, inkOn, readableOn } from './color'

const BG = '#1B1C1E'
const SURFACE = '#242629'

describe('ניגודיות הטוקנים', () => {
  it('טקסט ראשי על הרקע עובר AA', () => {
    expect(contrast('#EEEBE5', BG)).toBeGreaterThanOrEqual(4.5)
  })
  it('טקסט משני על המשטח עובר AA', () => {
    expect(contrast('#9C9A94', SURFACE)).toBeGreaterThanOrEqual(4.5)
  })
  it('הכתום כטקסט על הרקע עובר AA', () => {
    expect(contrast('#FF5A1F', BG)).toBeGreaterThanOrEqual(4.5)
  })
  it('טקסט כהה על הכתום עובר AA', () => {
    expect(contrast('#1B1C1E', '#FF5A1F')).toBeGreaterThanOrEqual(4.5)
  })
})

describe('readableOn', () => {
  it('משאיר צבע שכבר עובר', () => {
    expect(readableOn('#FF5A1F', BG)).toBe('#FF5A1F')
  })
  it('מבהיר צבע כהה מדי לטקסט על רקע כהה', () => {
    const out = readableOn('#1E3A8A', BG)
    expect(contrast(out, BG)).toBeGreaterThanOrEqual(4.5)
    expect(out).not.toBe('#1E3A8A')
  })
})

describe('inkOn', () => {
  it('בוחר טקסט כהה על צבע בהיר', () => {
    expect(inkOn('#FF5A1F')).toBe('#1B1C1E')
  })
  it('בוחר לבן על צבע כהה', () => {
    expect(inkOn('#1E3A8A')).toBe('#FFFFFF')
  })
})

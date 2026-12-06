import { describe, expect, it } from 'vitest'
import { contrast } from './color'

const PAPER = '#F4EDE0'
const PAPER_2 = '#EAE0CE'
const SURFACE_2 = '#DDD1BB'
const INK = '#1E1B18'
const INK_SOFT = '#5E574E'
const TOMATO = '#E8462B'
const SUN = '#F2B631'

describe('ניגודיות הפלטה: טקסט רגיל לפחות 4.5:1 (AA)', () => {
  it('דיו על נייר', () => expect(contrast(INK, PAPER)).toBeGreaterThanOrEqual(4.5))
  it('דיו משני על נייר', () => expect(contrast(INK_SOFT, PAPER)).toBeGreaterThanOrEqual(4.5))
  it('דיו משני על קרטון', () => expect(contrast(INK_SOFT, PAPER_2)).toBeGreaterThanOrEqual(4.5))
  it('דיו משני על משטח פנימי', () => expect(contrast(INK_SOFT, SURFACE_2)).toBeGreaterThanOrEqual(4.5))
  it('דיו על צהוב המדבקה', () => expect(contrast(INK, SUN)).toBeGreaterThanOrEqual(4.5))
})

describe('עגבנייה: רק לטקסט גדול (3:1), ובכפתורים עם דיו ובגודל 19px מודגש', () => {
  it('עגבנייה על נייר עוברת 3:1 לטקסט גדול', () => expect(contrast(TOMATO, PAPER)).toBeGreaterThanOrEqual(3))
  it('דיו על עגבנייה עובר 3:1 לטקסט גדול (כפתורים)', () => expect(contrast(INK, TOMATO)).toBeGreaterThanOrEqual(3))
})

"""מייצר את הלוגו של PulseCom מתוך Bungee (נתיבים מתומרים, בלי תלות בפונט בדפדפן).
הרצה: python3 scripts/gen-logo.py <path-to-Bungee.ttf>
פלט: src/components/logoData.ts ו-public/favicon.svg
"""
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import sys, re

f = TTFont(sys.argv[1])
gs, cm, hm = f.getGlyphSet(), f.getBestCmap(), f['hmtx']

BASE = 720                 # גובה האותיות (ראש האותיות ב-0, הבסיס ב-720)
STEM_W = 227               # עובי הגזע של ה-L (מה-l של Bungee)
SHORT_FOOT = 420           # אורך הרגל הקצרה של ה-L, מתחילת הגזע
LINE_T = round(STEM_W * 0.6)   # קו ה-SECOM: בערך 60% מעובי הגזע
YC = 1050                  # מרכז הקו, מתחת לאותיות
GAP_ABOVE = 0              # הפעימה נשענת על הקו עצמו
# צורת הפעימה (ביחס למרכז הקו): ירידה קטנה, קפיצה גבוהה, ירידה עמוקה, חזרה לקו
PULSE_REL = [(0, 0), (70, 80), (175, -300), (280, 204), (355, 0)]
PULSE_W = 355

def glyph_d(ch, x):
    pen = SVGPathPen(gs, ntos=lambda v: str(round(v)))
    gs[cm[ord(ch)]].draw(TransformPen(pen, (1, 0, 0, -1, x, BASE)))
    return pen.getCommands()

def adv(ch): return hm[cm[ord(ch)]][0]
def xmax(ch): return glyf_bounds(ch)[1]
def glyf_bounds(ch):
    g = f['glyf'][cm[ord(ch)]]; return g.xMin, g.xMax

# --- המילה: P u L s e C o m. ה-l מוחלף ב-L עם רווח מדויק ---
x = 0
letters, c_x, l_x = [], None, None
for ch in ['P', 'u', 'l', 's', 'e', 'C', 'o', 'm']:
    if ch == 'l':
        l_x = x
        x += STEM_W + 95
        continue
    if ch == 'C': c_x = x
    letters.append(glyph_d(ch, x))
    x += adv(ch)
word_end = x - (adv('m') - xmax('m'))

sL = l_x + 69                          # שמאל הגזע
Y_BOT = YC + LINE_T / 2 + 0           # תחתית הקו (הגזע והרגל נגמרים שם)
foot_top = YC - STEM_W / 2
foot_bottom = YC + STEM_W / 2
X0 = c_x + 20                          # הפעימה מתחילה מתחת ל-C

def rel_points(x0, yc, pts):
    return [(x0 + dx, yc + dy) for dx, dy in pts]

def path(points):
    return 'M' + ' L'.join(f'{px:.0f} {py:.0f}' for px, py in points)

pulse_pts = rel_points(X0, YC, PULSE_REL)
word = {
    'letters': ''.join(letters),
    'width': round(word_end),
    'height': round(YC + 204 + 40),
    'stem': (sL, 0, STEM_W, round(foot_bottom)),
    'foot': (sL, round(foot_top), SHORT_FOOT, STEM_W),
    'line_ink': f"M{sL + SHORT_FOOT} {YC} H{X0} M{X0 + PULSE_W} {YC} H{word_end}",
    'pulse': path(pulse_pts),
}

# --- הסימן: L עבה עם פעימה שיוצאת מהרגל. לאייקון, למדבקה ולשלט ---
MY = 900                               # מרכז הפעימה בסימן
MFOOT = 600                            # אורך הרגל בסימן
MX0 = MFOOT
mark_pulse = path(rel_points(MX0, MY, PULSE_REL))
mark = {
    'stem': (0, 0, STEM_W, round(MY + STEM_W / 2)),
    'foot': (0, round(MY - STEM_W / 2), MFOOT, STEM_W),
    'pulse': mark_pulse,
    'pulse_t': 150,
    'width': round(MX0 + PULSE_W + 75),
    'height': round(MY + 204 + 75),
}

ts = f"""// נוצר אוטומטית מ-scripts/gen-logo.py מתוך Bungee. לא לערוך ידנית.
export const WORDMARK = {{
  width: {word['width']},
  height: {word['height']},
  letters: "{word['letters']}",
  stem: {{ x: {word['stem'][0]}, y: {word['stem'][1]}, w: {word['stem'][2]}, h: {word['stem'][3]} }},
  foot: {{ x: {word['foot'][0]}, y: {word['foot'][1]}, w: {word['foot'][2]}, h: {word['foot'][3]} }},
  lineT: {LINE_T},
  lineInk: "{word['line_ink']}",
  pulseT: {LINE_T},
  pulse: "{word['pulse']}",
}}

export const MARK = {{
  width: {mark['width']},
  height: {mark['height']},
  stem: {{ x: {mark['stem'][0]}, y: {mark['stem'][1]}, w: {mark['stem'][2]}, h: {mark['stem'][3]} }},
  foot: {{ x: {mark['foot'][0]}, y: {mark['foot'][1]}, w: {mark['foot'][2]}, h: {mark['foot'][3]} }},
  pulseT: {mark['pulse_t']},
  pulse: "{mark['pulse']}",
}}
"""
open('src/components/logoData.ts', 'w', encoding='utf-8').write(ts)

# --- favicon: ריבוע עגבנייה מעוגל, והסימן בנייר ---
TILE = 1600
s = 0.7 * TILE / mark['height']
tx = (TILE - mark['width'] * s) / 2
ty = (TILE - mark['height'] * s) / 2
fav = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {TILE} {TILE}"><rect width="{TILE}" height="{TILE}" rx="300" fill="#E8462B"/><g transform="translate({tx:.1f} {ty:.1f}) scale({s:.4f})" fill="none" stroke="#F4EDE0" stroke-linejoin="round"><rect x="0" y="{mark['foot'][1]}" width="{mark['foot'][2]}" height="{mark['foot'][3]}" fill="#F4EDE0" stroke="none"/><rect x="0" y="0" width="{STEM_W}" height="{mark['stem'][3]}" fill="#F4EDE0" stroke="none"/><path d="{mark['pulse']}" stroke-width="{mark['pulse_t']}" stroke-linejoin="round"/></g></svg>
'''
open('public/favicon.svg', 'w', encoding='utf-8').write(fav)
print('ok', word['width'], word['height'], mark['width'], mark['height'])

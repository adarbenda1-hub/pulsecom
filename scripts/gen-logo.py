"""הלוגו של PulseCom: האות L היא הדופק. קו אחד רציף בעובי הגזעים של Bungee.
הרצה: python3 scripts/gen-logo.py <path-to-Bungee.ttf>
פלט: src/components/logoData.ts
"""
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import sys

f = TTFont(sys.argv[1])
gs, cm, hm = f.getGlyphSet(), f.getBestCmap(), f['hmtx']

BASE = 720                  # קו הבסיס (ראש האותיות ב-0)
W = 227                     # עובי הגזע של Bungee: גם עובי הקו כולו
HALF = W / 2
FOOT_Y = BASE - HALF        # מרכז הרגל: הקצה התחתון שלה על הבסיס
PEAK_Y = 360 + HALF         # הקפיצה מגיעה לחצי מגובה האות (קצה עליון ב-360)
TROUGH_Y = BASE + 80        # הירידה מתחת לשורה
GAP = 90                    # רווח בין קצה הקו לבין ה-S

# נקודות הקו ביחס למרכז הגזע (x=0): גזע, רגל ישרה, ירידה קטנה, קפיצה, ירידה, חזרה, סיום ישר
PTS = [(0, 0), (0, FOOT_Y), (300, FOOT_Y), (370, 690), (460, PEAK_Y), (560, TROUGH_Y), (660, FOOT_Y), (760, FOOT_Y)]
L_RIGHT = 760

def glyph_d(ch, x):
    pen = SVGPathPen(gs, ntos=lambda v: str(round(v)))
    gs[cm[ord(ch)]].draw(TransformPen(pen, (1, 0, 0, -1, x, BASE)))
    return pen.getCommands()

def adv(ch): return hm[cm[ord(ch)]][0]
def bounds(ch):
    g = f['glyf'][cm[ord(ch)]]; return g.xMin, g.xMax

# --- מילה: P u [L] s e C o m ---
x = 0
letters = []
l_xc = None
for ch in ['P', 'u', 'l', 's', 'e', 'C', 'o', 'm']:
    if ch == 'l':
        l_xc = x + 69 + HALF                     # מרכז הגזע במקום ה-l המקורי (lsb של l = 69)
        # ה-S מתחיל אחרי הקו בפער קבוע: כאן ממקמים את העט של ה-s כך שהדיו שלו מתחיל ב-GAP
        x = l_xc + L_RIGHT + GAP - bounds('s')[0]
        continue
    letters.append(glyph_d(ch, x))
    x += adv(ch)
word_end = x - (adv('m') - bounds('m')[1])

def abs_path(cx, y0=0):
    pts = [(cx + px, y0 + py) for px, py in PTS]
    return 'M' + ' L'.join(f'{a:.1f} {b:.1f}' for a, b in pts)

L_WORD = abs_path(l_xc)
# סימן לבד: אותו L, מוזז כך שהגזע מתחיל בתחילת הקנבס
L_ALONE_X = HALF                              # מרכז הגזע במקום x=113.5
L_ALONE = abs_path(L_ALONE_X)
L_ALONE_W = L_ALONE_X - HALF + L_RIGHT + HALF   # רוחב ה-L כולל הקו
L_ALONE_H = TROUGH_Y + HALF                    # גובה: מראש הגזע עד תחתית הירידה

ts = f"""// נוצר אוטומטית מ-scripts/gen-logo.py. לא לערוך ידנית.
// קו ה-L הוא נתיב אחד, נמתח בעובי W עם פינות חדות (miter).
export const STROKE_W = {W}

export const WORDMARK = {{
  width: {round(word_end)},
  height: {round(TROUGH_Y + HALF + 40)},
  letters: "{''.join(letters)}",
  l: "{L_WORD}",
}}

export const L_ALONE = {{
  d: "{L_ALONE}",
  width: {round(L_ALONE_W)},
  height: {round(L_ALONE_H)},
}}
"""
open('src/components/logoData.ts', 'w', encoding='utf-8').write(ts)
print('ok word', round(word_end), round(TROUGH_Y + HALF + 40), 'L alone', round(L_ALONE_W), round(L_ALONE_H))

# --- favicon: אותה L בנייר על ריבוע עגבנייה מעוגל ---
T = 1600
k = 0.7 * T / (TROUGH_Y + HALF)
tx = (T - L_ALONE_W * k) / 2
ty = (T - L_ALONE_H * k) / 2
fav = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {T} {T}">'
       f'<rect width="{T}" height="{T}" rx="300" fill="#E8462B"/>'
       f'<g transform="translate({tx:.1f} {ty:.1f}) scale({k:.4f})">'
       f'<path d="{L_ALONE}" fill="none" stroke="#F4EDE0" stroke-width="{W}" stroke-linejoin="miter" stroke-miterlimit="10" stroke-linecap="butt"/>'
       f'</g></svg>\n')
open('public/favicon.svg', 'w', encoding='utf-8').write(fav)

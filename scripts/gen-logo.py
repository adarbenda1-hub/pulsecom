"""מייצר נתיבי SVG של הלוגו מתוך Bungee (glyphs מתומרים, בלי תלות בפונט בדפדפן).
הפלט: src/components/logoData.ts
"""
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import sys

FONT = sys.argv[1]
OUT = 'src/components/logoData.ts'
f = TTFont(FONT)
gs = f.getGlyphSet()
cm = f.getBestCmap()
hm = f['hmtx']
glyf = f['glyf']

BASE = 720          # קו הבסיס במערכת ה-SVG (ראש האותיות ב-0)
STEM_X = 69         # שמאל הגזע של ה-l המקורי
STEM_W = 227        # רוחב הגזע של ה-l המקורי
FOOT_T = 150        # עובי קו הדופק (הרגל של ה-L)
FOOT_Y = 880        # מרכז קו הדופק, מתחת לבסיס
AMP = 105           # גובה הקפיצה למעלה ולמטה

def glyph_d(ch, x):
    g = cm[ord(ch)]
    pen = SVGPathPen(gs, ntos=lambda v: str(round(v)))
    gs[g].draw(TransformPen(pen, (1, 0, 0, -1, x, BASE)))
    return pen.getCommands()

def advance(ch):
    return hm[cm[ord(ch)]][0]

def bounds(ch):
    gl = glyf[cm[ord(ch)]]
    return gl.xMin, gl.xMax

# --- מילה מלאה: P u [L] s e C o m ---
letters = ['P', 'u', None, 's', 'e', 'C', 'o', 'm']
x = 0
letter_d = []
l_x = None
for ch in letters:
    if ch is None:
        l_x = x                     # מיקום ה-l שמוחלף ב-L
        x += STEM_W + 95            # רוחב ה-L עצמו, בלי הרווח הריק של ה-l המקורי
        continue
    letter_d.append(glyph_d(ch, x))
    x += advance(ch)
WORD_END = x - (advance('m') - bounds('m')[1])   # הקצה הימני של ה-m

stem_left = l_x + STEM_X
stem_right = stem_left + STEM_W
def pulse_path(x_start, x_end, x_peak):
    """קו דופק: ישר, קפיצה אחת למעלה ולמטה, וחזרה לישר עד הסוף"""
    y = FOOT_Y
    return (f"M{x_start} {y} H{x_peak - 120} L{x_peak - 40} {y - AMP} "
            f"L{x_peak + 40} {y + AMP} L{x_peak + 120} {y} H{x_end}")

word = {
    'letters': ''.join(letter_d),
    'width': WORD_END,
    'stem': {'x': stem_left, 'y': 0, 'w': STEM_W, 'h': FOOT_Y + FOOT_T / 2},
    'foot': pulse_path(stem_left, WORD_END, stem_left + (WORD_END - stem_left) * 0.62),
    'height': FOOT_Y + AMP + FOOT_T / 2,
}

# --- סימן קומפקטי: L + דופק קצר, לאייקון ולמדליה ---
MARK_LEN = 2600
mark = {
    'stem': {'x': 0, 'y': 0, 'w': STEM_W, 'h': FOOT_Y + FOOT_T / 2},
    'foot': pulse_path(0, MARK_LEN, 1500),
    'width': MARK_LEN,
    'height': FOOT_Y + AMP + FOOT_T / 2,
}

FAV_LEN = 1500
fav = {'foot': pulse_path(0, FAV_LEN, 900), 'width': FAV_LEN}

ts = f"""// נוצר אוטומטית מ-scripts/gen-logo.py מתוך Bungee. לא לערוך ידנית.
export const FOOT_T = {FOOT_T}

export const WORDMARK = {{
  width: {round(word['width'])},
  height: {round(word['height'])},
  letters: "{word['letters']}",
  stem: {{ x: {round(word['stem']['x'])}, y: {word['stem']['y']}, w: {word['stem']['w']}, h: {round(word['stem']['h'])} }},
  foot: "{word['foot']}",
}}

export const MARK = {{
  width: {mark['width']},
  height: {round(mark['height'])},
  stem: {{ x: {mark['stem']['x']}, y: {mark['stem']['y']}, w: {mark['stem']['w']}, h: {round(mark['stem']['h'])} }},
  foot: "{mark['foot']}",
}}

export const FAV = {{
  width: {fav['width']},
  foot: "{fav['foot']}",
}}
"""
open(OUT, 'w').write(ts)
print('written', OUT, 'word width', round(word['width']), 'mark width', mark['width'])

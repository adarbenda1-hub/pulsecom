#!/usr/bin/env python3
"""
מייצר את נתיבי הלוגו, סבב ד': הדופק מחליף את המילה pulse, ואחריו com / קום.

שימוש:
    python3 scripts/gen-logo-pulse.py <Outfit-300.ttf> <Rubik-300.ttf> src/components/logoPulseData.ts

כל הקווים הם stroke מונולינרי: ברוחב גזע האותיות (W) בלוגו, וכפול (ICON_W) באייקון.
האותיות הן מתארי פונט (fill). כל הקואורדינטות ב-SVG: y למטה, בסיס ב-y=0.
"""
import json
import math
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

OUTFIT_PATH, RUBIK_PATH, OUT = sys.argv[1], sys.argv[2], sys.argv[3]


def fmt(v):
    s = f"{v:.1f}"
    return s[:-2] if s.endswith(".0") else s


class Face:
    def __init__(self, path):
        f = TTFont(path)
        self.gs = f.getGlyphSet()
        self.cmap = f.getBestCmap()
        self.hmtx = f["hmtx"]

    def glyph(self, ch, x):
        pen = SVGPathPen(self.gs, ntos=fmt)
        self.gs[self.cmap[ord(ch)]].draw(TransformPen(pen, (1, 0, 0, -1, x, 0)))
        return pen.getCommands()

    def adv(self, ch):
        return self.hmtx[self.cmap[ord(ch)]][0]


OUTFIT = Face(OUTFIT_PATH)
RUBIK = Face(RUBIK_PATH)

XH = 470  # גובה x של Outfit
ASC = 708  # גובה ה-l, ולכן גובה הקפיצה של הדופק
W = 70  # עובי הקו = גזע האותיות במשקל 300
ICON_W = W * 2  # האייקון עבה פי שניים
T = 20  # מעקב 0.02em
MID = -XH / 2  # קו האמצע של האותיות
DEP = 200  # עומק הירידה מתחת לבסיס
GAP = 40  # רווח בין הקו לאות
R = 200  # רדיוס ה-c בקו המרכזי של הקו (גובה x = 2R + W)
CY = MID  # מרכז ה-c על קו האמצע


def poly(pts):
    return "M" + " L".join(f"{fmt(x)} {fmt(y)}" for x, y in pts)


def pulse_ltr(xc):
    """פעימה אחת משמאל לימין: ירידה קטנה, קפיצה חדה עד גובה האותיות הגבוהות, ירידה עמוקה, חזרה לקו"""
    return [
        (xc - 150, MID),
        (xc - 80, MID + 70),
        (xc, -ASC),
        (xc + 80, DEP),
        (xc + 150, MID),
    ]


def box(xs, ys, pad=40):
    x0, x1 = min(xs) - pad, max(xs) + pad
    y0, y1 = min(ys) - pad, max(ys) + pad
    return [round(x0, 1), round(y0, 1), round(x1 - x0, 1), round(y1 - y0, 1)]


def fill_part(d):
    return {"kind": "fill", "role": "ink", "d": d}


def stroke_part(role, d, w=W):
    return {"kind": "stroke", "role": role, "w": w, "d": d}


def icon_part(xs_pts):
    return stroke_part("paper", poly(xs_pts), ICON_W)


# ---------- א. דופק + com ----------
def variant_a():
    x0 = -260
    com_x = 260
    letters, x = [], com_x
    for ch in "com":
        letters.append(OUTFIT.glyph(ch, x))
        x += OUTFIT.adv(ch) + T
    line = [(x0, MID)] + pulse_ltr(0) + [(com_x - 10, MID)]
    xs = [p[0] for p in line] + [0, x]
    ys = [-ASC, DEP]
    icon_pts = [(-560, MID)] + pulse_ltr(0) + [(560, MID)]
    return {
        "id": "a",
        "box": box(xs, ys),
        "parts": [
            fill_part(" ".join(letters)),
            stroke_part("accent", poly(line)),
        ],
        "icon": {"parts": [icon_part(icon_pts)]},
        "_icon_pts": icon_pts,
    }


# ---------- ב. הקו הופך ל-c ----------
def arc_pts(cx, start_deg, end_deg, steps=60):
    """נקודות על מעגל מ-start ל-end (במעלות, כיוון השעון במסך הפוך), מדגם צפוף"""
    out = []
    for i in range(steps + 1):
        t = start_deg + (end_deg - start_deg) * i / steps
        rad = math.radians(t)
        out.append((cx + R * math.cos(rad), CY + R * math.sin(rad)))
    return out


def bezier(p0, p1, p2, p3, steps=40):
    out = []
    for i in range(steps + 1):
        t = i / steps
        u = 1 - t
        x = u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0]
        y = u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1]
        out.append((x, y))
    return out


def variant_b():
    x0 = -260
    cx = 430  # מרכז ה-c, מחוץ לפעימה
    top_right = (cx + R * math.cos(math.radians(-40)), CY + R * math.sin(math.radians(-40)))
    # הפעימה נגמרת בירידה עמוקה. משם הקו עובר מתחת לשורה, מתעגל מימין ונכנס לקצה העליון של ה-c
    pre = [(x0, MID)] + pulse_ltr(0)[:4]
    hook = bezier(pre[-1], (cx - 40, DEP), (cx + 250, top_right[1]), top_right)
    ring = arc_pts(cx, -40, -320)
    path = pre + hook[1:] + ring[1:]
    c_right = cx + R + W / 2
    com_x = c_right + 30
    letters, x = [], com_x
    for ch in "om":
        letters.append(OUTFIT.glyph(ch, x))
        x += OUTFIT.adv(ch) + T
    icon_pts = [(-560, MID)] + pulse_ltr(0) + [(560, MID)]
    xs = [p[0] for p in path] + [0, x]
    ys = [-ASC, DEP]
    return {
        "id": "b",
        "box": box(xs, ys),
        "parts": [
            fill_part(" ".join(letters)),
            stroke_part("accent", poly(path)),
        ],
        "icon": {"parts": [icon_part(icon_pts)]},
        "_icon_pts": icon_pts,
    }


# ---------- ג. דופק + "קום" בעברית ----------
def variant_c():
    # עברית: הקריאה מימין. ק הוא האות הימנית ביותר, ולכן הקו נגמר משמאל לפעימה, ליד ק
    cur, placed = 0, []
    for ch in "םוק":  # מהשמאל לימין כפי שהם מופיעים במסך
        placed.append((ch, cur))
        cur += RUBIK.adv(ch) + T
    word_right = cur - T
    letters = [RUBIK.glyph(ch, x) for ch, x in placed]
    xc = word_right + GAP + 110 + 150  # הפעימה מימין למילה
    # הקו נכנס מימין, עובר את הפעימה ונגמר משמאלה, לפני ק
    line = [
        (xc + 260, MID),
        (xc + 150, MID),
        (xc + 80, MID + 70),
        (xc, -ASC),
        (xc - 80, DEP),
        (xc - 150, MID),
        (word_right + GAP, MID),
    ]
    icon_pts = [(-560, MID)] + pulse_ltr(0) + [(560, MID)]
    xs = [p[0] for p in line] + [0, word_right]
    ys = [-ASC, DEP]
    return {
        "id": "c",
        "box": box(xs, ys),
        "parts": [
            fill_part(" ".join(letters)),
            stroke_part("accent", poly(line)),
        ],
        "icon": {"parts": [icon_part(icon_pts)]},
        "_icon_pts": icon_pts,
    }


def finish(v):
    pts = v.pop("_icon_pts")
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    pad = ICON_W / 2
    v["icon"]["box"] = [min(xs) - pad, min(ys) - pad, (max(xs) - min(xs)) + 2 * pad, (max(ys) - min(ys)) + 2 * pad]
    return v


variants = [finish(variant_a()), finish(variant_b()), finish(variant_c())]

ts = (
    "// נוצר על ידי scripts/gen-logo-pulse.py. לא לערוך ביד.\n"
    "export type PartKind = 'fill' | 'stroke'\n"
    "export type PartRole = 'ink' | 'accent' | 'paper'\n"
    "export type Part = { kind: PartKind; role: PartRole; d: string; w?: number }\n"
    "export type LogoVariant = {\n"
    "  id: 'a' | 'b' | 'c'\n"
    "  box: [number, number, number, number]\n"
    "  parts: Part[]\n"
    "  icon: { box: [number, number, number, number]; parts: Part[] }\n"
    "}\n"
    f"export const STROKE_W = {W}\n"
    f"export const ICON_STROKE_W = {ICON_W}\n"
    f"export const VARIANTS: LogoVariant[] = {json.dumps(variants, ensure_ascii=False, indent=2)}\n"
)
with open(OUT, "w", encoding="utf-8") as fh:
    fh.write(ts)
print("wrote", OUT, [v["id"] for v in variants])

# favicon: קו הדופק (אייקון משותף) על ריבוע עגבנייה מעוגל, באותו כלל התאמה כמו IconPulse
icon = variants[0]["icon"]
ix, iy, iw, ih = icon["box"]
TILE = 1600
sc = min(0.78 * TILE / iw, 0.78 * TILE / ih)
tx = (TILE - iw * sc) / 2 - ix * sc
ty = (TILE - ih * sc) / 2 - iy * sc
paths = "".join(
    f'<path d="{p["d"]}" fill="none" stroke="#F4EDE0" stroke-width="{p["w"]}" '
    f'stroke-linejoin="miter" stroke-miterlimit="30" stroke-linecap="butt"/>'
    for p in icon["parts"]
)
svg = (
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {TILE} {TILE}">'
    f'<rect width="{TILE}" height="{TILE}" rx="300" fill="#E8462B"/>'
    f'<g transform="translate({tx:.1f} {ty:.1f}) scale({sc:.4f})">{paths}</g></svg>\n'
)
with open("public/favicon.svg", "w", encoding="utf-8") as fh:
    fh.write(svg)
print("wrote public/favicon.svg")

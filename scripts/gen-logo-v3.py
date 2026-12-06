#!/usr/bin/env python3
"""
מייצר את נתיבי הלוגו, סבב ג': Outfit במשקל 300, קווים מונולינריים בעובי גזע האותיות.

שימוש:
    python3 scripts/gen-logo-v3.py <Outfit-300.ttf> src/components/logoV3Data.ts

האותיות הן מתארי הפונט (fill). כל הקווים הם stroke ברוחב W, עם miter חד ובלי caps.
כל הקואורדינטות ב-SVG (y למטה), הבסיס ב-y=0, גובה x = -XH, גובה l = -ASC.
"""
import json
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

FONT, OUT = sys.argv[1], sys.argv[2]
f = TTFont(FONT)
GS = f.getGlyphSet()
CMAP = f.getBestCmap()
HMTX = f["hmtx"]

XH = f["OS/2"].sxHeight  # 470
ASC = 708  # גובה l
W = 70  # רוחב גזע l במשקל 300 = רוחב כל קו בלוגו
T = 20  # מעקב 0.02em
L_CENTER = 106  # מרכז גזע ה-l בתוך הגליף (71..141)
MID = -XH / 2  # קו האמצע של גובה האותיות
DEP = 200  # עומק הירידה מתחת לבסיס (כמו ה-p)
ICON_W = W * 1.5  # קו האייקון עבה ב-50%
PAD = 40


def fmt(v):
    s = f"{v:.1f}"
    return s[:-2] if s.endswith(".0") else s


def glyph_d(ch, x):
    pen = SVGPathPen(GS, ntos=fmt)
    GS[CMAP[ord(ch)]].draw(TransformPen(pen, (1, 0, 0, -1, x, 0)))
    return pen.getCommands()


def adv(ch):
    return HMTX[CMAP[ord(ch)]][0]


def poly(pts):
    return "M" + " L".join(f"{fmt(x)} {fmt(y)}" for x, y in pts)


def circle(cx, cy, r):
    return (
        f"M{fmt(cx - r)} {fmt(cy)}"
        f"A{fmt(r)} {fmt(r)} 0 1 0 {fmt(cx + r)} {fmt(cy)}"
        f"A{fmt(r)} {fmt(r)} 0 1 0 {fmt(cx - r)} {fmt(cy)}Z"
    )


def box(xs, ys, pad=PAD):
    x0, x1 = min(xs) - pad, max(xs) + pad
    y0, y1 = min(ys) - pad, max(ys) + pad
    return [round(x0, 1), round(y0, 1), round(x1 - x0, 1), round(y1 - y0, 1)]


def pulse_pts(xc):
    """פעימה אחת: ירידה קטנה, קפיצה חדה עד גובה l, ירידה עמוקה, חזרה לקו האמצע"""
    return [
        (xc - 150, MID),
        (xc - 80, MID + 70),
        (xc, -ASC),
        (xc + 80, DEP),
        (xc + 150, MID),
    ]


def build_letters(seq, start_x):
    """מחזיר את נתיב האותיות ואת ה-x שאחרי הסוף"""
    ds, x = [], start_x
    for ch in seq:
        ds.append(glyph_d(ch, x))
        x += adv(ch) + T
    return " ".join(ds), x


def variant_a():
    # p u [slot של l] s e c o m
    letters_pu, x = build_letters("pu", 0)
    slot = x
    xc = slot + L_CENTER
    x_s = slot + adv("l") + T + 60
    letters_secom, x_end = build_letters("secom", x_s)
    x0 = -180
    pts = [(x0, MID)] + pulse_pts(xc) + [(x_s, MID)]
    return {
        "id": "a",
        "box": box([x0, x_end], [-ASC, DEP]),
        "parts": [
            {"kind": "fill", "role": "ink", "d": letters_pu + " " + letters_secom},
            {"kind": "stroke", "role": "accent", "w": W, "d": poly(pts)},
        ],
        "icon": {
            "parts": [{"kind": "stroke", "role": "paper", "w": ICON_W, "d": poly(pulse_pts(0))}],
        },
        "_icon_extent": ([-110, 110], [-ASC, DEP]),
    }


def variant_b():
    letters_pu, x = build_letters("pu", 0)
    slot = x
    xc = slot + L_CENTER
    f_len = 140
    spike_end = xc + f_len + 140
    x_s = spike_end + 60
    letters_secom, x_end = build_letters("secom", x_s)
    pts = [
        (xc, -ASC),
        (xc, 0),
        (xc + f_len, 0),
        (xc + f_len + 70, -340),
        (spike_end, 0),
        (x_s, 0),
    ]
    return {
        "id": "b",
        "box": box([0, x_end], [-ASC, DEP]),
        "parts": [
            {"kind": "fill", "role": "ink", "d": letters_pu + " " + letters_secom},
            {"kind": "stroke", "role": "accent", "w": W, "d": poly(pts)},
        ],
        "icon": {
            "parts": [
                {
                    "kind": "stroke",
                    "role": "paper",
                    "w": ICON_W,
                    "d": poly([(0, -ASC), (0, 0), (140, 0), (210, -340), (280, 0)]),
                }
            ],
        },
        "_icon_extent": ([0, 280], [-ASC, 0]),
    }


def variant_c():
    letters, x_end = build_letters("pulsecom", 0)
    cx, cy, r = -450, MID, 300
    cpts = [
        (cx - 200, MID),
        (cx - 80, MID),
        (cx - 50, MID + 55),
        (cx - 10, -430),
        (cx + 30, -60),
        (cx + 60, MID),
        (cx + 200, MID),
    ]
    ring = circle(cx, cy, r)
    return {
        "id": "c",
        "box": box([cx - r - W / 2, x_end], [-ASC, DEP]),
        "parts": [
            {"kind": "fill", "role": "ink", "d": letters},
            {"kind": "stroke", "role": "ink", "w": W, "d": ring},
            {"kind": "stroke", "role": "accent", "w": W, "d": poly(cpts)},
        ],
        "icon": {
            "parts": [
                {"kind": "stroke", "role": "paper", "w": ICON_W, "d": ring},
                {"kind": "stroke", "role": "paper", "w": ICON_W, "d": poly(cpts)},
            ],
        },
        "_icon_extent": ([cx - r, cx + r], [cy - r, cy + r]),
    }


def finish(v):
    """מחשב את תיבת האייקון: מסגרת ריבועית סביב הקו, מתוחמת לפי הקו ועוביו"""
    (ix0, ix1), (iy0, iy1) = v.pop("_icon_extent")
    pad = ICON_W / 2
    v["icon"]["box"] = [ix0 - pad, iy0 - pad, (ix1 - ix0) + 2 * pad, (iy1 - iy0) + 2 * pad]
    return v


variants = [finish(variant_a()), finish(variant_b()), finish(variant_c())]

ts = (
    "// נוצר על ידי scripts/gen-logo-v3.py. לא לערוך ביד.\n"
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

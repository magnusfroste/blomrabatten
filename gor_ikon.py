#!/usr/bin/env python3
"""Ikoner för Blomrabatten: rabattens rutnät med två blommor på appens gröna.
Kör: python3 gor_ikon.py  (skriver ikonerna + favicon-48.png)"""
import os
from PIL import Image, ImageDraw

INK = (46, 125, 79)       # appens accent (ogrönt)
PAPER = (251, 247, 239)
GOLD = (232, 185, 74)
SOIL = (234, 220, 196)
PETAL = (242, 160, 181)
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")


def draw(size, maskable=False):
    S = size * 4
    im = Image.new("RGB", (S, S), INK)
    d = ImageDraw.Draw(im)
    m = 0 if maskable else int(S * 0.14)
    x0, y0, x1, y1 = m, int(S * 0.26), S - m, int(S * 0.74)
    d.rounded_rectangle([x0, y0, x1, y1], radius=S * 0.05, fill=SOIL)
    # rutnät – grova linjer som överlever 48 px
    for i in range(1, 3):
        x = x0 + (x1 - x0) * i / 3
        d.line([(x, y0), (x, y1)], fill=PAPER, width=int(S * 0.035))
    d.line([(x0, (y0 + y1) / 2), (x1, (y0 + y1) / 2)], fill=PAPER, width=int(S * 0.035))
    # två blommor: guld kärna i rosa plupp
    for cx, cy in ((x0 + (x1 - x0) * 0.5 / 3, y0 + (y1 - y0) / 4),
                   (x0 + (x1 - x0) * 1.5 / 3, y0 + (y1 - y0) * 3 / 4)):
        r = S * 0.075
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=PETAL)
        r2 = r * 0.48
        d.ellipse([cx - r2, cy - r2, cx + r2, cy + r2], fill=GOLD)
    im = im.resize((size, size), Image.LANCZOS)
    return im


def main():
    draw(48).save(os.path.join(PUB, "favicon-48.png"))
    draw(192).save(os.path.join(PUB, "icon-192.png"))
    draw(512).save(os.path.join(PUB, "icon-512.png"))
    draw(180).save(os.path.join(PUB, "apple-touch-icon.png"))
    m = draw(512, maskable=True)
    full = Image.new("RGB", (512, 512), INK)
    inner = m.resize((int(512 * 0.8), int(512 * 0.8)), Image.LANCZOS)
    full.paste(inner, (51, 51))
    full.save(os.path.join(PUB, "icon-maskable-512.png"))
    print("ikoner klara")


main()
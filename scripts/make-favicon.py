"""
Makes the browser-tab and home-screen icons from the Reformed logo.

    python3 scripts/make-favicon.py path/to/reformed-logo.png src/app

Cuts the "r" and the full stop out of the logo (the full wordmark is
unreadable at 16 px), sets them in the logo's near-black on the brand
off-white, and writes src/app/icon.png, apple-icon.png and favicon.ico.
Needs Pillow (pip install pillow). R_END is tuned to the 800 x 250 logo.
"""
import sys
from PIL import Image, ImageDraw

src, outdir = sys.argv[1], sys.argv[2]
logo = Image.open(src).convert("RGBA")
W, H = logo.size

# Ink mask: dark, opaque pixels.
px = logo.load()
mask = Image.new("L", (W, H), 0)
mp = mask.load()
for y in range(H):
    for x in range(W):
        r, g, b, a = px[x, y]
        if a > 128 and (r + g + b) / 3 < 110:
            mp[x, y] = 255

# The wordmark band is above the "PILATES" line: find the gap row between them.
rows = [sum(1 for x in range(W) if mp[x, y]) for y in range(H)]
ink_rows = [y for y in range(H) if rows[y]]
top = ink_rows[0]
y = top
while y < H and rows[y]:
    y += 1
band_bottom = y  # first empty row after the wordmark (descender-free word)
# Columns with ink inside the wordmark band, split into glyph runs.
cols = [any(mp[x, yy] for yy in range(top, band_bottom)) for x in range(W)]
runs, x = [], 0
while x < W:
    if cols[x]:
        s = x
        while x < W and cols[x]:
            x += 1
        runs.append((s, x))
    x += 1
print("wordmark rows", top, band_bottom, "glyph runs:", len(runs), runs[:3], "...", runs[-2:])

def glyph(run):
    x0, x1 = run
    box = mask.crop((x0, top, x1, band_bottom)).getbbox()
    return (x0 + box[0], top + box[1], x0 + box[2], top + box[3])

# r, e and f touch in this logo, so the first run is "ref". Column profiling shows the
# r's stem at x 27-56 and its arm to x 88; the e starts at x 90. Cut the r there.
R_END = 89
r_crop = mask.crop((runs[0][0], top, R_END, band_bottom)).getbbox()
r_box = (runs[0][0] + r_crop[0], top + r_crop[1], runs[0][0] + r_crop[2], top + r_crop[3])
dot_box = glyph(runs[-1])
print("r box", r_box, "dot box", dot_box)

# Compose "r." keeping each glyph's original height on the line; gap = 0.35 x dot width.
r_img, dot_img = mask.crop(r_box), mask.crop(dot_box)
gap = round((dot_box[2] - dot_box[0]) * 0.35)
baseline = max(r_box[3], dot_box[3])
top_y = min(r_box[1], dot_box[1])
mark_w = r_img.width + gap + dot_img.width
mark_h = baseline - top_y
mark = Image.new("L", (mark_w, mark_h), 0)
mark.paste(r_img, (0, r_box[1] - top_y))
mark.paste(dot_img, (r_img.width + gap, dot_box[1] - top_y))

def tile(size, radius_frac=0.22, fill_frac=0.7):
    S = size * 4  # draw large, then scale down for smooth edges
    bg = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(bg)
    d.rounded_rectangle((0, 0, S - 1, S - 1), radius=round(S * radius_frac), fill=(243, 240, 235, 255))
    scale = (S * fill_frac) / max(mark.width, mark.height)
    m = mark.resize((max(1, round(mark.width * scale)), max(1, round(mark.height * scale))), Image.LANCZOS)
    ink = Image.new("RGBA", m.size, (20, 20, 20, 255))
    ox = (S - m.width) // 2
    oy = (S - m.height) // 2 + round(S * 0.02)
    bg.paste(ink, (ox, oy), m)
    return bg.resize((size, size), Image.LANCZOS)

tile(512).save(f"{outdir}/icon.png")
tile(180, radius_frac=0.0).save(f"{outdir}/apple-icon.png")  # iOS rounds the corners itself
ico = tile(256)
ico.save(f"{outdir}/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
print("written")

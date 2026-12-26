from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "images" / "logo-heaven.jpeg"
OUT_CREAM = ROOT / "public" / "images" / "logo-cream.png"
OUT_OLIVE = ROOT / "public" / "images" / "logo-olive.png"

def make_transparent_variants():
    img = Image.open(SRC).convert("RGBA")
    w, h = img.size
    px = img.load()

    # Sample corner pixels to estimate background color (dark olive green)
    corners = [px[2, 2], px[w - 3, 2], px[2, h - 3], px[w - 3, h - 3]]
    bg_r = sum(c[0] for c in corners) / 4.0
    bg_g = sum(c[1] for c in corners) / 4.0
    bg_b = sum(c[2] for c in corners) / 4.0

    # Also sample inner olive fill if any (pixel near edge of circle or top-center)
    # Using Euclidean color distance + luminance ramp for crisp anti-aliased alpha
    alpha_img = Image.new("L", (w, h), 0)
    apx = alpha_img.load()

    bg_lum = 0.299 * bg_r + 0.587 * bg_g + 0.114 * bg_b

    for y in range(h):
        for x in range(w):
            r, g, b, _ = px[x, y]
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            dist = ((r - bg_r) ** 2 + (g - bg_g) ** 2 + (b - bg_b) ** 2) ** 0.5
            # Foreground is significantly brighter than the dark olive background
            diff = lum - bg_lum
            if diff <= 26 or dist <= 32:
                a = 0
            elif diff >= 85:
                a = 255
            else:
                a = int(round((diff - 26) / (85 - 26) * 255))
            apx[x, y] = max(0, min(255, a))

    # Tightly crop to non-transparent content with small breathing room
    bbox = alpha_img.getbbox()
    if bbox:
        pad = 6
        left = max(0, bbox[0] - pad)
        top = max(0, bbox[1] - pad)
        right = min(w, bbox[2] + pad)
        bottom = min(h, bbox[3] + pad)
        alpha_img = alpha_img.crop((left, top, right, bottom))

    cw, ch = alpha_img.size

    # Cream variant (#EAE0CC)
    cream = Image.new("RGBA", (cw, ch), (0xEA, 0xE0, 0xCC, 255))
    cream.putalpha(alpha_img)
    cream.save(OUT_CREAM, "PNG", optimize=True)

    # Olive variant (#2E331D)
    olive = Image.new("RGBA", (cw, ch), (0x2E, 0x33, 0x1D, 255))
    olive.putalpha(alpha_img)
    olive.save(OUT_OLIVE, "PNG", optimize=True)

    print(f"Generated {OUT_CREAM.name} ({OUT_CREAM.stat().st_size} B, {cw}x{ch})")
    print(f"Generated {OUT_OLIVE.name} ({OUT_OLIVE.stat().st_size} B, {cw}x{ch})")

if __name__ == "__main__":
    make_transparent_variants()

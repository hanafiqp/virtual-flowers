# Recolour a cut-out (e.g. the satin bow) by mapping its brightness onto a new colour ramp.
# Usage: python -I recolor.py in.webp out.webp "#460812" "#961a1e" "#e26e68"   (dark, mid, light)
import sys, numpy as np
from PIL import Image
src, dst, *cols = sys.argv[1:]
hexrgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
d, m, l = (hexrgb(c) for c in cols)
a = np.asarray(Image.open(src).convert("RGBA")).astype(np.float32)
rgb, al = a[..., :3] / 255, a[..., 3:]
lum = (0.3 * rgb[..., 0] + 0.59 * rgb[..., 1] + 0.11 * rgb[..., 2])[..., None]
mask = al[..., 0] > 128
lum = np.clip((lum - lum[mask].min()) / (np.percentile(lum[mask], 99) - lum[mask].min() + 1e-6), 0, 1.15)
out = np.where(lum < 0.55, d + (m - d) * (lum / 0.55), m + (l - m) * ((lum - 0.55) / 0.45))
Image.fromarray(np.concatenate([np.clip(out, 0, 1) * 255, al], -1).astype(np.uint8)).save(dst, "WEBP", quality=88, method=6)

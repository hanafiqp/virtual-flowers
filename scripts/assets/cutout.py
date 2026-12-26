# Remove a plain light background: flood-fill from the borders, soft edges, remove white fringe.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
src, dst, thr = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 222
holes = len(sys.argv) > 4 and sys.argv[4] == 'holes'  # also cut enclosed background pockets
im = Image.open(src).convert("RGBA")
a0 = np.asarray(im).astype(np.float32)
rgb, alpha_in = a0[..., :3], a0[..., 3] / 255.0
# Background colour = median of the border pixels
border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
bg = np.median(border, axis=0)
dist = np.sqrt(((rgb - bg) ** 2).sum(-1))           # distance from background colour
sat = rgb.max(-1) - rgb.min(-1)
cand = (dist < (255 - thr) * 1.6) & (sat < 40) | (alpha_in < 0.05)
lab, n = ndi.label(cand)
edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
bgmask = np.isin(lab, edge[edge > 0])
if holes: bgmask = bgmask | (cand & (dist < 22))
fg = ~bgmask
# Keep the main subject: drop specks (scale bars, dust) under 2% of the largest part
fl, fn = ndi.label(fg)
if fn:
    sizes = ndi.sum(fg, fl, range(1, fn + 1))
    keep = np.isin(fl, 1 + np.where(sizes >= sizes.max() * 0.02)[0])
    fg = keep if holes else (ndi.binary_fill_holes(keep) & ~(bgmask & ~ndi.binary_fill_holes(keep)) | keep)
# Soft edge: inside a thin band, alpha follows distance from the background colour
band = ndi.binary_dilation(fg, iterations=2) & ~ndi.binary_erosion(fg, iterations=2)
soft = np.clip((dist - 12) / 50, 0, 1)
alpha = np.where(band, soft * ndi.binary_dilation(fg, iterations=2), fg.astype(np.float32))
alpha = ndi.gaussian_filter(alpha, 0.6) * alpha_in
# Remove the white fringe: un-mix the background colour from edge pixels
a = np.clip(alpha, 1e-3, 1)[..., None]
clean = np.clip((rgb - (1 - a) * bg) / a, 0, 255)
out = np.dstack([np.where(alpha[..., None] > 0.02, clean, 0), alpha * 255]).astype(np.uint8)
img = Image.fromarray(out, "RGBA")
bbox = img.getbbox(); img = img.crop(bbox)
img.thumbnail((560, 560), Image.LANCZOS)
img.save(dst, "WEBP", quality=86, method=6)
print(os.path.basename(dst), img.size, os.path.getsize(dst) // 1024, "KB")

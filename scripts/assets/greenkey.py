# Cut out green foliage scans: keep saturated (coloured) pixels, drop paper, shadows and scale bars.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
src, dst = sys.argv[1], sys.argv[2]
rgb = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
mx, mn = rgb.max(-1), rgb.min(-1)
sat = (mx - mn) / np.maximum(mx, 1)
alpha = np.clip((sat - 0.16) / 0.12, 0, 1)          # soft key on saturation
core = alpha > 0.5
lab, n = ndi.label(core)
if n:
    sizes = ndi.sum(core, lab, range(1, n + 1))
    keep = np.isin(lab, 1 + np.where(sizes >= sizes.max() * 0.01)[0])
    alpha = alpha * ndi.binary_dilation(keep, iterations=2)
alpha = ndi.gaussian_filter(alpha, 0.5)
bg = np.median(np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]), axis=0)
a = np.clip(alpha, 1e-3, 1)[..., None]
clean = np.clip((rgb - (1 - a) * bg) / a, 0, 255)
img = Image.fromarray(np.dstack([clean, alpha * 255]).astype(np.uint8))
img = img.crop(img.getbbox()); img.thumbnail((560, 560), Image.LANCZOS)
img.save(dst, "WEBP", quality=86, method=6)
print(os.path.basename(dst), img.size, os.path.getsize(dst) // 1024, "KB")

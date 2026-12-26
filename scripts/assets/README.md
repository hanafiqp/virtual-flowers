# Adding photos

Build-time tools only (never shipped). Photos come from Wikimedia Commons.

1. Set up once, outside the repo:
   `python3 -m venv ~/vf-venv && ~/vf-venv/bin/pip install pillow numpy scipy`
2. Find candidates with a licence that allows commercial use (no NC):
   `~/vf-venv/bin/python -I cats.py candidates.json` (Commons "on white background" categories)
3. Download into an empty folder of its own, then cut out (run tools with `-I`, from outside that folder):
   - flowers on white: `python -I cutout.py in.jpg out.webp 222` (add `holes` to also remove enclosed background, e.g. lilies, dahlias)
   - foliage scans: `python -I greenkey.py in.jpg out.webp`
   - other colours of a ribbon: `python -I recolor.py bow-pink.webp bow-red.webp "#460812" "#961a1e" "#e26e68"`
4. Check every edge at 2x on a dark and a kraft background. Reject halos.
5. Copy to `public/flowers/`, add the flower to `src/lib/bouquet/catalog.ts` (append a new `p-*` ID only),
   add its credit to `src/lib/credits.ts`, then run `node scripts/credits-md.mjs`. `npm test` checks every file has a credit.

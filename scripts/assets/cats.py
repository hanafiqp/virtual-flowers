# Collect files from Commons "on white background" categories with commercial-friendly licences.
import json, sys, time, urllib.parse, urllib.request
UA = "virtual-flowers-asset-search/0.1 (personal project)"
API = "https://commons.wikimedia.org/w/api.php?"
def get(params):
    for attempt in range(4):
        try:
            r = urllib.request.urlopen(urllib.request.Request(API + urllib.parse.urlencode(params), headers={"User-Agent": UA}), timeout=40)
            return json.load(r)
        except Exception as e:
            time.sleep(5 * (attempt + 1))
    return {}
cats = ["Flowers on white background", "Pink flowers on white background", "Red flowers on white background", "White flowers on white background",
        "Yellow flowers on white background", "Orange flowers on white background", "Purple flowers on white background", "Blue flowers on white background",
        "Leaves on white background"]
files = []
for c in cats:
    d = get({"action": "query", "list": "categorymembers", "cmtitle": "Category:" + c, "cmtype": "file", "cmlimit": 500, "format": "json"})
    files += [(c, m["title"]) for m in d.get("query", {}).get("categorymembers", [])]
    time.sleep(1)
print("files", len(files), file=sys.stderr)
OK = ("cc0", "public domain", "pd", "cc by ", "cc by-sa ", "cc-by", "cc-by-sa")
out = []
for i in range(0, len(files), 40):
    chunk = files[i:i + 40]
    d = get({"action": "query", "titles": "|".join(t for _, t in chunk), "prop": "imageinfo", "iiprop": "url|extmetadata|size|mime", "iiurlwidth": 640, "format": "json"})
    cat_of = {t: c for c, t in chunk}
    for p in d.get("query", {}).get("pages", {}).values():
        if "imageinfo" not in p: continue
        ii = p["imageinfo"][0]; m = ii.get("extmetadata", {})
        lic = (m.get("LicenseShortName", {}).get("value") or "").strip()
        l = lic.lower()
        if not l.startswith(OK) or "nc" in l.replace("cc0", "").split() or "-nc" in l or " nc" in l: continue
        if ii.get("mime") not in ("image/jpeg", "image/png", "image/webp") or ii["width"] < 600: continue
        out.append({"title": p["title"], "cat": cat_of.get(p["title"], ""), "lic": lic, "thumb": ii.get("thumburl"), "orig": ii.get("url"),
                    "page": ii.get("descriptionurl"), "artist": (m.get("Artist", {}).get("value") or "")[:300], "w": ii["width"], "h": ii["height"]})
    time.sleep(1)
json.dump(out, open(sys.argv[1], "w"), indent=1)
print("usable", len(out), file=sys.stderr)

#!/usr/bin/env python3
"""Generate approved Zamrud PWA and Android launcher icons from the checked-in pack."""
from pathlib import Path
from zipfile import ZipFile
from io import BytesIO
import json
import re
from PIL import Image, ImageOps, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
PACK = ROOT / "SAKAKER-new-icon-assets.zip"
if not PACK.is_file():
    raise SystemExit(f"Missing approved icon pack: {PACK}")

candidates = []
with ZipFile(PACK) as archive:
    for info in archive.infolist():
        if info.is_dir() or Path(info.filename).suffix.lower() not in {".png", ".jpg", ".jpeg", ".webp"}:
            continue
        try:
            image = Image.open(BytesIO(archive.read(info))).convert("RGBA")
            width, height = image.size
            if min(width, height) >= 256:
                square_penalty = 0 if width == height else 1
                name_bonus = 0 if any(key in info.filename.lower() for key in ("icon", "launcher", "logo", "app")) else 1
                candidates.append((square_penalty, -min(width, height), name_bonus, info.filename, image))
        except Exception:
            continue
if not candidates:
    raise SystemExit("No suitable image at least 256px found in SAKAKER-new-icon-assets.zip")
candidates.sort(key=lambda item: (item[0], item[1], item[2], item[3]))
source_name, source = candidates[0][3], candidates[0][4]
if source.width != source.height:
    side = min(source.size)
    source = ImageOps.fit(source, (side, side), method=Image.Resampling.LANCZOS)

def square(size):
    return ImageOps.fit(source, (size, size), method=Image.Resampling.LANCZOS)

def save_png(image, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, "PNG", optimize=True)

save_png(square(192), ROOT / "sakaker-zamrud-icon-192.png")
save_png(square(512), ROOT / "sakaker-zamrud-icon-512.png")
save_png(square(512), ROOT / "ic_launcher.png")
round_icon = square(512)
round_mask = Image.new("L", (512, 512), 0)
ImageDraw.Draw(round_mask).ellipse((0, 0, 511, 511), fill=255)
round_icon.putalpha(round_mask)
save_png(round_icon, ROOT / "ic_launcher_round.png")
rgb = Image.new("RGB", (512, 512), "#07130F")
full = square(512)
rgb.paste(full, mask=full.getchannel("A"))
rgb.save(ROOT / "sakaker_app_icon_512.jpg", "JPEG", quality=95, optimize=True)
(ROOT / "favicon.svg").write_text(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><image href="/sakaker-zamrud-icon-512.png" width="512" height="512"/></svg>\n',
    encoding="utf-8")

res = ROOT / "sakaker-official-app/app/src/main/res"
for density, pixels in (("mdpi",48),("hdpi",72),("xhdpi",96),("xxhdpi",144),("xxxhdpi",192)):
    normal = square(pixels)
    save_png(normal, res / f"mipmap-{density}/ic_launcher.png")
    circle = square(pixels)
    mask = Image.new("L", (pixels,pixels), 0)
    ImageDraw.Draw(mask).ellipse((0,0,pixels-1,pixels-1), fill=255)
    circle.putalpha(mask)
    save_png(circle, res / f"mipmap-{density}/ic_launcher_round.png")

foreground = Image.new("RGBA", (432,432), (0,0,0,0))
foreground.alpha_composite(square(288), (72,72))
save_png(foreground, res / "drawable-nodpi/ic_launcher_foreground_image.png")
adaptive = '''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/icon_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground_image" />
</adaptive-icon>
'''
for filename in ("ic_launcher.xml","ic_launcher_round.xml"):
    target = res / "mipmap-anydpi-v26" / filename
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(adaptive, encoding="utf-8")
values = res / "values"
values.mkdir(parents=True, exist_ok=True)
colors_path = values / "colors.xml"
colors_xml = colors_path.read_text(encoding="utf-8")
colors_xml, replaced = re.subn(
    r'<color name="icon_background">.*?</color>',
    '<color name="icon_background">#07130F</color>',
    colors_xml,
    count=1
)
if not replaced:
    raise SystemExit("Existing colors.xml is missing the icon_background color resource")
colors_path.write_text(colors_xml, encoding="utf-8")

manifest_path = ROOT / "manifest.json"
manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
manifest["icons"] = [
    {"src":"/sakaker-zamrud-icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},
    {"src":"/sakaker-zamrud-icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"},
    {"src":"/ic_launcher_round.png","sizes":"512x512","type":"image/png","purpose":"any"}
]
manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

index_path = ROOT / "index.html"
html = index_path.read_text(encoding="utf-8")
html = html.replace('href="/manifest.json"', 'href="/manifest.json?v=zamrud-20261218"')
html = html.replace('href="/ic_launcher.png"', 'href="/sakaker-zamrud-icon-512.png?v=zamrud-20261218"')
html = html.replace('href="/favicon.svg"', 'href="/favicon.svg?v=zamrud-20261218"')
html = html.replace('href="/sakaker_app_icon_512.jpg"', 'href="/sakaker-zamrud-icon-192.png?v=zamrud-20261218"')
index_path.write_text(html, encoding="utf-8")

# Keep the website cache release owned by the service worker. Re-generating
# unchanged Android icons must never downgrade it or append duplicate entries.
sw = (ROOT / "sw.js").read_text(encoding="utf-8")
cache_match = re.search(r"const CACHE = '([^']+)';", sw)
if not cache_match:
    raise SystemExit("Missing website cache version in sw.js")
cache_version = cache_match.group(1)
for icon in ("/ic_launcher_round.png", "/sakaker-zamrud-icon-192.png", "/sakaker-zamrud-icon-512.png"):
    if f"'{icon}'" not in sw:
        raise SystemExit(f"Missing PWA icon in sw.js: {icon}")

metadata = {
    "source_archive":"SAKAKER-new-icon-assets.zip",
    "source_member":source_name,
    "source_dimensions":list(source.size),
    "pwa_icons":["/sakaker-zamrud-icon-192.png","/sakaker-zamrud-icon-512.png","/ic_launcher_round.png"],
    "android_resources":"sakaker-official-app/app/src/main/res",
    "cache_version":cache_version
}
meta_path = ROOT / "sakaker-official-app/icon-assets/launcher-assets.json"
meta_path.parent.mkdir(parents=True, exist_ok=True)
meta_path.write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"Generated PWA and Android launcher icons from {source_name} ({source.width}x{source.height}).")

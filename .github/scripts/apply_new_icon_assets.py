#!/usr/bin/env python3
"""Apply the repository's uploaded SAKAKER icon pack to web and Android assets."""
# Keep the website and native launcher artwork in sync from one source pack.
from pathlib import Path
from zipfile import ZipFile
from io import BytesIO
import base64
from PIL import Image, ImageOps, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
PACK = ROOT / "SAKAKER-new-icon-assets.zip"
if not PACK.is_file():
    raise SystemExit("Missing SAKAKER-new-icon-assets.zip")

candidates = []
with ZipFile(PACK) as archive:
    for info in archive.infolist():
        if info.is_dir():
            continue
        suffix = Path(info.filename).suffix.lower()
        if suffix not in {".png", ".jpg", ".jpeg", ".webp"}:
            continue
        try:
            image = Image.open(BytesIO(archive.read(info))).convert("RGBA")
            w, h = image.size
            if min(w, h) >= 256:
                # Prefer square, large, icon-named images; the pack is dedicated to this app icon.
                square_penalty = 1 if w == h else 0
                name_bonus = 1 if any(k in info.filename.lower() for k in ("icon", "launcher", "logo", "app")) else 0
                candidates.append((square_penalty, -min(w, h), -name_bonus, info.filename, image))
        except Exception:
            pass

if not candidates:
    raise SystemExit("No usable raster icon (at least 256px) found in the uploaded ZIP.")

# Prefer square sources first, then the highest-resolution candidate.
candidates.sort(key=lambda item: (item[0], item[1], item[2], item[3]))
source_name, source = candidates[0][3], candidates[0][4]
if source.width != source.height:
    side = min(source.size)
    source = ImageOps.fit(source, (side, side), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))

def square(size):
    return ImageOps.fit(source, (size, size), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))

def save_png(image, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, "PNG", optimize=True)

# Website/PWA icons
web_icon = square(512)
save_png(web_icon, ROOT / "ic_launcher.png")
round_icon = web_icon.copy()
mask = Image.new("L", (512, 512), 0)
ImageDraw.Draw(mask).ellipse((0, 0, 511, 511), fill=255)
round_icon.putalpha(mask)
save_png(round_icon, ROOT / "ic_launcher_round.png")
jpg_bg = Image.new("RGB", (512, 512), "#071F1A")
jpg_bg.paste(web_icon, mask=web_icon.getchannel("A"))
jpg_bg.save(ROOT / "sakaker_app_icon_512.jpg", "JPEG", quality=94, optimize=True)
(ROOT / "favicon.svg").write_text(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><image href="/ic_launcher.png" width="512" height="512"/></svg>\n',
    encoding="utf-8"
)

# Legacy Android launcher density icons.
res = ROOT / "sakaker-official-app/app/src/main/res"
for density, px in (("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)):
    folder = res / f"mipmap-{density}"
    save_png(square(px), folder / "ic_launcher.png")
    circle = square(px)
    alpha = Image.new("L", (px, px), 0)
    ImageDraw.Draw(alpha).ellipse((0, 0, px - 1, px - 1), fill=255)
    circle.putalpha(alpha)
    save_png(circle, folder / "ic_launcher_round.png")

# Adaptive launcher foreground: keep the complete mark inside Android's safe zone.
foreground = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
mark = square(288)
foreground.alpha_composite(mark, ((432 - 288) // 2, (432 - 288) // 2))
save_png(foreground, res / "drawable-nodpi/ic_launcher_foreground_image.png")

adaptive = '''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/icon_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground_image" />
</adaptive-icon>
'''
for name in ("ic_launcher.xml", "ic_launcher_round.xml"):
    (res / "mipmap-anydpi-v26" / name).write_text(adaptive, encoding="utf-8")

print(f"Applied icon source: {source_name} ({source.width}x{source.height})")
print("Updated website PWA icons and all SAKAKER Official Android launcher densities.")

# Small, sharp copies of the shop's own product photos (public/img/p → public/img/t, 320 px).
# Browsers blur when they shrink a 1,500 px photo to an 80 px tile; a pre-sized copy stays crisp.
import os, sys
from PIL import Image, ImageFilter
src, dst, size = 'public/img/p', 'public/img/t', 320
os.makedirs(dst, exist_ok=True)
n = 0
for f in sorted(os.listdir(src)):
    if not f.lower().endswith(('.webp', '.png', '.jpg', '.jpeg')): continue
    out = os.path.join(dst, os.path.splitext(f)[0] + '.webp')
    if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(os.path.join(src, f)): continue
    im = Image.open(os.path.join(src, f))
    im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
    im.thumbnail((size, size), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=0.6, percent=60, threshold=2))
    im.save(out, 'WEBP', quality=88, method=6)
    n += 1
print('thumbs made', n)

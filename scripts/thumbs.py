# Pre-sized, sharp copies of the shop's own photos. Browsers blur when they shrink a 1,500 px photo
# to a 100–250 px tile, so cards and thumbnails load a copy close to the size they are shown at.
#   public/img/p/*  → public/img/t (320 px) and public/img/m (640 px)
#   public/brand/logo*.png → public/brand/s (340 px wide)
import os
from PIL import Image, ImageFilter

def make(src_dir, dst_dir, size, names=None, fmt='WEBP'):
    os.makedirs(dst_dir, exist_ok=True)
    n = 0
    for f in sorted(os.listdir(src_dir)):
        if not f.lower().endswith(('.webp', '.png', '.jpg', '.jpeg')) or (names and not names(f)): continue
        ext = '.png' if fmt == 'PNG' else '.webp'
        out = os.path.join(dst_dir, os.path.splitext(f)[0] + ext)
        if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(os.path.join(src_dir, f)): continue
        im = Image.open(os.path.join(src_dir, f))
        im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
        im.thumbnail((size, size if fmt != 'PNG' else 10000), Image.LANCZOS)
        im = im.filter(ImageFilter.UnsharpMask(radius=0.6, percent=60, threshold=2))
        if fmt == 'PNG': im.save(out, 'PNG', optimize=True)
        else: im.save(out, 'WEBP', quality=88, method=6)
        n += 1
    return n

print('t', make('public/img/p', 'public/img/t', 320))
print('m', make('public/img/p', 'public/img/m', 640))
print('logo', make('public/brand', 'public/brand/s', 340, lambda f: f.startswith('logo'), 'PNG'))

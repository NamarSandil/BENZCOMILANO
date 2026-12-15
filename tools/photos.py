"""Turn the shop's photos into the files the site shows.

    python tools/photos.py

The originals are the numbered files in assets/gallery/: 1.jpeg ... 9.jpeg,
in page order (1.jpeg becomes g1). For each one this writes:

  assets/gallery/g1-400.webp, g1-800.webp   4:5 tiles, upright, so clothes
                                            show from head to toe
  assets/gallery/g1.webp                    the whole photo, uncropped, for
                                            when a tile is opened

and from the photo named in ABOUT, the "About us" picture:

  assets/about/about-450.webp ... -900.webp  4:5

Every file is drawn fresh from the pixels: nothing the camera or phone
stored inside the original (EXIF, the GPS position, editing history) is
carried over. Colours are converted to sRGB, the colour space browsers
assume. The originals are never changed, moved or deleted.

To change a crop, change that photo's focus below and run this again. The
tile widths match THUMB_WIDTHS in script.js; the 4:5 shape matches
--photo-ratio in styles.css - change them together.
"""
import io
import os
import sys

from PIL import Image, ImageCms, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GALLERY_DIR = os.path.join(ROOT, "assets", "gallery")

# (id, original, focus x, focus y). The focus is the point that stays in the
# middle of the crop, as fractions of the width and height; (0.5, 0.5) is the
# centre. The originals are 3:4, so a 4:5 tile only trims a little off the
# top and bottom: y says where. 0.4 keeps more of the top (heads).
GALLERY = [
    ("g1", "1.jpeg", 0.5, 0.5),    # trousers on a rail
    ("g2", "2.jpeg", 0.5, 0.4),    # summer couple by the water
    ("g3", "3.jpeg", 0.5, 0.4),    # winter coats
    ("g4", "4.jpeg", 0.5, 0.4),    # suits
    ("g5", "5.jpeg", 0.5, 0.4),    # evening gown
    ("g6", "6.jpeg", 0.5, 0.5),    # in the shop
    ("g7", "7.jpeg", 0.5, 0.5),    # shorts, laid flat
    ("g8", "8.jpeg", 0.5, 0.4),    # black abaya
    ("g9", "9.jpeg", 0.5, 0.45),   # linen on a rail
]
ABOUT = ("9.jpeg", 0.55, 0.45)

TILE_SIZES = [(400, 76), (800, 70)]          # (width, WebP quality)
ABOUT_SIZES = [(450, 76), (675, 72), (900, 68)]
FULL_LONG_SIDE, FULL_QUALITY = 1600, 78
RATIO = 4 / 5

SRGB = ImageCms.createProfile("sRGB")


def load(name):
    """Open an original upright and in sRGB, with nothing else attached."""
    path = os.path.join(GALLERY_DIR, name)
    if not os.path.exists(path):
        sys.exit("Missing original: %s" % path)
    im = ImageOps.exif_transpose(Image.open(path))
    icc = im.info.get("icc_profile")
    if icc:
        src = ImageCms.ImageCmsProfile(io.BytesIO(icc))
        if "srgb" not in ImageCms.getProfileDescription(src).lower():
            im = ImageCms.profileToProfile(im, src, SRGB, outputMode="RGB")
    return im.convert("RGB")


def crop(im, aspect, fx, fy):
    """The largest crop of the given width/height ratio, centred as near to
    the focus point as the edges allow."""
    w, h = im.size
    if w / h > aspect:
        cw, ch = round(h * aspect), h
    else:
        cw, ch = w, round(w / aspect)
    left = min(max(round(fx * w - cw / 2), 0), w - cw)
    top = min(max(round(fy * h - ch / 2), 0), h - ch)
    return im.crop((left, top, left + cw, top + ch))


def save_webp(im, path, quality):
    im.save(path, "WEBP", quality=quality, method=6)   # no exif=, no icc_profile=


def sizes(im, path_for, steps, notes):
    w, h = im.size
    for width, quality in steps:
        if width > w * 1.2:
            notes.append("  note: %s is enlarged from %dpx" % (os.path.basename(path_for(width)), w))
        save_webp(im.resize((width, round(width * h / w)), Image.LANCZOS), path_for(width), quality)


def main():
    notes = []
    out = lambda *p: os.path.join(ROOT, "assets", *p)
    os.makedirs(out("about"), exist_ok=True)

    for gid, name, fx, fy in GALLERY:
        whole = load(name)
        sizes(crop(whole, RATIO, fx, fy), lambda w: out("gallery", "%s-%d.webp" % (gid, w)), TILE_SIZES, notes)
        full = whole.copy()
        full.thumbnail((FULL_LONG_SIDE, FULL_LONG_SIDE), Image.LANCZOS)   # never enlarges
        save_webp(full, out("gallery", "%s.webp" % gid), FULL_QUALITY)

    name, fx, fy = ABOUT
    sizes(crop(load(name), RATIO, fx, fy), lambda w: out("about", "about-%d.webp" % w), ABOUT_SIZES, notes)

    print("Wrote %d gallery photos and the About photo." % len(GALLERY))
    if notes:
        print("\n".join(notes))


if __name__ == "__main__":
    main()

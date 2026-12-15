"""Make the browser and phone icons from the logo's crest.

    python tools/icons.py

Reads assets/logo/crest-192.webp (the crest cut from the owner's logo) and
writes, each on the logo's own dark paper (#1b1025):

  favicon.ico                   16, 32 and 48 px, for browser tabs
  apple-touch-icon.png          180 px, for an iPhone home screen
  assets/logo/icon-192.png      192 px, for Android and modern browsers

The crest is tall and narrow, so it is centred on a square with a little
room around it; at 16 px only its shape and gold read, which is enough.
"""
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAPER = (27, 16, 37, 255)


def square(crest, size, fill=0.84, radius=0.0):
    """The crest centred on a square of the logo's paper, `fill` of its height."""
    im = Image.new("RGBA", (size, size), PAPER)
    c = crest.copy()
    c.thumbnail((size, round(size * fill)), Image.LANCZOS)
    im.alpha_composite(c, ((size - c.width) // 2, (size - c.height) // 2))
    return im


def main():
    crest = Image.open(os.path.join(ROOT, "assets", "logo", "crest-192.webp")).convert("RGBA")
    big = square(crest, 256, fill=0.86)
    big.save(os.path.join(ROOT, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])
    square(crest, 180, fill=0.74).convert("RGB").save(os.path.join(ROOT, "apple-touch-icon.png"), optimize=True)
    square(crest, 192, fill=0.74).convert("RGB").save(os.path.join(ROOT, "assets", "logo", "icon-192.png"), optimize=True)
    print("Wrote favicon.ico, apple-touch-icon.png and assets/logo/icon-192.png.")


if __name__ == "__main__":
    main()

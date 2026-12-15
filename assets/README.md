# Pictures

Every picture the site shows lives here, **made by a script**, not copied by
hand, because each one needs several sizes and a careful crop.

## Swapping a photo

The originals are the numbered files in `gallery/`: `1.jpeg` to `9.jpeg`, in
page order (`1.jpeg` is `g1`).

1. **Put the new photo in `gallery/` under the same number**, as `.jpeg`.
2. **Run** `python tools/photos.py` from the website folder. It makes the
   `.webp` files the site shows. Look at the results: if something important
   is cut, change that photo's focus point in `tools/photos.py`.
3. **Change its caption**, `g1` … `g9` in `i18n.js`, in all three languages.
   The caption is also what a screen reader says, so it describes the photo.
4. **Check its category** in the list at the top of `script.js`: `a` everyday
   wear, `b` dressed up, `c` in the shop. The button labels are `filter_a` …
   `filter_c` in `i18n.js`. A filter with no photos hides itself.
5. **Change its price** in the same list: `price: 299`, in kronor with VAT
   included, or `price: null` for none.
6. **Build** as usual: `python tools/build.py`.

More or fewer photos: change `GALLERY` in `tools/photos.py`, `galleryItems` in
`script.js` and the `g*` captions together.

**One photo is used twice.** `9.jpeg` is also "About us" (its description is
`about_img_alt` in `i18n.js`). To use another, put it in `gallery/` under any
name and change `ABOUT` in `tools/photos.py`.

## Swapping the film beside the headline

The original is `hero/1.mp4`: 6 seconds, 1280x720.

1. **Put the new film there under the same name** and run `python tools/hero.py`
   (needs ffmpeg). If its length or size differs, change the numbers at the top
   of that file first. To try it without touching the site, give it a folder:
   `python tools/hero.py C:\some\test\folder`.
2. **Look at it in all three languages, on a computer and on a phone.** Its
   sides are cut to fit the space beside the headline; `object-position` on
   `.hero-bg` in `styles.css` decides which part stays in view.
   Arabic shows the film turned around, so writing in it would read backwards.
3. **On a phone** only an upright strip shows. `PHONE_X` in `tools/hero.py` says
   where it sits (0.78 = the woman at the rail in the current film).

The film is silent, repeats, and stops when it is off screen. Visitors can pause
it with the round button, and those who asked their device for less motion or
less data get the first frame only, until they press play. Firefox, Chrome and
Edge play it from any web server; Safari needs one that can send part of a file,
which GitHub Pages and other real hosts do but `python -m http.server` doesn't.
To look at the site on this computer, use `python tools/serve.py` instead.

## What the scripts make

| Files | Shape | Used for |
|---|---|---|
| `hero/hero.mp4`, `hero.webp` | 16:9 | Beside the headline: the film and its first frame |
| `hero/hero-phone.mp4`, `hero-phone.webp` | 2:3 | The same for a phone held upright |
| `about/about-450.webp` … `-900` | 4:5 | "About us" |
| `gallery/g1-400.webp`, `-800` | 4:5 | A gallery tile: phones get the small one |
| `gallery/g1.webp` | as taken | The whole photo, when a tile is opened |
| `logo/crest-192.webp`, `logo/name-450.webp` | pieces | The logo in the header |
| `logo/logo-520.webp`, `-780` | whole | The logo in the footer and on the 404 page |
| `logo/icon-192.png` | 192×192 | The icon for phones and browsers |
| `og.jpg` | 1200×630 | The logo, shown when the site is shared |

The film comes from `tools/hero.py`, the photos from `tools/photos.py`, and
the icons (`logo/icon-192.png`, `favicon.ico`, `apple-touch-icon.png`) from
`tools/icons.py`. The logo pieces and `og.jpg` were cut from the owner's logo
(`logo.webp`, the large master) in December 2026; the script that cut them is
lost, so a new logo means new pieces made by hand at the same sizes, then
`python tools/icons.py`.

- **The numbered originals, and the original film, are not uploaded** (`.gitignore`): visitors only
  need the small files. Dragging the whole folder into GitHub's web upload
  ignores that list, so don't.
- **Every file is drawn fresh.** Nothing stored inside the originals is
  copied: no camera data, no GPS position. Colours are converted to sRGB.
- **One shape for every photo.** Tiles and the About photo are 4:5, upright,
  so clothes show from head to toe. To change it site-wide, change
  `--photo-ratio` in `styles.css` and the `4 / 5` crops in `tools/photos.py`
  together.
- **Size of the originals.** Most are 864 pixels wide; 6.jpeg and 7.jpeg are
  only 605, so their larger tile is slightly enlarged. That is enough for the
  gallery, but a sharper photo is welcome. The film is 1280 wide; one of 1920 would be sharper on large
  screens.

## Permission: read before adding any photo

Photos of identifiable people need their permission before they go on a
public website (GDPR, and plain courtesy). Opening a tile shows the whole
picture, so look for readable details first: names on a sign or a glass, a
date, a car's number plate.

# BENZCOMILANO – website

Static website for BENZCOMILANO, women's and men's clothing in Stockholm since
2007. Three languages, each with its own address: Swedish at `/` (the source),
English at `/en/` and Arabic at `/ar/`. No framework and nothing to install
beyond Python 3 (and Pillow and ffmpeg only to remake pictures or the film).

## Where to change what

| To change | Edit | Then run |
|---|---|---|
| Any wording, in any language | `i18n.js` (all three languages at once) | `python tools/build.py` |
| Layout, sections, images | `index.html`, `integritet.html` | `python tools/build.py` |
| Look: colours, sizes | the tokens at the top of `styles.css` | `python tools/build.py` |
| Photos, prices, categories | see `assets/README.md` | `python tools/photos.py`, then build |
| The film beside the headline | see `assets/README.md` | `python tools/hero.py` |
| Shop address, phone, email | contact section and the form's `action` in `index.html`, `BUSINESS` in `tools/build.py`, `pp_who_p` in `i18n.js`, `WHATSAPP_NUMBER` / `BOOKING_EMAIL` in `script.js` – all together | `python tools/build.py` |

**Never edit `en/`, `ar/`, `sitemap.xml`, `robots.txt` or `404.html`**: the
build writes them and overwrites any change. GitHub also runs the build on
every push (`.github/workflows/build-pages.yml`).

To look at the site on this computer: `python tools/serve.py`, then open
http://127.0.0.1:4330/ (it can play the film, unlike `python -m http.server`).

## How the shop works

- **Basket = an enquiry, not a checkout.** Nothing is paid on the site.
  The basket (kept in the visitor's browser) is sent with the form or the
  WhatsApp message, and the shop confirms size, colour and price.
- **The form** sends email through FormSubmit to `tok129051@gmail.com`. The
  first real enquiry from the live site triggers a one-time "Activate Form"
  email there: click it, or enquiries are held. It does not work from a file
  on a computer. The WhatsApp button opens a chat with +46 76 200 05 64.
- **Prices** are per photo, in kronor with VAT. Photos showing several
  garments say "från" (from); see `galleryItems` in `script.js`.

## Still missing from the owner

Until these are in, `INDEXABLE = False` in `tools/build.py` keeps search
engines away (noindex on every page).

- [ ] **Organisation number** (Swedish e-commerce law wants it on the site).
      For an enskild firma it is the owner's personnummer: decide before
      publishing it.
- [ ] **Shop street address** (only "Stockholm" is shown now).
- [ ] **Own domain.** `SITE` in `tools/build.py` is the old GitHub Pages
      address `https://namarsandil.github.io/BENZCOMILANO/`, which only works
      again once a public repository named BENZCOMILANO is on that account
      with Pages turned on. The share picture and the 404 page depend on it.
- [ ] **Delivery details**: area, price, time and who delivers. The site
      promises none of them yet, on purpose.
- [ ] **Languages in the shop**: whether customers are served in Swedish,
      English and Arabic. The site does not claim it.
- [ ] Which garment the "från" prices (photos 1–4, 6, 9) are for.

When they are in: change them everywhere the table above says, set
`INDEXABLE = True`, run the build.

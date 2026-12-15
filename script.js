/* ===== Gallery data =====
   The shop's own photos, in page order. For each id:
   - the caption is g1...g9 in i18n.js (also what a screen reader says),
   - cat decides which filter shows it: a everyday, b dressed up, c in the shop,
   - price is in Swedish kronor, VAT included, as the owner gave it
     (December 2026). price: null shows no price.
   - from: true writes "from 60 kr": the photo shows several garments and the
     price is not for all of them. Ask the owner which garment it is for
     before changing it - never guess.

   The files are made by tools/photos.py from the numbered originals in
   assets/gallery/ (1.jpeg is g1): 4:5 tiles in two widths
   (g1-400.webp, g1-800.webp) and the whole photo for the lightbox (g1.webp).
   See assets/README.md. */
const galleryItems = [
  { id: 'g1', cat: 'c', price: 60, from: true },
  { id: 'g2', cat: 'a', price: 50, from: true },
  { id: 'g3', cat: 'a', price: 80, from: true },
  { id: 'g4', cat: 'b', price: 90, from: true },
  { id: 'g5', cat: 'b', price: 90 },
  { id: 'g6', cat: 'c', price: 90, from: true },
  { id: 'g7', cat: 'a', price: 90 },
  { id: 'g8', cat: 'b', price: 80 },
  { id: 'g9', cat: 'c', price: 90, from: true },
];

const THUMB_WIDTHS = [400, 800];
const THUMB_SIZES = '(min-width: 768px) 30vw, 46vw';

/* Pages in /en/ and /ar/ sit one folder down. The build marks them with
   <html data-root="../"> so assets/... resolves from the site root. */
const ROOT = document.documentElement.dataset.root || '';

/* Each language has its own address (/, /en/, /ar/), so the page's language
   is whatever its own <html lang> says. */
let currentLang = I18N[document.documentElement.lang] ? document.documentElement.lang : 'sv';
function t(key) { return (I18N[currentLang] && I18N[currentLang][key]) || ''; }
function tIn(lang, key) { return (I18N[lang] && I18N[lang][key]) || ''; }
function fill(str, vars) { return str.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)); }
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const byId = id => galleryItems.find(i => i.id === id);

/* "60 kr", "från 60 kr" - in the given language (default: the page's). */
function priceText(price, from, lang = currentLang) {
  if (price == null) return '';
  return fill(tIn(lang, from ? 'price_from' : 'price'), { n: price.toLocaleString(lang === 'ar' ? 'en' : lang) });
}

/* ===== Gallery ===== */
const grid = document.getElementById('galleryGrid');
let visibleItems = [];
let currentFilter = 'all';

function thumb(item) {
  const at = n => `${ROOT}assets/gallery/${item.id}-${n}.webp`;
  return `<img src="${at(800)}" srcset="${THUMB_WIDTHS.map(n => `${at(n)} ${n}w`).join(', ')}"` +
    ` sizes="${THUMB_SIZES}" width="800" height="1000" alt="" loading="lazy" decoding="async" />`;
}
function fullSize(item) { return `${ROOT}assets/gallery/${item.id}.webp`; }

function renderGallery(filter = currentFilter) {
  if (!grid) return;
  currentFilter = filter;
  grid.innerHTML = '';
  visibleItems = galleryItems
    .filter(i => filter === 'all' || i.cat === filter)
    .map(i => ({ ...i, title: t(i.id), label: t('filter_' + i.cat), priceLabel: priceText(i.price, i.from) }));

  visibleItems.forEach((item, idx) => {
    /* The photo is a button that opens it full size; the caption under it
       holds the price and a second button that puts it in the basket. The
       two buttons never overlap, so the add button covers no one's face. */
    const fig = document.createElement('figure');
    fig.className = 'g-item';
    fig.innerHTML = `
      <button type="button" class="g-btn">
        ${thumb(item)}
        <span class="g-zoom" aria-hidden="true"><svg class="icon"><use href="#i-expand"/></svg></span>
      </button>
      <figcaption class="g-info">
        <span class="g-text">
          <span class="g-title">${esc(item.title)}</span>
          <span class="g-price">${esc(item.priceLabel)}</span>
        </span>
        <button type="button" class="g-add">
          <svg class="icon" aria-hidden="true"><use href="#i-bag-plus"/></svg>
        </button>
      </figcaption>`;
    const open = fig.querySelector('.g-btn');
    open.setAttribute('aria-label', `${t('a11y_view')}: ${item.title}`);
    open.addEventListener('click', () => openLightbox(idx));
    const add = fig.querySelector('.g-add');
    add.addEventListener('click', () => addToCart(item.id));
    grid.appendChild(fig);
  });
  syncAddButtons();
}

/* ===== Filters =====
   A category with no photos hides its button instead of opening an empty
   gallery. It comes back by itself once a photo has that cat. */
document.querySelectorAll('.filter').forEach(btn => {
  const cat = btn.dataset.filter;
  if (cat !== 'all' && !galleryItems.some(i => i.cat === cat)) btn.hidden = true;
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(b => {
      const on = b === btn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    renderGallery(btn.dataset.filter);
  });
});

/* ===== Lightbox ===== */
const lb = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbCaption = document.getElementById('lbCaption');
let currentIndex = 0;
let lastFocused = null;

function openLightbox(idx) {
  lastFocused = document.activeElement;
  currentIndex = idx;
  updateLightbox();
  lb.classList.add('open');
  lb.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  document.getElementById('lbClose').focus();
}
function updateLightbox() {
  const item = visibleItems[currentIndex];
  lbImg.src = fullSize(item);
  lbImg.alt = item.title;
  lbCaption.textContent = [item.title, item.priceLabel].filter(Boolean).join(' — ');
}
function closeLightbox() {
  lb.classList.remove('open');
  lb.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (lastFocused && document.contains(lastFocused)) lastFocused.focus();
  lastFocused = null;
}
function navLightbox(dir) {
  currentIndex = (currentIndex + dir + visibleItems.length) % visibleItems.length;
  updateLightbox();
}
if (lb) {
  document.getElementById('lbClose').addEventListener('click', closeLightbox);
  document.getElementById('lbPrev').addEventListener('click', () => navLightbox(-1));
  document.getElementById('lbNext').addEventListener('click', () => navLightbox(1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    const rtl = document.documentElement.dir === 'rtl';
    if (e.key === 'Escape') { closeLightbox(); return; }
    if (e.key === 'ArrowLeft') navLightbox(rtl ? 1 : -1);
    if (e.key === 'ArrowRight') navLightbox(rtl ? -1 : 1);
    if (e.key === 'Tab') {   /* keep Tab inside the dialog */
      const f = [...lb.querySelectorAll('button')];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
}

/* ===== Basket =====
   A request basket, not a shop: nothing is paid on the site. What is in it
   is sent with the enquiry form (FormSubmit) or the WhatsApp message, and
   the shop confirms size, colour and price before anything is sold.

   It is kept in the visitor's own browser (localStorage) so it survives a
   reload or a switch of language, until it is sent or emptied. Nothing else
   is stored. The privacy page (pp_site_p) describes this - keep the two in
   step. Each line: { id, qty, size, color }. */
const CART_KEY = 'benzcomilano-cart';
const MAX_QTY = 9;
let cart = loadCart();

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(l => l && byId(l.id))
      .map(l => ({
        id: l.id,
        qty: Math.min(MAX_QTY, Math.max(1, parseInt(l.qty, 10) || 1)),
        size: String(l.size || '').slice(0, 40),
        color: String(l.color || '').slice(0, 40)
      }));
  } catch (e) { return []; }   /* storage blocked or damaged: start empty */
}
function saveCart() {
  try {
    if (cart.length) localStorage.setItem(CART_KEY, JSON.stringify(cart));
    else localStorage.removeItem(CART_KEY);
  } catch (e) { /* private mode: the basket still works for this visit */ }
}

const cartDialog = document.getElementById('cart');
const cartBtn = document.getElementById('cartBtn');
const cartCount = document.getElementById('cartCount');
const cartList = document.getElementById('cartList');
const cartEmpty = document.getElementById('cartEmpty');
const cartFoot = document.getElementById('cartFoot');
const cartTotal = document.getElementById('cartTotal');
const cartLive = document.getElementById('cartLive');
const formCart = document.getElementById('formCart');
const formCartList = document.getElementById('formCartList');

function cartPieces() { return cart.reduce((n, l) => n + l.qty, 0); }

/* The sum, and whether any line is a "from" price. */
function cartSum() {
  let sum = 0, from = false, priced = false;
  cart.forEach(l => {
    const item = byId(l.id);
    if (item.price == null) { from = true; return; }
    priced = true;
    sum += item.price * l.qty;
    if (item.from) from = true;
  });
  return priced ? { sum, from } : null;
}

function addToCart(id) {
  const line = cart.find(l => l.id === id);
  if (line) line.qty = Math.min(MAX_QTY, line.qty + 1);
  else cart.push({ id, qty: 1, size: '', color: '' });
  saveCart();
  renderCart();
  if (cartLive) cartLive.textContent = fill(t('cart_added_live'), { item: t(id) });
  if (cartBtn) {   /* a short pulse on the basket button */
    cartBtn.classList.remove('bump');
    void cartBtn.offsetWidth;
    cartBtn.classList.add('bump');
  }
}

function syncAddButtons() {
  if (!grid) return;
  grid.querySelectorAll('.g-item').forEach((fig, i) => {
    const item = visibleItems[i];
    const inCart = cart.some(l => l.id === item.id);
    const btn = fig.querySelector('.g-add');
    btn.classList.toggle('in-cart', inCart);
    btn.setAttribute('aria-label', `${t(inCart ? 'cart_add_more' : 'cart_add')}: ${item.title}`);
    btn.title = t(inCart ? 'cart_add_more' : 'cart_add');
  });
}

/* The basket button in the header: its count, and what a screen reader
   says ("Basket, 3 items"; one item has its own wording). */
function renderCartButton() {
  if (!cartBtn) return;
  const pieces = cartPieces();
  cartCount.textContent = pieces;
  cartBtn.classList.toggle('has-items', pieces > 0);
  cartBtn.setAttribute('aria-label',
    pieces === 0 ? t('cart_open') : pieces === 1 ? t('cart_btn_1') : fill(t('cart_btn_n'), { n: pieces }));
}

function renderCart() {
  renderCartButton();
  if (cartList) {
    cartEmpty.hidden = cart.length > 0;
    cartFoot.hidden = cart.length === 0;
    cartList.innerHTML = '';
    cart.forEach((line, i) => {
      const item = byId(line.id);
      const li = document.createElement('li');
      li.className = 'cart-line';
      const n = `c${i}`;
      li.innerHTML = `
        <img src="${ROOT}assets/gallery/${item.id}-400.webp" width="400" height="500" alt="" loading="lazy" />
        <div class="cart-line-body">
          <p class="cart-line-title">${esc(t(item.id))}</p>
          <p class="cart-line-price">${esc(priceText(item.price, item.from))}</p>
          <div class="cart-fields">
            <label for="${n}-size">${esc(t('cart_size'))}</label>
            <input id="${n}-size" type="text" maxlength="40" autocomplete="off" value="${esc(line.size)}" placeholder="${esc(t('cart_size_ph'))}" />
            <label for="${n}-color">${esc(t('cart_color'))}</label>
            <input id="${n}-color" type="text" maxlength="40" autocomplete="off" value="${esc(line.color)}" placeholder="${esc(t('cart_color_ph'))}" />
            <label for="${n}-qty">${esc(t('cart_qty'))}</label>
            <select id="${n}-qty">${Array.from({ length: MAX_QTY }, (_, k) =>
              `<option value="${k + 1}"${k + 1 === line.qty ? ' selected' : ''}>${k + 1}</option>`).join('')}</select>
          </div>
        </div>
        <button type="button" class="cart-remove" aria-label="${esc(t('cart_remove'))}: ${esc(t(item.id))}" title="${esc(t('cart_remove'))}">
          <svg class="icon" aria-hidden="true"><use href="#i-trash"/></svg>
        </button>`;
      li.querySelector(`#${n}-size`).addEventListener('input', e => { line.size = e.target.value; saveCart(); renderFormCart(); });
      li.querySelector(`#${n}-color`).addEventListener('input', e => { line.color = e.target.value; saveCart(); renderFormCart(); });
      li.querySelector(`#${n}-qty`).addEventListener('change', e => {
        line.qty = +e.target.value; saveCart(); renderTotals(); renderFormCart();
        renderCartButton();
      });
      li.querySelector('.cart-remove').addEventListener('click', () => {
        cart = cart.filter(l => l !== line);
        saveCart(); renderCart();
        /* focus stays in the dialog: the next line's remove button, or close */
        const next = cartList.querySelectorAll('.cart-remove')[Math.min(i, cart.length - 1)];
        (next || document.getElementById('cartClose')).focus();
      });
      cartList.appendChild(li);
    });
    renderTotals();
  }
  renderFormCart();
  syncAddButtons();
}

function renderTotals() {
  if (!cartTotal) return;
  const s = cartSum();
  cartTotal.textContent = s ? priceText(s.sum, s.from) : '–';
}

/* The summary at the top of the form. */
function renderFormCart() {
  if (!formCart) return;
  formCart.hidden = cart.length === 0;
  formCartList.innerHTML = cart.map(l => `<li>${esc(lineText(l, currentLang))}</li>`).join('');
}

/* One basket line as text, for the form summary and the WhatsApp message. */
function lineText(l, lang) {
  const item = byId(l.id);
  const bits = [`${l.qty} × ${tIn(lang, item.id)}`];
  if (l.size.trim()) bits.push(`${tIn(lang, 'cart_size')}: ${l.size.trim()}`);
  if (l.color.trim()) bits.push(`${tIn(lang, 'cart_color')}: ${l.color.trim()}`);
  const p = priceText(item.price, item.from, lang);
  if (p) bits.push(p);
  return bits.join(', ');
}

function openCart() {
  if (!cartDialog) return;
  renderCart();
  cartDialog.showModal();   /* the page behind stops scrolling: styles.css, html:has(.cart[open]) */
}
function closeCart() {
  if (cartDialog && cartDialog.open) cartDialog.close();
}
if (cartDialog) {
  cartBtn.hidden = false;
  cartBtn.addEventListener('click', openCart);
  document.getElementById('cartClose').addEventListener('click', closeCart);
  /* a click on the dimmed area outside the panel closes it */
  cartDialog.addEventListener('click', e => { if (e.target === cartDialog) closeCart(); });
  document.getElementById('cartClear').addEventListener('click', () => {
    cart = []; saveCart(); renderCart();
    document.getElementById('cartClose').focus();
  });
  /* "Send request": close the basket, go to the form, start at the name. */
  document.getElementById('cartSend').addEventListener('click', e => {
    e.preventDefault();
    closeCart();
    document.getElementById('contact').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    setTimeout(() => document.getElementById('name').focus({ preventScroll: true }), 400);
  });
  const edit = document.getElementById('formCartEdit');
  if (edit) edit.addEventListener('click', openCart);
  /* Another tab changed the basket: follow it. */
  window.addEventListener('storage', e => { if (e.key === CART_KEY) { cart = loadCart(); renderCart(); } });
}

/* ===== Hero film =====
   The picture in the hero is the film's first frame and shows straight away.
   The film is only fetched once the page has loaded, the size that fits
   (an upright strip for phones), and it plays muted and on repeat while it
   is on screen. Visitors who asked their device for less motion, or to save
   data, get the picture only, with a play button. Arabic shows it mirrored
   (styles.css) to match the reading direction. */
const heroVideo = document.getElementById('heroVideo');
const heroPlay = document.getElementById('heroPlay');
if (heroVideo && heroPlay) {
  const stillOnly = matchMedia('(prefers-reduced-motion: reduce)').matches ||
    (navigator.connection && navigator.connection.saveData);
  const media = heroVideo.closest('.hero-media');
  let wanted = !stillOnly;   /* does the visitor want it playing? */
  let visible = true;

  const setButton = () => {
    const playing = wanted;
    heroPlay.setAttribute('aria-pressed', String(!playing));
    heroPlay.classList.toggle('is-paused', !playing);
    const label = heroPlay.querySelector('.sr-only');
    label.dataset.i18n = playing ? 'a11y_pause' : 'a11y_play';   /* so applyLang keeps the right one */
    label.textContent = t(label.dataset.i18n);
  };
  const load = () => {
    if (heroVideo.src) return;
    const phone = matchMedia('(max-width: 767px)').matches;
    heroVideo.poster = ROOT + (phone ? 'assets/hero/hero-phone.webp' : 'assets/hero/hero.webp');
    heroVideo.src = ROOT + (phone ? heroVideo.dataset.srcPhone : heroVideo.dataset.srcWide);
  };
  const sync = () => {
    if (wanted && visible) {
      load();
      const p = heroVideo.play();
      /* Only a refusal from the browser (autoplay not allowed) turns the
         film off; an interrupted start (AbortError) is simply tried again
         by the next sync. */
      if (p && p.catch) p.catch(err => {
        heroVideo.dataset.playError = err.name;
        if (err.name === 'NotAllowedError') { wanted = false; setButton(); }
      });
    } else if (!heroVideo.paused) {
      heroVideo.pause();
    }
  };
  heroVideo.addEventListener('playing', () => media.classList.add('is-playing'));

  heroPlay.hidden = false;
  setButton();
  heroPlay.addEventListener('click', () => { wanted = !wanted; setButton(); sync(); });
  new IntersectionObserver(es => { visible = es[0].isIntersecting; sync(); }, { threshold: 0.2 }).observe(media);
  if (document.readyState === 'complete') sync();
  else window.addEventListener('load', sync, { once: true });
}

/* ===== Language =====
   tools/build.py writes each language version with its text already in
   place, and the switcher is plain links - so nothing here changes language.
   Filling the text in again is a safety net: if i18n.js has been edited but
   the pages not yet rebuilt, visitors still see the new wording. */
function applyLang(lang) {
  const dict = I18N[lang];
  if (!dict) return;
  currentLang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const v = dict[el.dataset.i18n];
    if (v != null) el.innerHTML = v;
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    const v = dict[el.dataset.i18nPh];
    if (v != null) el.placeholder = v;
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const v = dict[el.dataset.i18nAria];
    if (v != null) el.setAttribute('aria-label', v);
  });
  document.querySelectorAll('[data-i18n-alt]').forEach(el => {
    const v = dict[el.dataset.i18nAlt];
    if (v != null) el.alt = v;
  });
  renderGallery(currentFilter);
  renderCart();
}

/* ===== Navbar scroll + mobile menu ===== */
const navbar = document.getElementById('navbar');
if (navbar && !navbar.classList.contains('navbar--static')) {
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
/* Phones and tablets: the menu slides in over a dimmed page. While it is
   open, Tab goes round its links and the menu button only (the links come
   first in the page, so without this Tab would leave for the page behind),
   Escape or a tap on the dimmed page closes it, and the page does not
   scroll (styles.css). */
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
const menuOpen = () => navLinks.classList.contains('open');
function setMenu(open) {
  navLinks.classList.toggle('open', open);
  if (navbar) navbar.classList.toggle('menu-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
}
navToggle.addEventListener('click', () => setMenu(!menuOpen()));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
if (navbar) navbar.addEventListener('click', e => { if (e.target === navbar && menuOpen()) setMenu(false); });
document.addEventListener('keydown', e => {
  if (!menuOpen()) return;
  if (e.key === 'Escape') { setMenu(false); navToggle.focus(); return; }
  if (e.key === 'Tab') {
    const ring = [...navLinks.querySelectorAll('a'), navToggle];
    const i = ring.indexOf(document.activeElement);
    const next = i === -1 ? 0 : (i + (e.shiftKey ? -1 : 1) + ring.length) % ring.length;
    e.preventDefault();
    ring[next].focus();
  }
});
/* Widened to the desktop layout with the menu open: the links are in the
   bar again, so the menu state is dropped. */
matchMedia('(min-width: 1024px)').addEventListener('change', e => { if (e.matches && menuOpen()) setMenu(false); });

/* ===== Reveal on scroll ===== */
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

/* ===== Enquiry form =====
   Two ways to send:
   - "Skicka förfrågan" emails the enquiry, basket included, to the shop
     through FormSubmit. The main button, and what Enter submits.
   - "eller skicka via WhatsApp" opens WhatsApp with the enquiry written out.
     A submit button too, so the form's checks run first.

   The visitor is only told their request was received when FormSubmit has
   confirmed it. Anything else offers WhatsApp instead, details filled in.

   FormSubmit sends a one-time "Activate Form" email to BOOKING_EMAIL on the
   first real submission; until someone clicks it, submissions are held. It
   only works from the site online, not from a file on a computer.

   When testing, never submit against the real endpoint - it emails the
   owner. Stub window.fetch and window.open instead. */

/* +46 76 200 05 64 in the format wa.me expects: no "+", no leading 00.
   Given by the owner on 2026-12-13 and again 2026-12-15 (written 0056...,
   the Swedish +46 is meant: 0056 is Chile). */
const WHATSAPP_NUMBER = '46762000564';

/* Where enquiries go. Given by the owner on 2026-12-13. If the activation
   email never arrives, this address is the first thing to check. It is also
   the form's action in index.html (the way the form sends when JavaScript
   is off): change both together. */
const BOOKING_EMAIL = 'tok129051@gmail.com';

const EMAIL_TIMEOUT_MS = 15000;

const TYPE_KEYS = { shop: 'form_type_shop', delivery: 'form_type_delivery', question: 'form_type_question' };
const LANG_NAMES = { sv: 'Svenska', en: 'Engelska', ar: 'Arabiska' };

const bookingForm = document.getElementById('bookingForm');
if (bookingForm) {
  const status = document.getElementById('formStatus');
  const failWa = document.getElementById('failWa');
  const fallback = document.getElementById('formFallback');
  const submitButtons = [...bookingForm.querySelectorAll('button[type="submit"]')];

  function setStatus(state) {
    if (state) status.dataset.state = state;
    else delete status.dataset.state;
    status.querySelectorAll('[data-state-part]').forEach(el => {
      el.hidden = el.dataset.statePart !== state;
    });
  }
  function setBusy(busy) {
    submitButtons.forEach(b => { b.disabled = busy; });
    bookingForm.setAttribute('aria-busy', String(busy));
  }
  function readFields() {
    const get = id => (document.getElementById(id).value || '').trim();
    const typeSel = document.getElementById('type');
    return {
      name: get('name'), phone: get('phone'), email: get('email'),
      date: get('date'), message: get('message'), type: typeSel.value,
      typeLabel: typeSel.selectedIndex > 0 ? typeSel.options[typeSel.selectedIndex].textContent.trim() : ''
    };
  }

  /* Written in the visitor's language - it is their message. */
  function whatsappUrl(f) {
    const lines = [t('wa_title'), ''];
    lines.push(`${t('wa_name')}: ${f.name}`);
    lines.push(`${t('wa_phone')}: ${f.phone}`);
    if (f.email) lines.push(`${t('wa_email')}: ${f.email}`);
    if (f.typeLabel) lines.push(`${t('wa_type')}: ${f.typeLabel}`);
    if (f.date) lines.push(`${t('wa_date')}: ${f.date}`);
    if (cart.length) {
      lines.push('', `${t('wa_items')}:`);
      cart.forEach(l => lines.push(`- ${lineText(l, currentLang)}`));
      const s = cartSum();
      if (s) lines.push(`${t('cart_total')}: ${priceText(s.sum, s.from)}`);
    }
    if (f.message) lines.push('', `${t('wa_details')}: ${f.message}`);
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  /* A notification to the shop, so always in Swedish, with a note of the
     visitor's language - the language to reply in. */
  function emailPayload(f) {
    const sv = I18N.sv;
    const payload = {
      _subject: `Ny förfrågan – ${f.name}`,
      _template: 'table',
      'Namn': f.name,
      'Telefon': f.phone,
      'Gäller': sv[TYPE_KEYS[f.type]] || f.type,
      'Önskat datum': f.date || '–',
      'Varukorg': cart.length ? cart.map(l => lineText(l, 'sv')).join(' | ') : '–',
      'Meddelande': f.message || '–',
      'Språk på webbplatsen': LANG_NAMES[currentLang] || currentLang
    };
    const s = cartSum();
    if (s) payload['Summa'] = priceText(s.sum, s.from, 'sv');
    if (f.email) {
      payload.email = f.email;      /* FormSubmit's reply-to convention */
      payload._replyto = f.email;
    }
    return payload;
  }

  /* true only when FormSubmit confirms the message was accepted. */
  async function sendEmail(f) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), EMAIL_TIMEOUT_MS);
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${BOOKING_EMAIL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(emailPayload(f)),
        signal: ctrl.signal
      });
      if (!res.ok) return false;
      const data = await res.json().catch(() => ({}));
      return data.success === true || data.success === 'true';
    } catch (err) {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  bookingForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (document.getElementById('hp_check').value) { setStatus('ok'); return; }   /* spam trap */

    const f = readFields();
    const waUrl = whatsappUrl(f);
    failWa.href = waUrl;
    fallback.href = waUrl;
    const via = (e.submitter && e.submitter.value) || 'email';

    if (via === 'whatsapp') {
      setStatus('wa');
      window.open(waUrl, '_blank', 'noopener');   /* straight from the click, so pop-up blockers allow it */
      return;
    }

    setBusy(true);
    setStatus('sending');
    const ok = await sendEmail(f);
    setBusy(false);
    if (ok) {
      setStatus('ok');
      bookingForm.reset();
      cart = []; saveCart(); renderCart();   /* sent: the basket has done its job */
    } else {
      setStatus('fail');   /* details and basket kept, WhatsApp offered */
    }
  });

  failWa.addEventListener('click', () => setStatus('wa'));

  const dateField = document.getElementById('date');
  if (dateField) {   /* today, in the visitor's time zone (toISOString alone is UTC) */
    const now = new Date();
    dateField.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
}

/* ===== Year ===== */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ===== Init ===== */
applyLang(currentLang);

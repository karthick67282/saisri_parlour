# Sai Sri Beauty Parlour — website

Website for Sai Sri Beauty Parlour, a beauty parlour for women at
First Floor, 36/1, PMS Kollai St (above HDFC Bank ATM), Krishnapuram, Ambur 635802.

Static HTML, CSS and vanilla JavaScript: no framework and no runtime dependencies.
It can be hosted on GitHub Pages, Netlify or any static host as-is.

## Pages

| File            | Purpose                                                        |
| --------------- | -------------------------------------------------------------- |
| `index.html`    | Home: hero, services overview, parlour details, bridal process |
| `services.html` | Full service menu by category, each with a WhatsApp booking link |
| `gallery.html`  | About the parlour, values and a filterable gallery with lightbox |
| `contact.html`  | Address, live open/closed status, map and WhatsApp booking form |
| `404.html`      | Not-found page (GitHub Pages and Netlify serve it automatically) |

## Structure

```
css/style.css            Design tokens, components and page styles (one file, sectioned)
js/main.js               Navigation, scroll reveal, gallery, opening hours, booking form
assets/images/logo.svg   Logo mark and favicon
assets/images/mandala.svg Decorative pattern used in the booking banner
assets/images/photos/    Web-sized photos used by the pages
img/                     Original photos from the parlour, waiting to be selected
scripts/build-pages.mjs  Generates the HTML pages from shared templates
```

## Editing content

The header, footer, contact details, service menu and gallery are defined once in
`scripts/build-pages.mjs`. After changing it, regenerate the pages and commit the
`.html` files:

```bash
node scripts/build-pages.mjs
```

Phone number, WhatsApp number, email and address are constants at the top of
that file. Styling changes go in `css/style.css`; colours and fonts are CSS custom
properties in the `:root` block.

## Images

Most photos are the parlour's own work. Facial, threading and manicure still use
licensed stock photos (see `CREDITS.md`). To add or replace a photo:

1. Upload originals to the `img/` folder.
2. Export a web-sized copy (about 900 to 1200 px on the long side, JPEG quality ~75)
   into `assets/images/photos/`.
3. Reference it in `scripts/build-pages.mjs` (and add its size and focal point to `PHOTOS`),
   then rebuild.

## Local preview

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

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
| `about.html`    | About the parlour and how we work |
| `gallery.html`  | Filterable photo gallery with lightbox |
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

The parlour's own photos never show client faces; faces come from licensed stock
photos (see `CREDITS.md`). Every photo is pre-cropped to the exact shape of the
slot it fills, and the file name ends with that slot:

| Suffix      | Size      | Used for                            |
| ----------- | --------- | ----------------------------------- |
| `-slide`    | 1400×1050 | Home page slideshow                 |
| `-square`   | 700×700   | Home service cards, gallery preview |
| `-wide`     | 900×675   | Services page                       |
| `-tall`     | 660×880   | Gallery page, large preview tile    |
| `-portrait` | 800×1000  | Feature images beside text          |

To add or replace a photo:

1. Upload the original to the `img/` folder.
2. Crop it to the slot size (JPEG quality ~80) and save it in
   `assets/images/photos/` as `<name>-<slot>.jpg`.
3. Reference it in `scripts/build-pages.mjs`, then rebuild.

## Local preview

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Google rating

The home page shows the Google rating from `GOOGLE_RATING` at the top of
`scripts/build-pages.mjs`. It is only displayed when it is above 4.5
(`RATING_MIN`); otherwise the stat is left out. Update the number when the
Google listing changes, then rebuild.

## Seasonal offers

`OFFERS` near the top of `scripts/build-pages.mjs` lists the offers in order, each
with a `from` and `until` date (inclusive, India time). The browser shows only the
offer running today, in the ticker and as a band on the home and services pages;
when none is running, nothing is shown. Edit the dates or wording there and rebuild.

## Deploying (Netlify)

`netlify.toml` configures the deploy: Netlify runs the page build, then
`scripts/package-site.mjs` copies only the public site (HTML, `css/`, `js/`,
`assets/`, `robots.txt`) into `dist/`, which is what gets published. The `img/`
folder of original client photos is never deployed. Connect the GitHub repo in
Netlify (branch `main`); every push to `main` redeploys automatically.

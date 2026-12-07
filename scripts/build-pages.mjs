// Renders the static HTML pages (index, services, gallery, contact, 404) from
// shared templates so the header, footer and contact details stay identical.
//
// Usage: node scripts/build-pages.mjs
// Requires Node 18+. No dependencies. Commit the regenerated .html files.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const PHONE_DISPLAY = '+91 93454 73712';
const PHONE_TEL = '+919345473712';
const WA_NUMBER = '919345473712';
const EMAIL = 'saisriparlour@gmail.com';
const MAPS_URL = 'https://maps.google.com/?q=Sai+Sri+Beauty+Parlour+36/1+PMS+Kollai+St+Ambur+635802';
const ADDRESS_LINE = 'First Floor, 36/1, PMS Kollai St (above HDFC Bank ATM), Krishnapuram, Ambur';

const wa = (text = 'Hello Sai Sri Beauty Parlour, I would like to book an appointment.') =>
  `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
const ext = 'target="_blank" rel="noopener noreferrer"';
const icon = (name, cls = 'icon') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
// [width, height, object-position]. The focal point keeps faces in frame when
// a photo is cropped to the card's aspect ratio.
const PHOTOS = {
  // The parlour's own work. Client faces are never shown: only back views,
  // hair, sarees and the studio.
  'bridal-jada-flowers.jpg': [520, 1195, 'center 25%'],
  'bridal-jada-jasmine.jpg': [457, 1400, 'center 30%'],
  'hair-soft-curls.jpg': [634, 1400, 'center 40%'],
  'hair-waves-styling.jpg': [792, 1120, 'center 30%'],
  'hair-straightening.jpg': [1050, 1400, 'center 40%'],
  'saree-box-folding.jpg': [960, 1280, 'center 60%'],
  'saree-pre-pleat-silk.jpg': [1129, 1280, 'center'],
  'saree-pre-pleat-soft-silk.jpg': [864, 1152, 'center'],
  'studio-stations.jpg': [1400, 1120, 'center'],
  'studio-buddha-wall.jpg': [840, 1086, 'center 40%'],
  'studio-shrine.jpg': [1400, 1051, 'center'],
  // Licensed stock models (see CREDITS.md), used wherever a face is shown
  'bride-red-saree.jpg': [1000, 1500, 'center 30%'],
  'bride-portrait.jpg': [1000, 1500, 'center 25%'],
  'bride-classic.jpg': [1000, 1499, 'center 30%'],
  'bridal-eye-makeup.jpg': [1000, 1499, 'center 35%'],
  'makeup-artist.jpg': [1000, 1500, 'center 25%'],
  'facial-treatment.jpg': [900, 1125, 'center'],
  'eyebrow-threading.jpg': [900, 1125, 'center'],
  'manicure.jpg': [1200, 900, 'center'],
};
const img = (file, alt, extra = '') => {
  const [w, h, pos] = PHOTOS[file];
  const style = pos === 'center' ? '' : ` style="object-position: ${pos}"`;
  return `<img src="assets/images/photos/${file}" alt="${alt}" width="${w}" height="${h}"${style} ${extra || 'loading="lazy" decoding="async"'}>`;
};
const reveal = (delay) => (delay ? ` data-reveal style="--reveal-delay: ${delay}s"` : ' data-reveal');

const NAV = [
  ['index.html', 'Home'],
  ['services.html', 'Services'],
  ['gallery.html', 'About &amp; Gallery'],
  ['contact.html', 'Contact'],
];

const SERVICE_LINKS = [
  ['services.html#makeup', 'Makeup'],
  ['services.html#facials', 'Facials &amp; Skin Care'],
  ['services.html#grooming', 'Grooming'],
  ['services.html#hair', 'Hair'],
  ['services.html#saree', 'Saree Draping'],
];

/* ---------------------------------------------------------------- shell */

const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
    <symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></symbol>
    <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>
    <symbol id="i-phone" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></symbol>
    <symbol id="i-whatsapp" viewBox="0 0 24 24"><path d="M3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 8.6c.2-.5.6-.6.9-.6h.5l1 2.2-.7.9c.5 1 1.3 1.8 2.3 2.3l.9-.7 2.2 1v.5c0 .3-.1.7-.6.9-.6.3-1.5.4-2.7-.2a8 8 0 0 1-3.6-3.6c-.6-1.2-.5-2.1-.2-2.7z"/></symbol>
    <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/></symbol>
    <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></symbol>
    <symbol id="i-prev" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></symbol>
    <symbol id="i-next" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></symbol>
  </svg>`;

const JSON_LD = `<script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BeautySalon",
    "name": "Sai Sri Beauty Parlour",
    "description": "Women's beauty parlour in Krishnapuram, Ambur offering bridal and party makeup, facials, grooming, hair care and saree draping.",
    "telephone": "${PHONE_TEL}",
    "email": "${EMAIL}",
    "alternateName": "சாய் ஸ்ரீ பியூட்டி பார்லர்",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "First Floor, 36/1, PMS Kollai St, Above HDFC Bank ATM, Krishnapuram",
      "addressLocality": "Ambur",
      "addressRegion": "Tamil Nadu",
      "postalCode": "635802",
      "addressCountry": "IN"
    },
    "openingHoursSpecification": [{
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      "opens": "09:30",
      "closes": "20:30"
    }]
  }
  </script>`;

function head({ title, description, jsonLd = false }) {
  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#faf7f2">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Sai Sri Beauty Parlour">
  <meta property="og:locale" content="en_IN">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <link rel="icon" href="assets/images/logo.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Poppins:wght@300;400;500;600&display=swap">
  <link rel="stylesheet" href="css/style.css">
  <script>document.documentElement.classList.add('js');</script>
  <script src="js/main.js" defer></script>${jsonLd ? `\n  ${JSON_LD}` : ''}
</head>`;
}

function header(active) {
  const links = NAV.map(([href, label]) =>
    `          <li><a class="site-nav__link" href="${href}"${href === active ? ' aria-current="page"' : ''}>${label}</a></li>`).join('\n');
  return `<body>
  ${SPRITE}

  <a class="skip-link" href="#main">Skip to content</a>

  <div class="utility-bar">
    <div class="container utility-bar__inner">
      <span class="utility-bar__address">${ADDRESS_LINE}</span>
      <div class="utility-bar__group">
        <span class="utility-bar__hours">Open daily, 9:30 AM – 8:30 PM</span>
        <a href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a>
      </div>
    </div>
  </div>

  <header class="site-header" data-header>
    <div class="container site-header__inner">
      <a class="brand" href="index.html" aria-label="Sai Sri Beauty Parlour, home">
        <img class="brand__mark" src="assets/images/logo.svg" alt="" width="42" height="42">
        <span class="brand__text">
          <span class="brand__name">Sai Sri</span>
          <span class="brand__sub">Beauty Parlour · Ambur</span>
        </span>
      </a>

      <nav class="site-nav" id="site-nav" aria-label="Primary">
        <ul class="site-nav__list" role="list">
${links}
        </ul>
        <div class="site-nav__actions">
          <a class="site-nav__phone" href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a>
          <a class="btn btn--primary btn--sm" href="${wa()}" ${ext}>Book appointment</a>
        </div>
      </nav>

      <button class="nav-toggle" type="button" aria-controls="site-nav" aria-expanded="false" aria-label="Open menu">
        <span></span><span></span>
      </button>
    </div>
  </header>
`;
}

const CTA = `
    <section class="cta-band" aria-labelledby="cta-title">
      <img class="cta-band__pattern" src="assets/images/mandala.svg" alt="" width="400" height="400" loading="lazy">
      <div class="container cta-band__inner">
        <div data-reveal>
          <h2 class="h2" id="cta-title">Book your next appointment</h2>
          <p>Send us your preferred date and service on WhatsApp and we will confirm your slot. Bridal dates fill early, so please enquire in advance.</p>
        </div>
        <div class="btn-group" data-reveal style="--reveal-delay: 0.1s">
          <a class="btn btn--light" href="${wa()}" ${ext}>${icon('whatsapp')}Book on WhatsApp</a>
          <a class="btn btn--outline-light" href="tel:${PHONE_TEL}">${icon('phone')}Call ${PHONE_DISPLAY}</a>
        </div>
      </div>
    </section>`;

function footer() {
  return `
  <footer class="site-footer">
    <div class="container">
      <div class="site-footer__grid">
        <div>
          <a class="brand" href="index.html" aria-label="Sai Sri Beauty Parlour, home">
            <img class="brand__mark" src="assets/images/logo.svg" alt="" width="42" height="42" loading="lazy">
            <span class="brand__text">
              <span class="brand__name">Sai Sri</span>
              <span class="brand__sub">Beauty Parlour · Ambur</span>
            </span>
          </a>
          <p class="site-footer__about"><span lang="ta">சாய் ஸ்ரீ பியூட்டி பார்லர்</span><br>A beauty parlour for women in Krishnapuram, Ambur: makeup, facials, grooming, hair care and saree draping.</p>
        </div>
        <div>
          <h2 class="site-footer__heading">Explore</h2>
          <ul class="site-footer__list" role="list">
${NAV.map(([h, l]) => `            <li><a href="${h}">${l}</a></li>`).join('\n')}
          </ul>
        </div>
        <div>
          <h2 class="site-footer__heading">Services</h2>
          <ul class="site-footer__list" role="list">
${SERVICE_LINKS.map(([h, l]) => `            <li><a href="${h}">${l}</a></li>`).join('\n')}
          </ul>
        </div>
        <div>
          <h2 class="site-footer__heading">Visit</h2>
          <ul class="site-footer__list" role="list">
            <li>36/1, PMS Kollai St, Krishnapuram,<br>Ambur, Tamil Nadu 635802</li>
            <li>Monday – Sunday, 9:30 AM – 8:30 PM</li>
            <li><a href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a></li>
            <li><a href="mailto:${EMAIL}">${EMAIL}</a></li>
            <li><a href="${wa()}" ${ext}>WhatsApp booking</a></li>
          </ul>
        </div>
      </div>
      <div class="site-footer__bottom">
        <span>&copy; <span data-year>2026</span> Sai Sri Beauty Parlour, Ambur. All rights reserved.</span>
        <span>Beauty parlour for women</span>
      </div>
    </div>
  </footer>

  <a class="wa-fab" href="${wa()}" ${ext} aria-label="Chat with us on WhatsApp">${icon('whatsapp', 'icon')}</a>
</body>
</html>
`;
}

const page = (meta, active, main, { cta = true } = {}) =>
  `${head(meta)}\n${header(active)}\n  <main id="main">\n${main}${cta ? CTA : ''}\n  </main>\n${footer()}`;

const pageHeader = (crumb, title, lead) => `
    <section class="page-header">
      <img class="page-header__pattern" src="assets/images/mandala.svg" alt="" width="400" height="400">
      <div class="container page-header__inner">
        <div>
          <nav aria-label="Breadcrumb">
            <ol class="breadcrumb" role="list">
              <li><a href="index.html">Home</a></li>
              <li aria-current="page">${crumb}</li>
            </ol>
          </nav>
          <h1 class="h1">${title}</h1>
          <span class="ornament" aria-hidden="true"></span>
        </div>
        <p class="lead">${lead}</p>
      </div>
    </section>
`;

/* ---------------------------------------------------------------- content */

const SERVICES = [
  {
    id: 'makeup', nav: 'Makeup', title: 'Makeup', image: 'makeup-artist.jpg',
    alt: 'Makeup artist applying blush',
    intro: 'Camera-ready makeup for weddings, receptions and celebrations, using long-wear HD products suited to South Indian skin tones.',
    cta: 'Enquire about makeup',
    items: [
      ['Bridal Makeup', 'Muhurtham', 'Long-lasting HD bridal makeup for the wedding morning, paired with hair styling and saree draping.'],
      ['Reception &amp; Engagement', 'Evening', 'Soft glam or bold evening makeup with a luminous finish, lashes and modern hair styling.'],
      ['Party Makeup', 'Occasions', 'Fresh, natural makeup for functions, festivals and family celebrations.'],
      ['Bridesmaid &amp; Family Makeup', 'Groups', 'Coordinated looks for bridesmaids, sisters and mothers on the wedding day.'],
    ],
  },
  {
    id: 'facials', nav: 'Facials &amp; Skin', title: 'Facials &amp; Skin Care', image: 'facial-treatment.jpg',
    alt: 'Woman receiving a facial treatment',
    intro: 'Relaxing facials and clean-ups chosen for your skin type, carried out with quality products in a clean, private room.',
    cta: 'Enquire about facials',
    items: [
      ['Fruit &amp; Pearl Facial', 'Refreshing', 'Gentle facials that cleanse, hydrate and soften, suitable for most skin types.'],
      ['Gold Facial', 'Occasion glow', 'A richer facial for radiance before a function or festival.'],
      ['Brightening Facial', 'Even tone', 'Focused on dullness and uneven tone for a fresher, brighter complexion.'],
      ['Clean-up', 'Quick', 'A deep cleanse and exfoliation to refresh tired skin in less time.'],
    ],
  },
  {
    id: 'grooming', nav: 'Grooming', title: 'Grooming', image: 'manicure.jpg',
    alt: 'Manicure in progress at a nail station',
    intro: 'Everyday grooming done gently and neatly, with clean, sanitised tools for every client.',
    cta: 'Enquire about grooming',
    items: [
      ['Eyebrow Threading', 'Shaping', 'Precise eyebrow shaping to suit your face.'],
      ['Upper Lip &amp; Face Threading', 'Gentle', 'Quick, gentle threading for the upper lip, chin and forehead.'],
      ['Waxing', 'Smooth', 'Smooth waxing for arms, legs and underarms.'],
      ['Manicure &amp; Pedicure', 'Relaxing', 'Soothing hand and foot care with exfoliation, massage and neat nail grooming.'],
    ],
  },
  {
    id: 'hair', nav: 'Hair', title: 'Hair', image: 'hair-soft-curls.jpg',
    alt: 'Long hair styled in soft curls at the parlour',
    intro: 'Cuts, styling and care for every hair length and texture, from a simple trim to a full bridal jada.',
    cta: 'Enquire about hair',
    items: [
      ['Haircuts', 'All lengths', 'Layer cut, U-cut, V-cut, feather cut and trims, tailored to your face shape and hair texture.'],
      ['Bridal &amp; Event Hairstyles', 'Jada · Buns', 'Traditional jada with fresh jasmine, elegant buns, soft curls and blow-dry styling.'],
      ['Straightening &amp; Curls', 'Styling', 'Sleek straightening, soft curls and waves for parties, photoshoots and everyday style.'],
      ['Hair Spa', 'Nourishing', 'A deep-conditioning treatment to restore shine, softness and scalp health.'],
    ],
  },
  {
    id: 'saree', nav: 'Saree Draping', title: 'Saree Draping', image: 'saree-pre-pleat-silk.jpg',
    alt: 'Pre-pleated purple Kanjeevaram silk saree with a pink and gold border',
    intro: 'Neat, secure draping for silk and designer sarees, so you can move comfortably all day.',
    cta: 'Enquire about draping',
    items: [
      ['Bridal Silk Saree Draping', 'Kanjeevaram', 'Pin-secure pleating and pallu setting for heavy silk sarees.'],
      ['Pre-pleating &amp; Box Folding', 'Ready to wear', 'Ironed, pre-pleated and box-folded sarees you can put on in minutes.'],
    ],
  },
];

const HOME_CARDS = [
  ['makeup', 'Makeup', 'bridal-eye-makeup.jpg', 'Makeup artist applying eye makeup to a bride', 'Bridal, reception, engagement and party makeup with long-wear HD products, matched to your skin tone and outfit.'],
  ['facials', 'Facials &amp; Skin Care', 'facial-treatment.jpg', 'Woman receiving a facial treatment', 'Fruit, pearl, gold and brightening facials and quick clean-ups, chosen for your skin type.'],
  ['grooming', 'Grooming', 'eyebrow-threading.jpg', 'Eyebrow threading', 'Eyebrow and face threading, waxing, manicure and pedicure. Gentle, neat and hygienic.'],
  ['hair', 'Hair &amp; Saree Draping', 'bridal-jada-flowers.jpg', 'Bridal jada decorated with jasmine and roses', 'Haircuts, hair spa, bridal jada with fresh jasmine and neat silk saree draping.'],
];

const HERO_SLIDES = [
  ['studio-stations.jpg', 'Styling stations with lit mirrors at Sai Sri Beauty Parlour', 'Our studio · Krishnapuram, Ambur'],
  ['bride-red-saree.jpg', 'South Indian bride in a red silk saree with gold temple jewellery', 'Bridal makeup &amp; styling'],
  ['studio-buddha-wall.jpg', 'Green wall with a Buddha carving above the hair-wash station', 'Hair-wash &amp; spa corner'],
  ['bridal-jada-flowers.jpg', 'Bridal jada with jasmine and roses, styled at the parlour', 'Bridal jada with fresh flowers'],
  ['saree-pre-pleat-silk.jpg', 'Pre-pleated Kanjeevaram silk saree', 'Saree pre-pleating &amp; box folding'],
  ['studio-shrine.jpg', 'Shrine with lamps and flowers at the parlour', 'A calm, welcoming space'],
];

const GALLERY = [
  ['hair', 'Bridal hair', 'bridal-jada-flowers.jpg', 'Bridal jada with roses', 'Bridal jada with jasmine, roses and gold hair jewellery.'],
  ['hair', 'Bridal hair', 'bridal-jada-jasmine.jpg', 'Bridal jada with jasmine', 'Long bridal braid wrapped with fresh flowers.'],
  ['hair', 'Hair', 'hair-soft-curls.jpg', 'Soft curls', 'Loose curls for a party or reception.'],
  ['hair', 'Hair', 'hair-waves-styling.jpg', 'Soft waves', 'Long hair styled into soft, glossy waves.'],
  ['hair', 'Hair', 'hair-straightening.jpg', 'Straightening', 'Sleek, glossy straightened hair.'],
  ['saree', 'Saree', 'saree-box-folding.jpg', 'Box-folded saree', 'Silk saree pre-pleated and box-folded, ready to wear.'],
  ['saree', 'Saree', 'saree-pre-pleat-silk.jpg', 'Pre-pleated Kanjeevaram', 'Neat, even pleats on a purple silk saree.'],
  ['saree', 'Saree', 'saree-pre-pleat-soft-silk.jpg', 'Pre-pleated soft silk', 'Lavender soft silk pleated and folded for travel.'],
  ['studio', 'Studio', 'studio-stations.jpg', 'Styling stations', 'Lit mirrors and styling chairs on the first floor at PMS Kollai St, Krishnapuram.'],
  ['studio', 'Studio', 'studio-buddha-wall.jpg', 'Hair-wash corner', 'Green wall and hair-wash station.'],
  ['studio', 'Studio', 'studio-shrine.jpg', 'Our shrine', 'Lamps and flowers at the heart of the studio.'],
];

/* ---------------------------------------------------------------- pages */

const home = page(
  {
    title: "Sai Sri Beauty Parlour | Women's Beauty Parlour in Ambur",
    description: "Sai Sri Beauty Parlour is a women's beauty parlour in Krishnapuram, Ambur offering bridal and party makeup, facials, threading, waxing, hair care and saree draping. Open daily 9:30 AM – 8:30 PM.",
    jsonLd: true,
  },
  'index.html',
  `
    <section class="hero">
      <div class="hero__panel">
        <img class="hero__pattern" src="assets/images/mandala.svg" alt="" width="400" height="400">
        <div class="hero__content">
          <span class="label">Beauty parlour for women · Ambur</span>
          <h1 class="display hero__title">Look and feel your best, for every occasion.</h1>
          <span class="ornament" aria-hidden="true"></span>
          <p class="hero__lead">Bridal and party makeup, facials, grooming, hair care and saree draping, in our studio in Krishnapuram, Ambur.</p>
          <div class="btn-group">
            <a class="btn btn--gold" href="${wa()}" ${ext}>${icon('whatsapp')}Book on WhatsApp</a>
            <a class="btn btn--outline-light" href="services.html">View services</a>
          </div>
          <ul class="hero__meta" role="list">
            <li><strong>5.0</strong> Google rating</li>
            <li><strong>7 days</strong> 9:30 AM – 8:30 PM</li>
            <li><strong>Bridal</strong> bookings open</li>
          </ul>
        </div>
      </div>

      <div class="slider" data-slider aria-roledescription="carousel" aria-label="Photos of the parlour">
${HERO_SLIDES.map(([file, alt, caption], i) => `        <figure class="slider__slide${i === 0 ? ' is-active' : ''}" aria-roledescription="slide" aria-label="${i + 1} of ${HERO_SLIDES.length}"${i === 0 ? '' : ' aria-hidden="true"'}>
          ${img(file, alt, i === 0 ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"')}
          <figcaption class="slider__caption">${caption}</figcaption>
        </figure>`).join('\n')}
        <div class="slider__controls">
          <button class="slider__arrow" type="button" data-slider-prev aria-label="Previous photo">${icon('prev')}</button>
          <div class="slider__dots">
${HERO_SLIDES.map((_, i) => `            <button class="slider__dot" type="button" data-slider-dot="${i}" aria-label="Show photo ${i + 1}"${i === 0 ? ' aria-current="true"' : ''}></button>`).join('\n')}
          </div>
          <button class="slider__arrow" type="button" data-slider-next aria-label="Next photo">${icon('next')}</button>
        </div>
      </div>
    </section>

    <section aria-label="Parlour details">
      <div class="container">
        <dl class="facts">
          <div class="facts__item">
            <dt class="facts__term">Location</dt>
            <dd class="facts__value">36/1, PMS Kollai St, Krishnapuram</dd>
          </div>
          <div class="facts__item">
            <dt class="facts__term">Open daily</dt>
            <dd class="facts__value">9:30 AM – 8:30 PM</dd>
          </div>
          <div class="facts__item">
            <dt class="facts__term">Call or WhatsApp</dt>
            <dd class="facts__value"><a href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a></dd>
          </div>
          <div class="facts__item">
            <dt class="facts__term">Google rating</dt>
            <dd class="facts__value">5.0 out of 5</dd>
          </div>
        </dl>
      </div>
    </section>

    <section class="section" aria-labelledby="services-title">
      <div class="container">
        <div class="section-head">
          <div class="section-head__title" data-reveal>
            <span class="label">What we do</span>
            <h2 class="h2" id="services-title">Beauty services for women</h2>
            <p class="lead">From everyday grooming to your wedding morning, all in one parlour.</p>
          </div>
          <a class="link-more" href="services.html" data-reveal>Full service menu ${icon('arrow')}</a>
        </div>

        <div class="grid grid--4">
${HOME_CARDS.map(([id, title, image, alt, text], i) => `          <article class="service-card"${reveal(i * 0.08)}>
            <a class="media media--portrait" href="services.html#${id}" tabindex="-1" aria-hidden="true">${img(image, '')}</a>
            <span class="service-card__index">0${i + 1}</span>
            <h3 class="service-card__title"><a href="services.html#${id}">${title}</a></h3>
            <p class="service-card__text">${text}</p>
            <a class="link-more" href="services.html#${id}" aria-label="More about ${title.replace('&amp;', 'and')}">Learn more ${icon('arrow')}</a>
          </article>`).join('\n')}
        </div>
      </div>
    </section>

    <section class="section section--sand" aria-labelledby="studio-title">
      <div class="container split">
        <div class="media-frame"${reveal()}>
          <div class="media media--portrait">${img('studio-buddha-wall.jpg', 'Green wall with a Buddha carving above the hair-wash station at the parlour')}</div>
        </div>
        <div${reveal(0.1)}>
          <span class="label">The parlour</span>
          <h2 class="h2" id="studio-title">A calm, welcoming space for women in Ambur</h2>
          <div class="prose lead" style="margin-top: 1.5rem;">
            <p>We are on the first floor at 36/1, PMS Kollai St, directly above the HDFC Bank ATM in Krishnapuram.</p>
            <p>Whether you are getting ready for your wedding morning or stopping by for threading after work, you get the same personal attention and gentle care.</p>
          </div>
          <ul class="feature-list" role="list">
            <li><span class="feature-list__term">Address</span><span class="feature-list__value">First floor, 36/1, PMS Kollai St, above HDFC Bank ATM, Krishnapuram, Ambur 635802</span></li>
            <li><span class="feature-list__term">Hours</span><span class="feature-list__value">Monday to Sunday, 9:30 AM – 8:30 PM</span></li>
            <li><span class="feature-list__term">Booking</span><span class="feature-list__value">WhatsApp or call ${PHONE_DISPLAY}</span></li>
          </ul>
          <div class="btn-group" style="margin-top: 2.5rem;">
            <a class="btn btn--outline" href="contact.html">${icon('pin')}Directions &amp; hours</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="bridal-title">
      <div class="container bridal">
        <div class="bridal__media media-frame"${reveal()}>
          <div class="media media--tall">${img('bride-portrait.jpg', 'South Indian bride in a silk saree with gold temple jewellery')}</div>
        </div>
        <div>
        <div class="section-head__title" data-reveal>
          <span class="label">For brides</span>
          <h2 class="h2" id="bridal-title">Your bridal look, planned step by step</h2>
          <span class="ornament" aria-hidden="true"></span>
        </div>
        <ol class="grid grid--2 steps" role="list">
          <li class="step"${reveal()}>
            <span class="step__num">01</span>
            <h3>Enquire</h3>
            <p>Message us on WhatsApp with your wedding date, venue and the look you have in mind.</p>
          </li>
          <li class="step"${reveal(0.08)}>
            <span class="step__num">02</span>
            <h3>Consult &amp; trial</h3>
            <p>We discuss your skin, saree and jewellery, and can arrange a trial before the day.</p>
          </li>
          <li class="step"${reveal(0.16)}>
            <span class="step__num">03</span>
            <h3>Wedding morning</h3>
            <p>Makeup, hair with fresh jasmine and saree draping, done calmly so you are ready for the muhurtham.</p>
          </li>
          <li class="step"${reveal(0.24)}>
            <span class="step__num">04</span>
            <h3>Reception look</h3>
            <p>A refreshed or completely new look for the evening, built to last through the photographs.</p>
          </li>
        </ol>
        <a class="btn btn--gold" style="margin-top: 2.5rem;" href="${wa('Hello Sai Sri Beauty Parlour, I would like to check availability for bridal makeup.')}" ${ext} data-reveal>Check bridal dates</a>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="lookbook-title">
      <div class="container">
        <div class="section-head">
          <div class="section-head__title" data-reveal>
            <span class="label">Gallery</span>
            <h2 class="h2" id="lookbook-title">From our parlour</h2>
          </div>
          <a class="link-more" href="gallery.html" data-reveal>View gallery ${icon('arrow')}</a>
        </div>
        <div class="lookbook-preview">
          <div class="media"${reveal()}>${img('bridal-jada-jasmine.jpg', 'Bridal jada wrapped with jasmine and roses, styled at the parlour')}</div>
          <div class="media"${reveal(0.06)}>${img('bridal-jada-flowers.jpg', 'Bridal jada decorated with jasmine and roses')}</div>
          <div class="media"${reveal(0.12)}>${img('saree-box-folding.jpg', 'Box-folded silk saree')}</div>
          <div class="media"${reveal(0.18)}>${img('hair-soft-curls.jpg', 'Soft curls')}</div>
          <div class="media"${reveal(0.24)}>${img('saree-pre-pleat-silk.jpg', 'Pre-pleated Kanjeevaram silk saree')}</div>
        </div>
      </div>
    </section>
`
);

const services = page(
  {
    title: 'Services | Sai Sri Beauty Parlour, Ambur',
    description: 'Makeup, facials, threading, waxing, manicure, pedicure, haircuts, hair spa and saree draping for women at Sai Sri Beauty Parlour, Krishnapuram, Ambur.',
  },
  'services.html',
  `${pageHeader('Services', 'Services &amp; menu', 'Makeup, facials, grooming, hair care and saree draping for women. Message us on WhatsApp for current prices and bridal packages.')}
    <nav class="subnav" aria-label="Service categories">
      <div class="container">
        <ul class="subnav__list" role="list">
${SERVICES.map((s) => `          <li><a class="subnav__link" href="#${s.id}">${s.nav}</a></li>`).join('\n')}
        </ul>
      </div>
    </nav>

    <div class="container">
${SERVICES.map((s, i) => `      <section class="service-block" id="${s.id}" aria-labelledby="${s.id}-title">
        <div class="service-block__grid">
          <div class="service-block__aside"${reveal()}>
            <div class="media media--portrait">${img(s.image, s.alt)}</div>
            <span class="label">0${i + 1}</span>
            <h2 class="h2" id="${s.id}-title">${s.title}</h2>
            <p>${s.intro}</p>
            <a class="btn btn--outline btn--sm" href="${wa(`Hello Sai Sri Beauty Parlour, I would like to know more about ${s.title.replace('&amp;', '&')}.`)}" ${ext}>${s.cta}</a>
          </div>
          <ul class="menu-list" role="list">
${s.items.map(([name, tag, desc], j) => `            <li class="menu-item"${reveal(j * 0.05)}>
              <div class="menu-item__head">
                <h3 class="menu-item__name">${name}</h3>
                <span class="menu-item__tag">${tag}</span>
              </div>
              <p class="menu-item__desc">${desc}</p>
              <a class="link-more menu-item__action" href="${wa(`Hello Sai Sri Beauty Parlour, I would like to book ${name.replace('&amp;', '&')}.`)}" ${ext} aria-label="Book ${name.replace('&amp;', 'and')} on WhatsApp">Book ${icon('arrow')}</a>
            </li>`).join('\n')}
          </ul>
        </div>
      </section>`).join('\n')}
      <p class="note">Prices depend on the service and products used. Message us on WhatsApp for current rates and bridal packages.</p>
      <div style="height: var(--space-section);"></div>
    </div>
`
);

const gallery = page(
  {
    title: 'About & Gallery | Sai Sri Beauty Parlour, Ambur',
    description: "About Sai Sri Beauty Parlour, a women's beauty parlour in Krishnapuram, Ambur, with a lookbook of bridal makeup, hair, saree draping and skin care.",
  },
  'gallery.html',
  `${pageHeader('About &amp; Gallery', 'About &amp; gallery', "A women's beauty parlour in Krishnapuram, Ambur, built on personal attention and careful work.")}
    <section class="section" aria-labelledby="about-title">
      <div class="container split">
        <div${reveal()}>
          <span class="label">About Sai Sri</span>
          <h2 class="h2" id="about-title">Personal beauty care in Krishnapuram, Ambur</h2>
          <div class="prose lead" style="margin-top: 1.5rem;">
            <p>Sai Sri Beauty Parlour is on the first floor at 36/1, PMS Kollai St, above the HDFC Bank ATM. Run by SriLekha, the parlour is here to help every woman who walks in feel confident and at ease.</p>
            <p>Whether it is a grand muhurtham morning, an evening reception or a relaxing weekend facial, we bring the same care: quality products, hygienic practices and years of hands-on experience.</p>
          </div>
          <div class="btn-group" style="margin-top: 2.5rem;">
            <a class="btn btn--primary" href="contact.html">Visit or book</a>
          </div>
        </div>
        <div class="media-frame"${reveal(0.1)}>
          <div class="media media--portrait">${img('bride-classic.jpg', 'Bride in a cream and red silk saree with jasmine in her hair')}</div>
        </div>
      </div>
    </section>

    <section class="section section--sand values" aria-labelledby="values-title">
      <div class="container">
        <div class="section-head" data-reveal>
          <div class="section-head__title">
            <span class="label">How we work</span>
            <h2 class="h2" id="values-title">What you can expect</h2>
          </div>
        </div>
        <div class="grid grid--3">
          <div class="value"${reveal()}>
            <span class="value__num">01</span>
            <h3>Personal attention</h3>
            <p>Every appointment starts with a short conversation about your skin, hair and the look you want.</p>
          </div>
          <div class="value"${reveal(0.08)}>
            <span class="value__num">02</span>
            <h3>Clean and hygienic</h3>
            <p>Sanitised tools and a tidy, private space for every client, every time.</p>
          </div>
          <div class="value"${reveal(0.16)}>
            <span class="value__num">03</span>
            <h3>Quality products</h3>
            <p>Products chosen for long wear and for South Indian skin tones, so your look lasts the whole event.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="gallery-title">
      <div class="container">
        <div class="section-head">
          <div class="section-head__title" data-reveal>
            <span class="label">Gallery</span>
            <h2 class="h2" id="gallery-title">Our work</h2>
          </div>
          <div class="filters" role="group" aria-label="Filter gallery" data-reveal>
            <button class="filter-btn" type="button" data-filter="all" aria-pressed="true">All</button>
            <button class="filter-btn" type="button" data-filter="hair" aria-pressed="false">Hair</button>
            <button class="filter-btn" type="button" data-filter="saree" aria-pressed="false">Saree</button>
            <button class="filter-btn" type="button" data-filter="studio" aria-pressed="false">Studio</button>
          </div>
        </div>

        <ul class="gallery" role="list" data-gallery>
${GALLERY.map(([cat, catLabel, image, title, desc], i) => `          <li class="gallery__item" data-category="${cat}" data-title="${title}" data-description="${desc}"${reveal((i % 3) * 0.08)}>
            <button class="gallery__btn" type="button" aria-label="View ${title}">
              <span class="media media--tall">${img(image, title)}</span>
              <span class="gallery__caption">
                <span class="gallery__title">${title}</span>
                <span class="gallery__cat">${catLabel}</span>
              </span>
            </button>
          </li>`).join('\n')}
        </ul>
      </div>
    </section>

    <dialog class="lightbox" data-lightbox aria-labelledby="lightbox-title">
      <figure class="lightbox__figure">
        <img src="" alt="" width="900" height="1200">
        <figcaption class="lightbox__body">
          <h2 id="lightbox-title" data-lightbox-title></h2>
          <p data-lightbox-text></p>
          <div class="lightbox__controls">
            <button class="icon-btn" type="button" data-lightbox-prev aria-label="Previous image">${icon('prev')}</button>
            <button class="icon-btn" type="button" data-lightbox-next aria-label="Next image">${icon('next')}</button>
          </div>
        </figcaption>
      </figure>
      <button class="icon-btn lightbox__close" type="button" data-lightbox-close aria-label="Close">${icon('close')}</button>
    </dialog>
`
);

const DAYS = [['Mon', 'Monday'], ['Tue', 'Tuesday'], ['Wed', 'Wednesday'], ['Thu', 'Thursday'], ['Fri', 'Friday'], ['Sat', 'Saturday'], ['Sun', 'Sunday']];

const contact = page(
  {
    title: 'Contact & Booking | Sai Sri Beauty Parlour, Ambur',
    description: 'Book an appointment at Sai Sri Beauty Parlour on WhatsApp or call +91 93454 73712. First Floor, 36/1, PMS Kollai St (above HDFC Bank ATM), Krishnapuram, Ambur 635802.',
  },
  'contact.html',
  `${pageHeader('Contact', 'Contact &amp; booking', 'Visit us in Krishnapuram, Ambur, or send your booking request on WhatsApp. We will confirm your slot.')}
    <section class="section">
      <div class="container contact-grid">
        <div${reveal()}>
          <p class="status" data-open-status><span class="status__dot" aria-hidden="true"></span><span data-open-label>Open daily, 9:30 AM – 8:30 PM</span></p>

          <dl class="details">
            <div class="details__row">
              ${icon('pin')}
              <div>
                <dt class="details__term">Address</dt>
                <dd class="details__value">First Floor, 36/1, PMS Kollai St,<br>Above HDFC Bank ATM, Krishnapuram,<br>Ambur, Tamil Nadu 635802</dd>
              </div>
            </div>
            <div class="details__row">
              ${icon('clock')}
              <div>
                <dt class="details__term">Opening hours</dt>
                <dd>
                  <table class="hours-table">
                    <caption class="visually-hidden">Opening hours</caption>
${DAYS.map(([short, long]) => `                    <tr data-day="${short}"><td>${long}</td><td>9:30 AM – 8:30 PM</td></tr>`).join('\n')}
                  </table>
                </dd>
              </div>
            </div>
            <div class="details__row">
              ${icon('phone')}
              <div>
                <dt class="details__term">Phone &amp; WhatsApp</dt>
                <dd class="details__value"><a href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a></dd>
              </div>
            </div>
            <div class="details__row">
              ${icon('mail')}
              <div>
                <dt class="details__term">Email</dt>
                <dd class="details__value"><a href="mailto:${EMAIL}">${EMAIL}</a></dd>
              </div>
            </div>
          </dl>

          <div class="btn-group" style="margin-top: 2rem;">
            <a class="btn btn--primary" href="tel:${PHONE_TEL}">${icon('phone')}Call now</a>
            <a class="btn btn--outline" href="${MAPS_URL}" ${ext}>${icon('pin')}Open in Google Maps</a>
          </div>

          <div class="map">
            <iframe title="Map showing Sai Sri Beauty Parlour, Ambur" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=36/1+PMS+Kollai+St+Ambur+Tamil+Nadu+635802&amp;output=embed"></iframe>
          </div>
        </div>

        <div class="form-card"${reveal(0.1)}>
          <span class="label">Appointments</span>
          <h2 class="h2">Book an appointment</h2>
          <p>Fill in your details and WhatsApp will open with your message ready to send to ${PHONE_DISPLAY}.</p>

          <form id="booking-form" novalidate>
            <div class="form-row">
              <div class="field">
                <label class="field__label" for="booking-name">Name <span aria-hidden="true">*</span></label>
                <input class="field__control" id="booking-name" name="name" type="text" autocomplete="name" required aria-describedby="booking-name-error">
                <p class="field__error" id="booking-name-error">Please enter your name.</p>
              </div>
              <div class="field">
                <label class="field__label" for="booking-phone">Phone / WhatsApp <span aria-hidden="true">*</span></label>
                <input class="field__control" id="booking-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="98765 43210" required aria-describedby="booking-phone-error">
                <p class="field__error" id="booking-phone-error">Please enter a valid mobile number.</p>
              </div>
            </div>

            <div class="field">
              <label class="field__label" for="booking-service">Service <span aria-hidden="true">*</span></label>
              <select class="field__control" id="booking-service" name="service" required aria-describedby="booking-service-error">
                <option value="">Select a service</option>
                <optgroup label="Makeup">
                  <option>Bridal Makeup</option>
                  <option>Reception / Engagement Makeup</option>
                  <option>Party Makeup</option>
                  <option>Bridesmaid / Family Makeup</option>
                </optgroup>
                <optgroup label="Facials &amp; Skin Care">
                  <option>Facial</option>
                  <option>Clean-up</option>
                </optgroup>
                <optgroup label="Grooming">
                  <option>Threading</option>
                  <option>Waxing</option>
                  <option>Manicure / Pedicure</option>
                </optgroup>
                <optgroup label="Hair">
                  <option>Haircut</option>
                  <option>Hair Styling</option>
                  <option>Straightening / Curls</option>
                  <option>Hair Spa</option>
                </optgroup>
                <optgroup label="Other">
                  <option>Saree Draping / Box Folding</option>
                  <option>General Enquiry</option>
                </optgroup>
              </select>
              <p class="field__error" id="booking-service-error">Please choose a service.</p>
            </div>

            <div class="form-row">
              <div class="field">
                <label class="field__label" for="booking-date">Preferred date</label>
                <input class="field__control" id="booking-date" name="date" type="date">
              </div>
              <div class="field">
                <label class="field__label" for="booking-time">Preferred time</label>
                <select class="field__control" id="booking-time" name="time">
                  <option value="">Any time</option>
                  <option>Morning (9:30 AM – 12 PM)</option>
                  <option>Afternoon (12 PM – 4 PM)</option>
                  <option>Evening (4 PM – 8:30 PM)</option>
                </select>
              </div>
            </div>

            <div class="field">
              <label class="field__label" for="booking-notes">Notes</label>
              <textarea class="field__control" id="booking-notes" name="notes" placeholder="Event type, number of people, or any questions"></textarea>
            </div>

            <button class="btn btn--primary btn--block" type="submit">${icon('whatsapp')}Continue on WhatsApp</button>
            <p class="form-note">Your details are only used to create the WhatsApp message.</p>
          </form>
        </div>
      </div>
    </section>
`,
  { cta: false }
);

const notFound = page(
  { title: 'Page not found | Sai Sri Beauty Parlour, Ambur', description: 'The page you are looking for could not be found.' },
  '',
  `
    <section class="section not-found">
      <div class="container">
        <span class="label">Error 404</span>
        <h1 class="h1">This page could not be found</h1>
        <p class="lead">The link may be out of date. You can head back to the home page or book an appointment directly.</p>
        <div class="btn-group" style="justify-content: center;">
          <a class="btn btn--primary" href="index.html">Back to home</a>
          <a class="btn btn--outline" href="contact.html">Contact us</a>
        </div>
      </div>
    </section>
`,
  { cta: false }
);

const pages = { 'index.html': home, 'services.html': services, 'gallery.html': gallery, 'contact.html': contact, '404.html': notFound };
for (const [name, html] of Object.entries(pages)) {
  writeFileSync(join(ROOT, name), html);
  console.log(name, (html.length / 1024).toFixed(1) + ' KB');
}

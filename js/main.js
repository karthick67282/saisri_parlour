/**
 * Sai Sri Beauty Parlour — site behaviour
 * No dependencies. Each feature initialises only if its markup is present.
 */
(function () {
  'use strict';

  var PHONE = '919345473712';
  var TIMEZONE = 'Asia/Kolkata';
  var OPEN_MINUTES = 9 * 60 + 30; // 9:30 AM
  var CLOSE_MINUTES = 20 * 60 + 30; // 8:30 PM

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.documentElement.classList.add('js');

  /* Header: add a border once the page scrolls ------------------------- */
  function initHeader() {
    var header = document.querySelector('[data-header]');
    if (!header) return;

    var update = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* Mobile navigation --------------------------------------------------- */
  function initNav() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');
    if (!toggle || !nav) return;

    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('is-locked', open);
    };

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.matchMedia('(min-width: 961px)').addEventListener('change', function (mq) {
      if (mq.matches) setOpen(false);
    });
  }

  /* Reveal-on-scroll ---------------------------------------------------- */
  function initReveal() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* Hero slideshow ------------------------------------------------------ */
  function initSlider() {
    var slider = document.querySelector('[data-slider]');
    if (!slider) return;

    var slides = slider.querySelectorAll('.slider__slide');
    var dots = slider.querySelectorAll('[data-slider-dot]');
    var INTERVAL = 3500;
    var current = 0;
    var timer = null;

    var show = function (index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        var active = i === current;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', String(!active));
        if (active) {
          var image = slide.querySelector('img');
          if (image.loading === 'lazy') image.loading = 'eager';
        }
      });
      dots.forEach(function (dot, i) {
        if (i === current) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      // Warm up the next image so the crossfade never shows a blank frame.
      var next = slides[(current + 1) % slides.length].querySelector('img');
      if (next.loading === 'lazy') next.loading = 'eager';
    };

    var stop = function () {
      clearInterval(timer);
      timer = null;
    };

    var start = function () {
      if (prefersReducedMotion || timer) return;
      timer = setInterval(function () { show(current + 1); }, INTERVAL);
    };

    var restart = function () {
      stop();
      start();
    };

    slider.querySelector('[data-slider-prev]').addEventListener('click', function () { show(current - 1); restart(); });
    slider.querySelector('[data-slider-next]').addEventListener('click', function () { show(current + 1); restart(); });
    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(parseInt(dot.getAttribute('data-slider-dot'), 10));
        restart();
      });
    });

    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    slider.addEventListener('focusin', stop);
    slider.addEventListener('focusout', start);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });

    slider.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') { show(current - 1); }
      if (event.key === 'ArrowRight') { show(current + 1); }
    });

    var touchX = null;
    slider.addEventListener('touchstart', function (event) {
      touchX = event.touches[0].clientX;
    }, { passive: true });
    slider.addEventListener('touchend', function (event) {
      if (touchX === null) return;
      var delta = event.changedTouches[0].clientX - touchX;
      if (Math.abs(delta) > 40) {
        show(current + (delta < 0 ? 1 : -1));
        restart();
      }
      touchX = null;
    }, { passive: true });

    show(0);
    start();
  }

  /* Services page: highlight the category currently in view ------------ */
  function initSubnav() {
    var links = document.querySelectorAll('.subnav__link');
    if (!links.length || !('IntersectionObserver' in window)) return;

    var byId = {};
    links.forEach(function (link) {
      byId[link.getAttribute('href').slice(1)] = link;
    });

    var setActive = function (id) {
      links.forEach(function (link) {
        var active = link === byId[id];
        link.classList.toggle('is-active', active);
        if (active) {
          link.setAttribute('aria-current', 'true');
          link.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    Object.keys(byId).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  /* Gallery: category filter + lightbox --------------------------------- */
  function initGallery() {
    var gallery = document.querySelector('[data-gallery]');
    if (!gallery) return;

    var items = Array.prototype.slice.call(gallery.querySelectorAll('.gallery__item'));
    var filterButtons = document.querySelectorAll('[data-filter]');

    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var filter = button.getAttribute('data-filter');
        filterButtons.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === button));
        });
        items.forEach(function (item) {
          item.hidden = filter !== 'all' && item.getAttribute('data-category') !== filter;
        });
      });
    });

    var dialog = document.querySelector('[data-lightbox]');
    if (!dialog || typeof dialog.showModal !== 'function') return;

    var img = dialog.querySelector('img');
    var title = dialog.querySelector('[data-lightbox-title]');
    var text = dialog.querySelector('[data-lightbox-text]');
    var current = 0;

    var visibleItems = function () {
      return items.filter(function (item) { return !item.hidden; });
    };

    var show = function (item) {
      var source = item.querySelector('img');
      img.src = source.getAttribute('src');
      img.alt = source.getAttribute('alt');
      title.textContent = item.getAttribute('data-title');
      text.textContent = item.getAttribute('data-description');
    };

    var step = function (delta) {
      var list = visibleItems();
      current = (current + delta + list.length) % list.length;
      show(list[current]);
    };

    gallery.addEventListener('click', function (event) {
      var button = event.target.closest('.gallery__btn');
      if (!button) return;
      var item = button.closest('.gallery__item');
      current = visibleItems().indexOf(item);
      show(item);
      dialog.showModal();
    });

    dialog.querySelector('[data-lightbox-close]').addEventListener('click', function () { dialog.close(); });
    dialog.querySelector('[data-lightbox-prev]').addEventListener('click', function () { step(-1); });
    dialog.querySelector('[data-lightbox-next]').addEventListener('click', function () { step(1); });

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'ArrowRight') step(1);
    });
  }

  /* Opening hours: open/closed status and today's row ------------------- */
  function getLocalTime() {
    var parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: TIMEZONE,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(new Date());

    var lookup = {};
    parts.forEach(function (p) { lookup[p.type] = p.value; });
    return {
      weekday: lookup.weekday,
      minutes: (parseInt(lookup.hour, 10) % 24) * 60 + parseInt(lookup.minute, 10)
    };
  }

  function initOpeningStatus() {
    var status = document.querySelector('[data-open-status]');
    var rows = document.querySelectorAll('[data-day]');
    if (!status && !rows.length) return;

    var now;
    try {
      now = getLocalTime();
    } catch (e) {
      return;
    }

    rows.forEach(function (row) {
      row.classList.toggle('is-today', row.getAttribute('data-day') === now.weekday);
    });

    if (!status) return;
    var label = status.querySelector('[data-open-label]');
    var isOpen = now.minutes >= OPEN_MINUTES && now.minutes < CLOSE_MINUTES;

    status.classList.add(isOpen ? 'is-open' : 'is-closed');
    if (isOpen) {
      label.textContent = 'Open now · closes at 8:30 PM';
    } else if (now.minutes < OPEN_MINUTES) {
      label.textContent = 'Closed · opens today at 9:30 AM';
    } else {
      label.textContent = 'Closed · opens tomorrow at 9:30 AM';
    }
  }

  /* Contact page: validate the form and hand off to WhatsApp ------------ */
  function initBookingForm() {
    var form = document.getElementById('booking-form');
    if (!form) return;

    var dateInput = form.querySelector('#booking-date');
    if (dateInput) {
      var today = new Date();
      today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
      dateInput.min = today.toISOString().slice(0, 10);
    }

    var setError = function (field, hasError) {
      field.closest('.field').classList.toggle('has-error', hasError);
      field.setAttribute('aria-invalid', String(hasError));
    };

    var validate = function () {
      var name = form.elements.name;
      var phone = form.elements.phone;
      var service = form.elements.service;
      var digits = phone.value.replace(/\D/g, '');

      var nameError = name.value.trim().length < 2;
      var phoneError = digits.length < 10 || digits.length > 13;
      var serviceError = !service.value;

      setError(name, nameError);
      setError(phone, phoneError);
      setError(service, serviceError);

      var firstInvalid = [nameError && name, phoneError && phone, serviceError && service].filter(Boolean)[0];
      if (firstInvalid) firstInvalid.focus();
      return !firstInvalid;
    };

    form.addEventListener('input', function (event) {
      var field = event.target.closest('.field');
      if (field && field.classList.contains('has-error')) {
        field.classList.remove('has-error');
        event.target.removeAttribute('aria-invalid');
      }
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!validate()) return;

      var data = form.elements;
      var lines = [
        'Hello Sai Sri Beauty Parlour, I would like to book an appointment.',
        '',
        'Name: ' + data.name.value.trim(),
        'Phone: ' + data.phone.value.trim(),
        'Service: ' + data.service.value
      ];

      if (data.date.value) {
        var formatted = new Date(data.date.value + 'T00:00:00').toLocaleDateString('en-IN', {
          weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
        });
        lines.push('Preferred date: ' + formatted);
      }
      if (data.time.value) lines.push('Preferred time: ' + data.time.value);
      if (data.notes.value.trim()) lines.push('Notes: ' + data.notes.value.trim());

      var url = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener');
    });
  }

  /* Seasonal offers: only the one running today (India time) is shown -- */
  function initOffers() {
    var now = Date.now();
    document.querySelectorAll('[data-offer-from]').forEach(function (el) {
      var from = Date.parse(el.getAttribute('data-offer-from') + 'T00:00:00+05:30');
      var until = Date.parse(el.getAttribute('data-offer-until') + 'T23:59:59+05:30');
      el.hidden = !(now >= from && now <= until);
    });
  }

  /* Footer year --------------------------------------------------------- */
  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initOffers();
    initHeader();
    initNav();
    initReveal();
    initSlider();
    initSubnav();
    initGallery();
    initOpeningStatus();
    initBookingForm();
    initYear();
  });
})();

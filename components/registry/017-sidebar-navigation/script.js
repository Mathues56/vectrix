(() => {

  'use strict';

  const $ = s => document.querySelector(s);

  const $$ = s => [
    ...document.querySelectorAll(s)
  ];

  /* SVG ICON LIBRARY */

  const icons = {

    search:
      '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',

    bell:
      '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',

    home:
      '<path d="m3 10 9-7 9 7v10h-7v-6h-4v6H3z"/>',

    mail:
      '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',

    chat:
      '<path d="M4 16a8 8 0 1 1 5 3l-5 2zM13 4a8 8 0 0 1 6 13l2 4-5-2"/>',

    card:
      '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18m-14 5h4"/>',

    pie:
      '<circle cx="12" cy="12" r="9"/><path d="M12 3v9l-8 4m8-4 8-4"/>',

    star:
      '<path d="M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10z"/>',

    user:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="9" r="3"/><path d="M6 19a6 6 0 0 1 12 0"/>',

    settings:
      '<path d="m12 2 9 5v10l-9 5-9-5V7z"/><circle cx="12" cy="12" r="3"/>',

    briefcase:
      '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 7V4h8v3M3 12h18m-11-1v3h4v-3"/>',

    coins:
      '<ellipse cx="10" cy="7" rx="7" ry="3"/><path d="M3 7v4c0 4 14 4 14 0V7m-14 4v4c0 3 7 4 11 2m2-6c8-1 8 6 2 7m-4-3v4c0 3 8 3 8 0v-4"/>',

    taxi:
      '<path d="M4 10 7 5h10l3 5M3 10h18v7H3zM5 17v3m14-3v3M8 13h1m6 0h1M10 5V3h4v2"/>',

    bus:
      '<rect x="4" y="3" width="16" height="16" rx="3"/><path d="M4 12h16M8 15h1m6 0h1M7 19v3m10-3v3"/>',

    plane:
      '<path d="M12 2c2 0 2 3 2 7l7 5v3l-7-2v4l3 2v1l-5-1-5 1v-1l3-2v-4l-7 2v-3l7-5c0-4 0-7 2-7z"/>',

    fuel:
      '<path d="M4 21V3h10v18M3 21h12M6 6h6v7H6zM14 10h2c3 0 1 7 4 7 2 0 1-8 0-10l-2-2"/>',

    gym:
      '<path d="M2 9v6m20-6v6M5 6h4v12H5zm10 0h4v12h-4zM9 12h6"/>',

    more:
      '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',

    left:
      '<path d="m15 6-6 6 6 6"/>',

    right:
      '<path d="m9 6 6 6-6 6"/>',

    chevron:
      '<path d="m6 9 6 6 6-6"/>',

    check:
      '<path d="m5 12 4 4 10-10"/>',

    contact:
      '<path d="M5 9a5 5 0 0 1 0 6m4-9a9 9 0 0 1 0 12m4-15a13 13 0 0 1 0 18"/>',

    close:
      '<path d="m6 6 12 12M18 6 6 18"/>'

  };

  const icon = n => `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      ${icons[n] || ''}
    </svg>
  `;

  const money = n => new Intl.NumberFormat(
    'en-US',
    {
      style: 'currency',
      currency: 'USD'
    }
  ).format(n);

  const reduced = () => matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  /* TOAST SYSTEM */

  let timer;

  function notify(message) {

    const t = $('#toast');

    t.textContent = message;
    t.hidden = false;

    clearTimeout(timer);

    timer = setTimeout(
      () => t.hidden = true,
      2800
    );

  }

  document.addEventListener('click', e => {

    const b = e.target.closest('[data-notice]');

    if (b) {
      notify(b.dataset.notice);
    }

  });

  /* SIDEBAR NAVIGATION */

  const navs = [
    ['Overview', 'home'],
    ['Messages', 'mail', 2],
    ['Community', 'chat'],
    ['Payments', 'card'],
    ['Statistics', 'pie'],
    ['Referrals', 'star']
  ];

  const accounts = [
    ['Account', 'user'],
    ['Settings', 'settings']
  ];

  function renderNav(target, data) {

    $(target).innerHTML = data.map(
      ([name, ic, count]) => `

        <button
          class="nav-item ${name === 'Overview' ? 'active' : ''}"
          aria-label="${name}"
          aria-pressed="${name === 'Overview'}"
          data-section="${name}">

          <i data-icon="${ic}"></i>

          <span class="nav-text">
            ${name}
          </span>

          ${count
            ? `<span class="count">${count}</span>`
            : ''
          }

        </button>

      `
    ).join('');

  }

  renderNav('#navigation', navs);

  renderNav('#accountNav', accounts);

  $$('.nav-item').forEach(b => {

    b.onclick = () => {

      $$('.nav-item').forEach(x => {

        x.classList.toggle('active', x === b);

        x.setAttribute(
          'aria-pressed',
          String(x === b)
        );

      });

      if (b.dataset.section === 'Payments') {

        $('.upcoming')?.scrollIntoView({
          behavior: reduced() ? 'auto' : 'smooth',
          block: 'nearest'
        });

      } else if (
        b.dataset.section === 'Statistics'
      ) {

        $('.spending')?.scrollIntoView({
          behavior: reduced() ? 'auto' : 'smooth',
          block: 'nearest'
        });

      } else if (
        b.dataset.section === 'Overview'
      ) {

        $('#overview')?.scrollIntoView({
          behavior: reduced() ? 'auto' : 'smooth',
          block: 'nearest'
        });

      } else {

        notify(
          b.dataset.section +
          ' · Interface preview'
        );

      }

    };

  });
  $$('[data-icon]').forEach(el => {

    el.innerHTML = icon(el.dataset.icon);

  });
})();
(() => {

  'use strict';

  const $ = selector =>
    document.querySelector(selector);

  const $$ = selector =>
    [...document.querySelectorAll(selector)];

  const app = $('#onpay');

  if (!app || app.dataset.premiumReady) {
    return;
  }

  app.dataset.premiumReady = 'true';

  const reducedMotion = matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  /* =====================================
     04 — ANIMATED SIDEBAR INDICATOR
  ===================================== */

  const navigationGroups =
    $$('.sidebar nav');

  const indicators = new Map();

  navigationGroups.forEach(nav => {

    const indicator =
      document.createElement('span');

    indicator.className =
      'nav-indicator';

    indicator.setAttribute(
      'aria-hidden',
      'true'
    );

    nav.prepend(indicator);

    indicators.set(nav, indicator);

  });

  function syncNavigation() {

    navigationGroups.forEach(nav => {

      const indicator =
        indicators.get(nav);

      const active =
        nav.querySelector(
          '.nav-item.active'
        );

      if (!active) {

        indicator.classList.remove(
          'visible'
        );

        return;

      }

      const bounds =
        active.getBoundingClientRect();

      const parentBounds =
        nav.getBoundingClientRect();

      indicator.style.setProperty(
        '--indicator-y',
        bounds.top -
        parentBounds.top + 'px'
      );

      indicator.style.setProperty(
        '--indicator-width',
        bounds.width + 'px'
      );

      indicator.style.setProperty(
        '--indicator-height',
        bounds.height + 'px'
      );

      indicator.classList.add(
        'visible'
      );

    });

  }

  $$('.nav-item').forEach(button => {

    button.addEventListener(
      'click',
      () => requestAnimationFrame(
        syncNavigation
      )
    );

  });

  if ('ResizeObserver' in window) {

    const navigationResize =
      new ResizeObserver(
        syncNavigation
      );

    navigationGroups.forEach(nav => {

      navigationResize.observe(nav);

    });

  }

  window.addEventListener(
    'resize',
    syncNavigation
  );

  if (document.fonts?.ready) {

    document.fonts.ready.then(
      syncNavigation
    );

  }

  requestAnimationFrame(
    syncNavigation
  );

})();
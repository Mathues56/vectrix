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

  /* BANK CARD DATABASE */

  const cards = [

    {
      theme: '',
      last: '4141',
      balance: '98,500',
      currency: 'USD'
    },

    {
      theme: 'slate',
      last: '8345',
      balance: '76,280',
      currency: 'EUR'
    },

    {
      theme: 'gold',
      last: '2098',
      balance: '12,600',
      currency: 'USD'
    }

  ];

  /* BANK CARD RENDER */

  const track = $('#deckTrack');

  track.innerHTML = cards.map((c, i) => `

    <article
      class="bank-card ${c.theme}"
      aria-label="Fictional card ending ${c.last}">

      <div class="bank-top">

        <span
          class="chip"
          aria-hidden="true">
        </span>

        <i>${icon('contact')}</i>

      </div>

      <div class="bank-number">

        •••• &nbsp;•••• &nbsp;•••• &nbsp;${c.last}

      </div>

      <div class="bank-bottom">

        <div>

          <small>Cardholder</small>

          <strong>Derrick Fisher</strong>

        </div>

        ${i === 1

          ? '<span class="visa">VISA</span>'

          : `
            <span
              class="network"
              aria-hidden="true">

              <i></i>
              <i></i>

            </span>
          `

        }

      </div>

    </article>

  `).join('');

  $('#cardDots').innerHTML = cards.map(
    (_, i) => `

      <button
        aria-label="Show card ${i + 1}"
        aria-pressed="false">
      </button>

    `
  ).join('');

  /* CAROUSEL ENGINE */

  let current = 0;

  function sync() {

    current = Math.max(
      0,
      Math.min(
        cards.length - 1,
        Math.round(
          track.scrollLeft /
          (track.clientWidth || 1)
        )
      )
    );

    $('#cardPrev').disabled = current === 0;

    $('#cardNext').disabled =
      current === cards.length - 1;

    $$('#cardDots button').forEach((b, i) => {

      b.classList.toggle(
        'active',
        i === current
      );

      b.setAttribute(
        'aria-pressed',
        String(i === current)
      );

    });

  }

  function go(i) {

    track.scrollTo({

      left:
        Math.max(
          0,
          Math.min(cards.length - 1, i)
        ) * track.clientWidth,

      behavior:
        reduced() ? 'auto' : 'smooth'

    });

  }

  $('#cardPrev').onclick = () => go(current - 1);

  $('#cardNext').onclick = () => go(current + 1);

  $$('#cardDots button').forEach((b, i) => {

    b.onclick = () => go(i);

  });

  track.addEventListener(
    'scroll',
    sync,
    { passive: true }
  );

  window.addEventListener('resize', () => {

    track.scrollLeft =
      current * track.clientWidth;

    sync();

  });

  /* KEYBOARD CAROUSEL */

  $('#deck').addEventListener('keydown', e => {

    if (
      ['ArrowLeft', 'ArrowRight'].includes(e.key)
    ) {

      e.preventDefault();

      go(
        current +
        (e.key === 'ArrowRight' ? 1 : -1)
      );

    }

  });

  /* DRAG & TOUCH ENGINE */

  let drag = null;

  track.addEventListener('pointerdown', e => {

    if (e.button !== 0) return;

    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: track.scrollLeft,
      active: false
    };

  });

  track.addEventListener('pointermove', e => {

    if (!drag || e.pointerId !== drag.id) {
      return;
    }

    const dx = e.clientX - drag.x;

    const dy = e.clientY - drag.y;

    if (
      !drag.active &&
      Math.abs(dx) > 6 &&
      Math.abs(dx) > Math.abs(dy)
    ) {

      drag.active = true;

      track.setPointerCapture(e.pointerId);

      track.classList.add('dragging');

    }

    if (drag.active) {

      track.scrollLeft = drag.start - dx;

    }

  });

  function finish(e) {

    if (!drag || e.pointerId !== drag.id) {
      return;
    }

    const active = drag.active;

    drag = null;

    track.classList.remove('dragging');

    if (active) {

      go(
        Math.round(
          track.scrollLeft / track.clientWidth
        )
      );

    }

    sync();

  }

  track.addEventListener('pointerup', finish);

  track.addEventListener('pointercancel', finish);

  track.addEventListener(
    'lostpointercapture',
    finish
  );

  sync();
  /* AVAILABLE CARD LIST */

  let expanded = false;

  function renderAvailable() {

    $('#availableList').innerHTML = cards
      .slice(0, expanded ? 3 : 2)
      .map((c, i) => `

        <button
          class="available-card"
          data-card="${i}"
          aria-label="View demo card ending ${c.last}">

          <span>

            <strong>${c.balance}</strong>

            <small>${c.currency}</small>

          </span>

          <span class="ending">
            ...${c.last}
          </span>

          ${i === 1

            ? '<span class="visa">VISA</span>'

            : `
              <span
                class="mini-network"
                aria-hidden="true">

                <i></i>
                <i></i>

              </span>
            `

          }

        </button>

      `).join('');

    $$('[data-card]').forEach(b => {

      b.onclick = () => {

        go(Number(b.dataset.card));

        notify(
          'Demo card ending ' +
          cards[Number(b.dataset.card)].last
        );

      };

    });

  }

  $('#viewAll').onclick = () => {

    expanded = !expanded;

    $('#viewAll').textContent =
      expanded ? 'Show less' : 'View all';

    $('#viewAll').setAttribute(
      'aria-expanded',
      String(expanded)
    );

    renderAvailable();

  };

  renderAvailable();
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
     01 — BANK CARD REFLECTION ENGINE
  ===================================== */

  $$('.bank-card').forEach(card => {

    let frame = 0;

    let pointerX = 50;
    let pointerY = 50;

    function renderReflection() {

      card.style.setProperty(
        '--pointer-x',
        pointerX + '%'
      );

      card.style.setProperty(
        '--pointer-y',
        pointerY + '%'
      );

      frame = 0;

    }

    card.addEventListener('pointerenter', e => {

      if (
        reducedMotion.matches ||
        e.pointerType === 'touch'
      ) return;

      card.style.setProperty(
        '--reflection',
        '1'
      );

    });

    card.addEventListener('pointermove', e => {

      if (
        reducedMotion.matches ||
        e.pointerType === 'touch'
      ) return;

      const bounds =
        card.getBoundingClientRect();

      pointerX =
        (e.clientX - bounds.left) /
        bounds.width * 100;

      pointerY =
        (e.clientY - bounds.top) /
        bounds.height * 100;

      if (!frame) {

        frame = requestAnimationFrame(
          renderReflection
        );

      }

    });

    card.addEventListener('pointerleave', () => {

      if (frame) {

        cancelAnimationFrame(frame);

        frame = 0;

      }

      card.style.setProperty(
        '--reflection',
        '0'
      );

    });

  });

  /* =====================================
     02 — CHIP GEOMETRY
  ===================================== */

  $$('.chip').forEach(chip => {

    if (chip.querySelector('.chip-core')) {
      return;
    }

    const core =
      document.createElement('span');

    core.className = 'chip-core';

    core.setAttribute(
      'aria-hidden',
      'true'
    );

    chip.append(core);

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
     06 — AVAILABLE CARDS SYNC
  ===================================== */

  const track = $('#deckTrack');

  const availableList =
    $('#availableList');

  let syncFrame = 0;

  function syncAvailableCards() {

    if (!track) return;

    const width = track.clientWidth;

    if (!width) return;

    const activeIndex = Math.round(
      track.scrollLeft / width
    );

    $$('.available-card').forEach(card => {

      const selected =
        Number(card.dataset.card) ===
        activeIndex;

      card.classList.toggle(
        'op-selected',
        selected
      );

      card.setAttribute(
        'aria-pressed',
        String(selected)
      );

    });

  }

  function scheduleCardSync() {

    if (syncFrame) return;

    syncFrame = requestAnimationFrame(
      () => {

        syncAvailableCards();

        syncFrame = 0;

      }
    );

  }

  track?.addEventListener(
    'scroll',
    scheduleCardSync,
    {
      passive: true
    }
  );

  if (availableList) {

    const cardObserver =
      new MutationObserver(
        scheduleCardSync
      );

    cardObserver.observe(
      availableList,
      {
        childList: true
      }
    );

  }

  window.addEventListener(
    'resize',
    scheduleCardSync
  );

  scheduleCardSync();

})();
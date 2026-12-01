(() => {

  'use strict';

  const $ = s => document.querySelector(s);

  const $$ = s => [
    ...document.querySelectorAll(s)
  ];

  const money = n =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(n);

  const reduced = matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  /* SVG ICON LIBRARY */

  const icons = {

    search:
      '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',

    bell:
      '<path d="M18 8a6 6 0 0 0-12 0c0 6-3 7-3 9h18c0-2-3-3-3-9m-8 12h4"/>',

    chevron:
      '<path d="m6 9 6 6 6-6"/>',

    overview:
      '<rect x="3" y="12" width="4" height="9" rx="1"/><rect x="10" y="3" width="4" height="18" rx="1"/><rect x="17" y="8" width="4" height="13" rx="1"/>',

    send:
      '<path d="M6 18 18 6M7 6h11v11"/>',

    receive:
      '<path d="M18 6 6 18M6 7v11h11"/>',

    swap:
      '<path d="M3 7h17l-4-4M21 17H4l4 4"/>',

    cards:
      '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M6 3h12"/>',

    settings:
      '<path d="m12 2 9 5v10l-9 5-9-5V7z"/><circle cx="12" cy="12" r="3"/>',

    freeze:
      '<path d="M12 2v20M3 7l18 10M3 17 21 7M9 5l3 3 3-3M9 19l3-3 3 3"/>',

    pin:
      '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9m-4 4 3 3m-6 0 3 3"/>',

    plus:
      '<path d="M12 5v14M5 12h14"/>',

    calendar:
      '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',

    close:
      '<path d="m6 6 12 12M18 6 6 18"/>',

    mail:
      '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'

  };

  const icon = n => `
    <svg viewBox="0 0 24 24"
      aria-hidden="true">
      ${icons[n] || ''}
    </svg>
  `;

  /* TOAST */

  let timer;

  function toast(s) {

    const t = $('#toast');

    t.textContent = s;
    t.hidden = false;

    clearTimeout(timer);

    timer = setTimeout(
      () => t.hidden = true,
      2600
    );

  }

  /* DIALOG */

  function show(title, body) {

    $('#dialogTitle').textContent = title;

    $('#dialogText').textContent = body;

    $('#dialog').showModal();

  }

  $('#close').onclick =
    () => $('#dialog').close();

  document.addEventListener('click', e => {

    const b = e.target.closest('[data-demo]');

    if (b) {

      if (b.classList.contains('bell')) {
        b.classList.add('read');
      }

      show(
        b.dataset.demo,
        'Interface demonstration only. No real banking operation is performed.'
      );

    }

  });

  /* DECORATIVE QR PATTERN */

  const qr = $('#qr');

  let cells = '';

  for (let y = 0; y < 25; y++) {

    for (let x = 0; x < 25; x++) {

      const corners = [
        [1, 1],
        [17, 1],
        [1, 17]
      ];

      const p = corners.find(([a, b]) =>

        x >= a &&
        x < a + 7 &&
        y >= b &&
        y < b + 7

      );

      let on;

      if (p) {

        const a = x - p[0];

        const b = y - p[1];

        on =

          a === 0 ||
          a === 6 ||
          b === 0 ||
          b === 6 ||

          (
            a >= 2 &&
            a <= 4 &&
            b >= 2 &&
            b <= 4
          );

      } else {

        on =

          ((x * 17 + y * 31 + x * y * 7) % 13) < 6 &&

          x > 0 &&
          y > 0 &&
          x < 24 &&
          y < 24;

      }

      if (on) {

        cells += `

          <rect
            x="${x}"
            y="${y}"
            width="1"
            height="1"/>

        `;

      }

    }

  }

  qr.innerHTML = cells;

  /* CARD REFLECTION ENGINE */

  $$('.cut-card').forEach(c => {

    let frame = 0;

    let x = 50;

    let y = 50;

    c.addEventListener('pointermove', e => {

      if (
        reduced.matches ||
        e.pointerType === 'touch'
      ) return;

      const r = c.getBoundingClientRect();

      x =
        (e.clientX - r.left) /
        r.width * 100;

      y =
        (e.clientY - r.top) /
        r.height * 100;

      if (!frame) {

        frame = requestAnimationFrame(() => {

          c.style.setProperty(
            '--x',
            x + '%'
          );

          c.style.setProperty(
            '--y',
            y + '%'
          );

          c.style.setProperty(
            '--glow',
            '1'
          );

          frame = 0;

        });

      }

    });

    c.addEventListener('pointerleave', () => {

      cancelAnimationFrame(frame);

      frame = 0;

      c.style.setProperty(
        '--glow',
        '0'
      );

    });

  });

  $$('[data-icon]').forEach(e => {

    if (
      e.tagName === 'BUTTON' &&
      e.textContent.trim()
    ) {

      e.insertAdjacentHTML(
        'afterbegin',
        icon(e.dataset.icon)
      );

    } else {

      e.innerHTML = icon(e.dataset.icon);

    }

  });

})();
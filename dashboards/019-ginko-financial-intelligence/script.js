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

  /* SIDEBAR NAVIGATION */

  const nav = $('#nav');

  nav.innerHTML =

    '<span class="nav-outline" aria-hidden="true"></span>' +

    [
      'Overview',
      'Send',
      'Receive',
      'Swap',
      'Cards',
      'Settings'
    ].map((n, i) => `

      <button
        class="nav-item ${i ? '' : 'active'}"
        aria-label="${n}"
        aria-pressed="${!i}">

        <i>${icon(n.toLowerCase())}</i>

        <span>${n}</span>

      </button>

    `).join('');

  function syncNav() {

    const b = $('.nav-item.active');

    nav.style.setProperty(
      '--ny',
      b.offsetTop + 'px'
    );

    nav.style.setProperty(
      '--nh',
      b.offsetHeight + 'px'
    );

  }

  $$('.nav-item').forEach(b => {

    b.onclick = () => {

      $$('.nav-item').forEach(x => {

        x.classList.toggle(
          'active',
          x === b
        );

        x.setAttribute(
          'aria-pressed',
          String(x === b)
        );

      });

      syncNav();

      if (b.textContent.trim() !== 'Overview') {

        toast(
          b.textContent.trim() + ' · Preview'
        );

      }

    };

  });

  new ResizeObserver(syncNav).observe(nav);

  syncNav();

  /* QUICK ACTIONS */

  $('#actions').innerHTML = [

    ['Freeze', 'freeze'],
    ['Change Pin', 'pin'],
    ['Replace', 'swap'],
    ['Add', 'plus']

  ].map(([n, i]) => `

    <button class="action" data-demo="${n}">

      <i>${icon(i)}</i>

      ${n}

    </button>

  `).join('');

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

  /* CUSTOM DROPDOWN ENGINE */

  function dropdown(id, opts, initial, change) {

    const root = $(id);

    let val = initial;

    root.innerHTML = `

      <button
        class="drop-trigger"
        aria-haspopup="listbox"
        aria-expanded="false">

        <span></span>

        <i>${icon('chevron')}</i>

      </button>

      <div
        class="drop-menu"
        role="listbox"
        aria-label="Filter">
      </div>

    `;

    const trigger = root.firstElementChild;

    const menu = root.lastElementChild;

    menu.innerHTML = opts.map(o => `

      <button role="option" tabindex="-1">

        ${o}

      </button>

    `).join('');

    const bs = [...menu.children];

    function render() {

      trigger.firstElementChild.textContent = val;

      bs.forEach(b => {

        b.setAttribute(
          'aria-selected',
          String(b.textContent.trim() === val)
        );

      });

    }

    function close(focus = false) {

      root.classList.remove('open');

      trigger.setAttribute(
        'aria-expanded',
        'false'
      );

      menu.inert = true;

      if (focus) trigger.focus();

    }

    function open() {

      document.querySelectorAll(
        '.dropdown.open'
      ).forEach(r => {

        r.dispatchEvent(
          new Event('close-dropdown')
        );

      });

      root.classList.add('open');

      trigger.setAttribute(
        'aria-expanded',
        'true'
      );

      menu.inert = false;

      bs[opts.indexOf(val)].focus();

    }

    root.addEventListener(
      'close-dropdown',
      () => close()
    );

    trigger.onclick = () => {

      root.classList.contains('open')
        ? close()
        : open();

    };

    bs.forEach(b => {

      b.onclick = () => {

        val = b.textContent.trim();

        render();

        close(true);

        change(val);

      };

    });

    root.addEventListener('keydown', e => {

      if (e.key === 'Escape') {
        close(true);
      }

      if (
        [
          'ArrowDown',
          'ArrowUp',
          'Home',
          'End'
        ].includes(e.key)
      ) {

        e.preventDefault();

        if (!root.classList.contains('open')) {
          return open();
        }

        let i = bs.indexOf(
          document.activeElement
        );

        bs[
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? bs.length - 1
              : (
                  i +
                  (e.key === 'ArrowDown' ? 1 : -1) +
                  bs.length
                ) % bs.length
        ].focus();

      }

    });

    document.addEventListener(
      'pointerdown',
      e => {

        if (!root.contains(e.target)) {
          close();
        }

      }
    );

    root.addEventListener('focusout', e => {

      if (!root.contains(e.relatedTarget)) {
        close();
      }

    });

    render();

    close();

  }

  /* RECENT CONTACTS */

  const names = [

    'Robert',
    'Jacob',
    'Robin',
    'Stifen',
    'Hankya',
    'Kristin',
    'Murphy',
    'Courtne',
    'Martina',
    'Jusuna',
    'Alex',
    'Maya',
    'Elliot',
    'Noah'

  ];

  function renderContacts(period = 'Weekly') {

    const arr =
      period === 'Weekly'
        ? names
        : period === 'Today'
          ? names.slice(0, 6)
          : [...names].reverse();

    $('#contacts').innerHTML = arr.map((n, i) => `

      <button class="contact" data-name="${n}">

        <span
          class="avatar"
          style="--h:${i * 47 % 360}">

          ${n.slice(0, 2).toUpperCase()}

        </span>

        <span>

          <b>${n}</b>

          <small>
            •• ${String(3400 + i * 217).slice(-4)}
          </small>

        </span>

      </button>

    `).join('');

    $$('.contact').forEach(b => {

      b.onclick = () => show(
        b.dataset.name,
        'Demo recipient. No money is transferred.'
      );

    });

  }

  renderContacts();

  dropdown(

    '#recentFilter',

    ['Today', 'Weekly', 'Monthly'],

    'Weekly',

    renderContacts

  );

  /* HORIZONTAL CONTACT CAROUSEL */

  const contacts = $('#contacts');

  let drag = null;

  contacts.addEventListener(
    'pointerdown',
    e => {

      if (
        e.pointerType !== 'mouse' ||
        e.button !== 0
      ) return;

      drag = {

        x: e.clientX,

        start: contacts.scrollLeft,

        id: e.pointerId,

        moved: false

      };

    }
  );

  contacts.addEventListener(
    'pointermove',
    e => {

      if (!drag) return;

      let dx = e.clientX - drag.x;

      if (
        Math.abs(dx) > 5 &&
        !drag.moved
      ) {

        drag.moved = true;

        contacts.setPointerCapture(drag.id);

      }

      if (drag.moved) {

        contacts.scrollLeft =
          drag.start - dx;

      }

    }
  );

  contacts.addEventListener('pointerup', () => {

    if (drag?.moved) {

      contacts.addEventListener(

        'click',

        e => {

          e.stopImmediatePropagation();

          e.preventDefault();

        },

        {
          capture: true,
          once: true
        }

      );

    }

    drag = null;

  });

  contacts.addEventListener(
    'pointercancel',
    () => drag = null
  );

  /* TRANSACTION DATABASE */

  const tx = [

    [
      'From Albert Flores',
      '10 Feb 2022 at 01:00 pm',
      12600,
      'receive',
      '#9276ef',
      76
    ],

    [
      'To Jerry Wilson',
      '9 Feb 2022 at 02:00 pm',
      -824,
      'send',
      '#477bf5',
      58
    ],

    [
      'Mailchimp Support',
      '8 Feb 2022 at 02:00 pm',
      -746,
      'mail',
      '#40c6e8',
      73
    ]

  ];

  let filter = 'All';

  function renderTx() {

    const q = $('#search')
      .value
      .toLowerCase();

    const rows = tx.filter(t =>

      t[0].toLowerCase().includes(q) &&

      (
        filter === 'All' ||

        (
          filter === 'Income'
            ? t[2] > 0
            : t[2] < 0
        )
      )

    );

    $('#transactions').innerHTML = rows.map(

      ([n, d, v, ic, c, w], i) => `

        <button
          class="tx"
          style="--accent:${c};--w:${w}%;--i:${i}"
          data-name="${n}">

          <span class="tx-icon">

            <i>${icon(ic)}</i>

          </span>

          <span class="tx-copy">

            <b>${n}</b>

            <small>${d}</small>

          </span>

          <span class="tx-track">

            <span></span>

          </span>

          <strong>

            ${v > 0 ? '+' : '−'}${money(Math.abs(v))}

          </strong>

        </button>

      `

    ).join('') ||

      '<p style="color:#aaa;font-size:12px">No matching transactions.</p>';

    $$('.tx').forEach(b => {

      b.onclick = () => show(

        b.dataset.name,

        'Fictional transaction · ' +
        b.querySelector('strong').textContent

      );

    });

  }

  $('#search').oninput = renderTx;

  dropdown(

    '#txFilter',

    ['All', 'Income', 'Expenses'],

    'All',

    v => {

      filter = v;

      renderTx();

    }

  );

  renderTx();

  /* INSIGHTS DATABASE */

  const datasets = {

    January: [
      32896,
      5547,
      [10, 40, 80, 30, 60]
    ],

    February: [
      28740,
      3210,
      [30, 55, 65, 40, 78]
    ],

    March: [
      35120,
      6230,
      [25, 60, 45, 85, 50]
    ]

  };

  let active = 2;

  /* GRADIENT BAR CHART */

  function renderBars(month = 'January') {

    const [value, delta, vals] =
      datasets[month];

    $('#insightValue').textContent =
      money(value);

    $('#insightCaption').textContent =
      '+' + money(delta) + ' last month';

    active = vals.indexOf(
      Math.max(...vals)
    );

    $('#bars').innerHTML = vals.map((v, i) => `

      <button

        class="bar ${i === active ? 'active' : ''}"

        style="--v:${Math.max(v, 18)}%;--i:${i}"

        aria-label="Sample ${i + 1}: ${v}%"

        aria-pressed="${i === active}">

        ${v}%

      </button>

    `).join('');

    $$('.bar').forEach((b, i) => {

      b.onclick = () => {

        active = i;

        $$('.bar').forEach((x, j) => {

          x.classList.toggle(
            'active',
            j === i
          );

          x.setAttribute(
            'aria-pressed',
            String(j === i)
          );

        });

      };

    });

  }

  renderBars();

  dropdown(

    '#monthFilter',

    Object.keys(datasets),

    'January',

    renderBars

  );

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

})();
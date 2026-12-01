(() => {

  'use strict';

  const $ = s =>
    document.querySelector(s);

  const $$ = s =>
    [...document.querySelectorAll(s)];

  /* SVG ICON LIBRARY */

  const icons = {

    grid:
      '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',

    card:
      '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18m-14 5h4"/>',

    payment:
      '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',

    investment:
      '<path d="M2 12h5l3-8 4 16 3-8h5"/>',

    transfer:
      '<path d="M3 7h17l-4-4m5 14H4l4 4"/>',

    search:
      '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',

    bell:
      '<path d="M18 8a6 6 0 0 0-12 0c0 6-3 7-3 9h18c0-2-3-3-3-9m-8 12h4"/>',

    close:
      '<path d="m6 6 12 12M18 6 6 18"/>',

    chevron:
      '<path d="m6 9 6 6 6-6"/>',

    ticket:
      '<path d="M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6zM12 7v3m0 4v3"/>',

    game:
      '<path d="M7 7h10c3 0 5 8 3 10-2 2-5-2-5-2H9s-3 4-5 2C2 15 4 7 7 7zM7 10v4m-2-2h4m7-1h.1m2 2h.1"/>',

    image:
      '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="2"/><path d="m4 17 5-5 4 4 3-4 5 5"/>',

    music:
      '<path d="M9 18V5l11-2v13M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="16" rx="3" ry="2"/>'

  };

  const icon = n => `

    <svg viewBox="0 0 24 24"
      aria-hidden="true">

      ${icons[n] || ''}

    </svg>

  `;

  const money = n =>
    new Intl.NumberFormat(
      'en-US',
      {
        style: 'currency',
        currency: 'USD'
      }
    ).format(n);

  /* TOAST ENGINE */

  let timer;

  function notify(s) {

    const t = $('#toast');

    t.textContent = s;

    t.hidden = false;

    clearTimeout(timer);

    timer = setTimeout(
      () => t.hidden = true,
      2800
    );

  }

  /* DIALOG ENGINE */

  const dialog = $('#dialog');

  function show(title, body) {

    $('#dialogTitle').textContent = title;

    $('#dialogBody').replaceChildren();

    if (typeof body === 'string') {

      const p = document.createElement('p');

      p.textContent = body;

      $('#dialogBody').append(p);

    } else {

      $('#dialogBody').append(body);

    }

    if (!dialog.open) {

      dialog.showModal();

    }

  }

  $('#close').onclick =
    () => dialog.close();

  dialog.addEventListener('click', e => {

    if (e.target === dialog) {

      const r = dialog.getBoundingClientRect();

      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      ) {

        dialog.close();

      }

    }

  });

  /* FORM DIALOG */

  function formDialog(title, label, cb) {

    const form =
      document.createElement('form');

    const l =
      document.createElement('label');

    l.textContent = label;

    const input =
      document.createElement('input');

    input.required = true;

    input.maxLength = 32;

    l.append(input);

    const b =
      document.createElement('button');

    b.className = 'confirm';

    b.textContent = 'Save';

    form.append(l, b);

    form.onsubmit = e => {

      e.preventDefault();

      const v = input.value.trim();

      if (!v) return;

      cb(v);

      dialog.close();

    };

    show(title, form);

    input.focus();

  }

  /* INITIALIZE ICONS */

  $$('[data-icon]').forEach(e => {

    e.innerHTML = icon(e.dataset.icon);

  });

  /* GLOBAL ACTIONS */

  document.addEventListener('click', e => {

    const b = e.target.closest(
      '[data-action]'
    );

    if (b) {

      notify(b.dataset.action);

    }

  });

  /* DARK / LIGHT MODE */

  $('#theme').onclick = () => {

    const light =
      $('#lb').classList.toggle('light');

    $('#theme').setAttribute(
      'aria-checked',
      String(!light)
    );

  };

  /* NOTIFICATIONS */

  $('#notifications').classList.add(
    'unread'
  );

  $('#notifications').onclick = () => {

    $('#notifications').classList.remove(
      'unread'
    );

    show(
      'Notifications',
      'You are all caught up. Demo account.'
    );

  };

  /* =====================================
     POCKET TRANSACTIONS
  ===================================== */

  const data = [

    [
      'Netflix Monthly',
      '28 Sept 2022',
      15,
      'ticket'
    ],

    [
      'Play Station 5',
      '27 Sept 2022',
      450,
      'game'
    ],

    [
      'Staycation',
      '31 Aug 2022',
      390,
      'image'
    ],

    [
      'Music subscription',
      '28 Aug 2022',
      12,
      'music'
    ]

  ];

  let active = 1;

  function renderTransactions(term = '') {

    const root = $('#transactions');

    root.replaceChildren();

    data.forEach(
      ([name, date, value, ic], i) => {

        if (
          !name.toLowerCase().includes(
            term.toLowerCase()
          )
        ) return;

        const b =
          document.createElement('button');

        b.className =
          'transaction' +
          (i === active ? ' active' : '');

        b.style.setProperty(
          '--index',
          i
        );

        b.innerHTML = `

          <span class="transaction-icon">

            ${icon(ic)}

          </span>

          <span class="transaction-copy">

            <b>${name}</b>

            <small>${date}</small>

          </span>

          <strong>−${money(value)}</strong>

        `;

        b.onclick = () => {

          active = i;

          renderTransactions(term);

          show(

            name,

            `${date} · −${money(value)}
             · Fictional transaction`

          );

        };

        root.append(b);

      }
    );

    if (!root.children.length) {

      const p =
        document.createElement('p');

      p.textContent =
        'No matching transactions.';

      root.append(p);

    }

  }

  renderTransactions();

  /* =====================================
     GLOBAL SEARCH
  ===================================== */

  $('#searchButton').onclick = () => {

    const wrap =
      document.createElement('div');

    const input =
      document.createElement('input');

    input.type = 'search';

    input.placeholder =
      'Search transactions';

    input.setAttribute(
      'aria-label',
      'Search transactions'
    );

    const result =
      document.createElement('p');

    result.textContent =
      'Type a merchant name to filter the list.';

    input.oninput = () => {

      renderTransactions(input.value);

      result.textContent =
        'Results updated in your pocket.';

    };

    const clear =
      document.createElement('button');

    clear.className = 'confirm';

    clear.textContent = 'Clear search';

    clear.onclick = () => {

      input.value = '';

      renderTransactions();

      dialog.close();

    };

    wrap.append(
      input,
      result,
      clear
    );

    show('Search', wrap);

    input.focus();

  };

})();
(() => {

  'use strict';

  const $ = s =>
    document.querySelector(s);

  const $$ = s =>
    [...document.querySelectorAll(s)];

  const app = $('#lb');

  if (!app || app.dataset.v2Ready) {
    return;
  }

  app.dataset.v2Ready = 'true';

  const motion = matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  /* ========================================
     01 — INTERACTIVE SURFACE REFLECTION
  ======================================== */

  $$('.metric, .balance').forEach(card => {

    let frame = 0;

    let x = 50;
    let y = 50;

    function render() {

      card.style.setProperty(
        '--mx',
        x + '%'
      );

      card.style.setProperty(
        '--my',
        y + '%'
      );

      card.style.setProperty(
        '--art-x',
        (x - 50) * .09 + 'px'
      );

      card.style.setProperty(
        '--art-y',
        (y - 50) * .09 + 'px'
      );

      frame = 0;

    }

    card.addEventListener(
      'pointerenter',
      e => {

        if (
          motion.matches ||
          e.pointerType === 'touch'
        ) return;

        card.style.setProperty(
          '--reflection',
          '1'
        );

      }
    );

    card.addEventListener(
      'pointermove',
      e => {

        if (
          motion.matches ||
          e.pointerType === 'touch'
        ) return;

        const r =
          card.getBoundingClientRect();

        x = Math.max(
          0,
          Math.min(
            100,
            (e.clientX - r.left) /
            r.width * 100
          )
        );

        y = Math.max(
          0,
          Math.min(
            100,
            (e.clientY - r.top) /
            r.height * 100
          )
        );

        if (!frame) {

          frame = requestAnimationFrame(
            render
          );

        }

      }
    );

    card.addEventListener(
      'pointerleave',
      () => {

        cancelAnimationFrame(frame);

        frame = 0;

        card.style.setProperty(
          '--reflection',
          '0'
        );

        card.style.setProperty(
          '--art-x',
          '0px'
        );

        card.style.setProperty(
          '--art-y',
          '0px'
        );

      }
    );

  });

  /* ========================================
     02 — POCKET CARD SHEEN
  ======================================== */

  const pocket = $('.balance');

  if (pocket) {

    const sheen =
      document.createElement('div');

    sheen.className = 'lb-card-sheen';

    sheen.setAttribute(
      'aria-hidden',
      'true'
    );

    pocket.prepend(sheen);

  }

  /* ========================================
     03 — MINI FINANCIAL VISUALIZATIONS
  ======================================== */

  const metricCharts = [

    `
      <svg
        class="lb-mini-chart"
        viewBox="0 0 90 40"
        aria-hidden="true">

        <path d="
          M2 34
          L13 29
          L25 31
          L37 19
          L49 23
          L62 14
          L73 16
          L88 3
        "/>

      </svg>
    `,

    `
      <svg
        class="lb-mini-chart"
        viewBox="0 0 90 40"
        aria-hidden="true">

        ${[12, 22, 15, 29, 22, 36, 26, 18]
          .map((height, i) => `

            <rect
              x="${i * 11 + 2}"
              y="${40 - height}"
              width="6"
              height="${height}"
              rx="2"
              style="--i:${i}"
            />

          `).join('')
        }

      </svg>
    `

  ];

  $$('.metric').forEach((card, i) => {

    if (!metricCharts[i]) return;

    if (
      card.querySelector('.lb-mini-chart')
    ) return;

    card.insertAdjacentHTML(
      'beforeend',
      metricCharts[i]
    );

  });

  /* ========================================
     04 — ANIMATED SIDEBAR INDICATOR
  ======================================== */

  const nav = $('#nav');

  if (nav) {

    const indicator =
      document.createElement('span');

    indicator.className =
      'lb-navigation-indicator';

    indicator.setAttribute(
      'aria-hidden',
      'true'
    );

    nav.prepend(indicator);

    function syncNavigation() {

      const active =
        nav.querySelector(
          '.nav-item.active'
        );

      if (!active) return;

      const r =
        active.getBoundingClientRect();

      const parent =
        nav.getBoundingClientRect();

      indicator.style.setProperty(
        '--nav-y',
        r.top - parent.top + 'px'
      );

      indicator.style.setProperty(
        '--nav-height',
        r.height + 'px'
      );

    }

    let frame = 0;

    function scheduleNavigation() {

      if (frame) return;

      frame = requestAnimationFrame(() => {

        syncNavigation();

        frame = 0;

      });

    }

    nav.addEventListener(
      'click',
      scheduleNavigation
    );

    const subnav = $('#cardSubnav');

    subnav?.addEventListener(
      'transitionend',
      scheduleNavigation
    );

    if ('ResizeObserver' in window) {

      const observer =
        new ResizeObserver(
          scheduleNavigation
        );

      observer.observe(nav);

      nav.querySelectorAll(
        '.nav-item, .subnav'
      ).forEach(el => {

        observer.observe(el);

      });

    }

    window.addEventListener(
      'resize',
      scheduleNavigation
    );

    if (document.fonts?.ready) {

      document.fonts.ready.then(
        scheduleNavigation
      );

    }

    scheduleNavigation();

  }

  /* ========================================
     05 — TRANSACTION ENTRY ENGINE
  ======================================== */

  const transactionList =
    $('#transactions');

  function animateRows() {

    $$('.transaction').forEach(
      (row, index) => {

        row.style.setProperty(
          '--index',
          Math.min(index, 6)
        );

        row.classList.add(
          'lb-row-enter'
        );

      }
    );

  }

  if (transactionList) {

    const observer =
      new MutationObserver(
        animateRows
      );

    observer.observe(
      transactionList,
      {
        childList: true
      }
    );

    animateRows();

  }

  /* ========================================
     06 — ANIMATED FINANCIAL VALUES
  ======================================== */

  const formatter =
    new Intl.NumberFormat(
      'en-US',
      {
        style: 'currency',
        currency: 'USD'
      }
    );

  function animateValue(element) {

    if (
      motion.matches ||
      element.dataset.animated
    ) return;

    const original =
      element.textContent.trim();

    const target = Number(
      original.replace(/[^0-9.]/g, '')
    );

    if (!Number.isFinite(target)) return;

    element.dataset.animated = 'true';

    const duration = 1050;

    let started = null;

    function step(now) {

      if (started === null) {
        started = now;
      }

      const progress = Math.min(
        1,
        (now - started) / duration
      );

      const eased =
        1 - Math.pow(1 - progress, 4);

      element.textContent =
        formatter.format(
          target * eased
        );

      if (progress < 1) {

        requestAnimationFrame(step);

      } else {

        element.textContent = original;

      }

    }

    requestAnimationFrame(step);

  }

  const values = $$(
    '.metric strong, .balance-top strong'
  );

  if ('IntersectionObserver' in window) {

    const observer =
      new IntersectionObserver(
        entries => {

          entries.forEach(entry => {

            if (!entry.isIntersecting) {
              return;
            }

            animateValue(entry.target);

            observer.unobserve(
              entry.target
            );

          });

        },
        {
          threshold: .45
        }
      );

    values.forEach(el => {

      observer.observe(el);

    });

  } else {

    values.forEach(animateValue);

  }

})();
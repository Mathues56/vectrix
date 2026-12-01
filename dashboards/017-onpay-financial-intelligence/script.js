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

  $$('[data-icon]').forEach(el => {

    el.innerHTML = icon(el.dataset.icon);

  });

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

        $('.upcoming').scrollIntoView({
          behavior: reduced() ? 'auto' : 'smooth',
          block: 'nearest'
        });

      } else if (
        b.dataset.section === 'Statistics'
      ) {

        $('.spending').scrollIntoView({
          behavior: reduced() ? 'auto' : 'smooth',
          block: 'nearest'
        });

      } else if (
        b.dataset.section === 'Overview'
      ) {

        $('#overview').scrollIntoView({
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

  $('#notifications').onclick = () => {

    $('#notifications').classList.add('read');

    notify('No new notifications · Demo');

  };

  document.addEventListener('click', e => {

    const b = e.target.closest('[data-notice]');

    if (b) {
      notify(b.dataset.notice);
    }

  });

  /* CUSTOM DROPDOWN ENGINE */

  function dropdown(
    id,
    options,
    initial,
    onChange
  ) {

    const root = $(id);

    let value = initial;
    let open = false;
    let index = 0;

    root.innerHTML = `

      <button
        type="button"
        class="drop-trigger"
        aria-haspopup="listbox"
        aria-expanded="false"
        aria-controls="${root.id}-menu">

        <span></span>

        ${icon('chevron')}

      </button>

      <div
        class="drop-menu"
        id="${root.id}-menu"
        role="listbox"
        aria-label="${root.id}"
        aria-hidden="true">
      </div>

    `;

    const trigger = root.querySelector('button');

    const menu = root.querySelector('.drop-menu');

    menu.innerHTML = options.map(o => `

      <button
        type="button"
        class="drop-option"
        role="option"
        tabindex="-1"
        aria-selected="false">

        <span>${o}</span>

        ${icon('check')}

      </button>

    `).join('');

    const buttons = [...menu.children];

    function render() {

      trigger.querySelector('span').textContent =
        value;

      buttons.forEach((b, i) => {

        b.setAttribute(
          'aria-selected',
          String(options[i] === value)
        );

      });

    }

    function close(focus = false) {

      open = false;

      root.classList.remove('open');

      trigger.setAttribute(
        'aria-expanded',
        'false'
      );

      menu.setAttribute(
        'aria-hidden',
        'true'
      );

      buttons.forEach(b => {

        b.tabIndex = -1;

      });

      if (focus) {
        trigger.focus();
      }

    }

    function show() {

      document.querySelectorAll(
        '.dropdown.open'
      ).forEach(x => {

        x.dispatchEvent(
          new Event('close-dropdown')
        );

      });

      open = true;

      root.classList.add('open');

      trigger.setAttribute(
        'aria-expanded',
        'true'
      );

      menu.setAttribute(
        'aria-hidden',
        'false'
      );

      index = options.indexOf(value);

      buttons[index].tabIndex = 0;

      buttons[index].focus();

    }

    function choose(i) {

      value = options[i];

      render();

      close(true);

      onChange(value);

    }

    trigger.onclick = () => {

      open ? close(true) : show();

    };

    buttons.forEach((b, i) => {

      b.onclick = () => choose(i);

      b.onfocus = () => {

        index = i;

        buttons.forEach((x, j) => {

          x.tabIndex = j === i ? 0 : -1;

        });

      };

    });

    root.addEventListener(
      'close-dropdown',
      () => close()
    );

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

    root.addEventListener('keydown', e => {

      if (e.key === 'Escape' && open) {

        e.preventDefault();

        close(true);

      } else if (
        [
          'ArrowDown',
          'ArrowUp',
          'Home',
          'End'
        ].includes(e.key)
      ) {

        e.preventDefault();

        if (!open) {

          show();

          return;

        }

        index =
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? options.length - 1
              : (
                  index +
                  (e.key === 'ArrowDown' ? 1 : -1) +
                  options.length
                ) % options.length;

        buttons[index].focus();

      }

    });

    render();

    close();

  }

  dropdown(
    '#language',
    ['EN', 'PT', 'ES'],
    'EN',
    v => notify(v + ' · Language preview')
  );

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

  /* TRANSACTION DATABASE */

  const transactions = [

    {
      name: 'Taxi Trips',
      date: '03 Aug 2022, 15:43',
      stamp: 202208031543,
      amount: 56.5,
      ic: 'taxi'
    },

    {
      name: 'Public Transport',
      date: '01 Aug 2022, 12:58',
      stamp: 202208011258,
      amount: 2.5,
      ic: 'bus'
    },

    {
      name: 'Plane Tickets',
      date: '28 Jul 2022, 21:40',
      stamp: 202207282140,
      amount: 70,
      ic: 'plane'
    },

    {
      name: 'Gas Station',
      date: '28 Jul 2022, 09:28',
      stamp: 202207280928,
      amount: 30.75,
      ic: 'fuel'
    },

    {
      name: 'Gym',
      date: '26 Jul 2022, 18:25',
      stamp: 202207261825,
      amount: 100,
      ic: 'gym'
    }

  ];

  let order = 'Sort by';

  /* TRANSACTION RENDER ENGINE */

  function renderTransactions() {

    const term = $('#search')
      .value
      .trim()
      .toLowerCase();

    let rows = transactions.filter(t => {

      return (
        t.name + ' ' +
        t.date + ' ' +
        money(t.amount)
      ).toLowerCase().includes(term);

    });

    if (order === 'Highest amount') {

      rows.sort((a, b) => b.amount - a.amount);

    } else if (order === 'Lowest amount') {

      rows.sort((a, b) => a.amount - b.amount);

    } else {

      rows.sort((a, b) => b.stamp - a.stamp);

    }

    $('#transactionList').innerHTML = rows.map(t => `

      <article class="transaction-row">

        <i>${icon(t.ic)}</i>

        <strong>${t.name}</strong>

        <time>${t.date}</time>

        <b>${money(t.amount)}</b>

        <button
          class="row-more"
          data-transaction="${transactions.indexOf(t)}"
          aria-label="Details: ${t.name}">

          ${icon('more')}

        </button>

      </article>

    `).join('');

    $('#empty').hidden = rows.length > 0;

    $$('[data-transaction]').forEach(b => {

      b.onclick = () => {

        const t = transactions[
          Number(b.dataset.transaction)
        ];

        $('#detailTitle').textContent =
          t.name;

        $('#detailBody').innerHTML = `

          <p>
            <span>Amount</span>
            <strong>${money(t.amount)}</strong>
          </p>

          <p>
            <span>Date</span>
            <strong>${t.date}</strong>
          </p>

          <p>
            Illustrative transaction · No real payment
          </p>

        `;

        $('#detailDialog').showModal();

      };

    });

  }

  $('#search').oninput = renderTransactions;

  dropdown(

    '#sort',

    [
      'Sort by',
      'Most recent',
      'Highest amount',
      'Lowest amount'
    ],

    'Sort by',

    v => {

      order = v;

      renderTransactions();

    }

  );

  $('#closeDialog').onclick =
    $('#doneDialog').onclick =
      () => $('#detailDialog').close();

  renderTransactions();

  /* CHART DATA */

  const periods = {

    Week: {

      labels: [
        'Sun', 'Mon', 'Tue',
        'Wed', 'Thu', 'Fri', 'Sat'
      ],

      values: [
        205, 122, 259.75,
        65, 137, 59, 102
      ]

    },

    Month: {

      labels: [
        '1', '5', '10',
        '15', '20', '25', '30'
      ],

      values: [
        112, 181, 240,
        162, 228, 131, 198
      ]

    },

    Year: {

      labels: [
        'Jan', 'Mar', 'May',
        'Jul', 'Sep', 'Nov', 'Dec'
      ],

      values: [
        90, 155, 123,
        210, 172, 250, 215
      ]

    }

  };

  let period = 'Week';

  let selected = 2;

  let points = [];

  const plot = $('#plot');

  /* SMOOTH SVG CURVE ENGINE */

  function chartPath(p) {

    let d = `M${p[0].x},${p[0].y}`;

    for (let i = 0; i < p.length - 1; i++) {

      const a = p[i];

      const b = p[i + 1];

      const m = (a.x + b.x) / 2;

      d += `
        C${m},${a.y}
         ${m},${b.y}
         ${b.x},${b.y}
      `;

    }

    return d;

  }

  /* INTERACTIVE CHART TOOLTIP */

  function selectPoint(i) {

    selected = Math.max(
      0,
      Math.min(points.length - 1, i)
    );

    const p = points[selected];

    const value =
      periods[period].values[selected];

    $('#markerBar').setAttribute(
      'x',
      p.x - 7
    );

    $('#markerBar').setAttribute(
      'y',
      p.y
    );

    $('#markerBar').setAttribute(
      'height',
      150 - p.y
    );

    $('#chartPoint').setAttribute(
      'cx',
      p.x
    );

    $('#chartPoint').setAttribute(
      'cy',
      p.y
    );

    const t = $('#chartTooltip');

    t.textContent = money(value);

    t.style.left = Math.min(
      91,
      Math.max(9, p.x / 280 * 100)
    ) + '%';

    t.style.top =
      p.y / 150 * 100 + '%';

    const v = $('#spendValue');

    if (v.textContent !== money(value)) {

      v.textContent = money(value);

      v.classList.remove('change');

      void v.offsetWidth;

      v.classList.add('change');

    }

    $$('#chartLabels button').forEach((b, j) => {

      b.classList.toggle(
        'active',
        j === selected
      );

      b.setAttribute(
        'aria-pressed',
        String(j === selected)
      );

    });

    plot.setAttribute(

      'aria-label',

      `Demo spending ${
        periods[period].labels[selected]
      }: ${money(value)}. Use arrow keys to explore.`

    );

  }

  /* CHART RENDER */

  function renderChart() {

    const data = periods[period];

    points = data.values.map((v, i) => ({

      x: 5 + i * 270 / (data.values.length - 1),

      y: 150 - v / 300 * 150

    }));

    const line = $('#chartLine');

    line.setAttribute(
      'd',
      chartPath(points)
    );

    line.style.animation = 'none';

    void line.getBoundingClientRect();

    line.style.animation = '';

    $('#chartLabels').innerHTML =
      data.labels.map((s, i) => `

        <button
          aria-label="${s}"
          aria-pressed="false"
          data-point="${i}">

          ${s}

        </button>

      `).join('');

    $$('#chartLabels button').forEach(b => {

      b.onclick = () => {

        selectPoint(Number(b.dataset.point));

      };

    });

    selectPoint(selected);

  }

  /* PERIOD FILTER */

  dropdown(

    '#period',

    ['Week', 'Month', 'Year'],

    'Week',

    v => {

      period = v;

      selected = 2;

      renderChart();

    }

  );

  /* POINTER INTERACTIONS */

  plot.addEventListener('pointermove', e => {

    if (e.pointerType === 'touch') return;

    const r = plot.getBoundingClientRect();

    selectPoint(
      Math.round(
        (e.clientX - r.left) /
        r.width *
        (points.length - 1)
      )
    );

  });

  plot.addEventListener('click', e => {

    const r = plot.getBoundingClientRect();

    selectPoint(
      Math.round(
        (e.clientX - r.left) /
        r.width *
        (points.length - 1)
      )
    );

  });

  plot.addEventListener('keydown', e => {

    if (
      ['ArrowLeft', 'ArrowRight'].includes(e.key)
    ) {

      e.preventDefault();

      selectPoint(
        selected +
        (e.key === 'ArrowRight' ? 1 : -1)
      );

    }

  });

  renderChart();

})();

/* =========================================
   ONPAY V2
   PREMIUM MOTION ENGINE
========================================= */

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

  /* =====================================
     03 — PAYMENT CARD INDICATOR
  ===================================== */

  const arrowIcon = `
    <svg viewBox="0 0 24 24"
      aria-hidden="true">
      <path d="M6 18L18 6M8 6H18V16"/>
    </svg>
  `;

  $$('.payment').forEach(card => {

    if (
      card.querySelector(
        '.payment-indicator'
      )
    ) return;

    const indicator =
      document.createElement('span');

    indicator.className =
      'payment-indicator';

    indicator.setAttribute(
      'aria-hidden',
      'true'
    );

    indicator.innerHTML = arrowIcon;

    card.append(indicator);

  });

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

  /* =====================================
     05 — TRANSACTION ENTRY ANIMATION
  ===================================== */

  const transactionList =
    $('#transactionList');

  function animateTransactions() {

    const rows =
      $$('.transaction-row');

    rows.forEach((row, index) => {

      row.style.setProperty(
        '--row-index',
        Math.min(index, 8)
      );

      row.classList.add(
        'op-enter'
      );

    });

  }

  if (transactionList) {

    const observer =
      new MutationObserver(
        animateTransactions
      );

    observer.observe(
      transactionList,
      {
        childList: true
      }
    );

    animateTransactions();

  }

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
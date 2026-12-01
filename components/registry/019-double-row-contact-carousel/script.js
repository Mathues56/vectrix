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
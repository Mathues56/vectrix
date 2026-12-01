(() => {

  const $ = s => document.querySelector(s);

  const $$ = s => [
    ...document.querySelectorAll(s)
  ];

  const app = $('#geniq');

  const icons = {

    search:
      '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',

    bell:
      '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',

    sun:
      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',

    moon:
      '<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',

    chevron:
      '<path d="m6 9 6 6 6-6"/>',

    calendar:
      '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',

    plus:
      '<path d="M12 5v14M5 12h14"/>',

    compare:
      '<path d="m8 6-5 6 5 6M16 6l5 6-5 6"/>',

    grid:
      '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',

    "zoom-in":
      '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5M7 10h6m-3-3v6"/>',

    "zoom-out":
      '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5M7 10h6"/>',

    expand:
      '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6m0 6 7-7"/>',

    image:
      '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="2"/><path d="m3 17 6-5 4 4 4-6 4 5"/>'

  };

  function icon(name) {

    return `
      <svg viewBox="0 0 24 24"
        aria-hidden="true">
        ${icons[name] || ''}
      </svg>
    `;

  }

  $$('[data-icon]').forEach(el => {

    el.innerHTML = icon(el.dataset.icon);

  });

  /* NOTIFICATIONS */

  let toastTimer;

  function notify(message) {

    const toast = $('#toast');

    toast.textContent = message;
    toast.hidden = false;

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

      toast.hidden = true;

    }, 3000);

  }


  /* THEME */

  $('#light').onclick = () => {

    app.classList.remove('dark');

  };

  $('#dark').onclick = () => {

    app.classList.add('dark');

  };

  /* NAVIGATION */

  const navigation = [
    'Dashboard',
    'Appointments',
    'Care Team',
    'Vitals',
    'Records',
    'Programs',
    'Ask AI'
  ];

  $('#navigation').innerHTML =
    navigation.map((item, i) => `

      <button
        class="${i === 0 ? 'active' : ''}"
        aria-pressed="${i === 0}">

        ${i === 0
          ? '<i data-icon="grid"></i>'
          : ''}

        ${item}

      </button>

    `).join('');

  $$('[data-icon]').forEach(el => {

    el.innerHTML = icon(el.dataset.icon);

  });

  $$('#navigation button').forEach(button => {

    button.onclick = () => {

      $$('#navigation button').forEach(b => {

        b.classList.toggle(
          'active',
          b === button
        );

        b.setAttribute(
          'aria-pressed',
          String(b === button)
        );

      });

      const name = button.textContent.trim();

      if (name === 'Vitals') {

        $('.vitals')?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest'
        });

      } else if (name !== 'Dashboard') {

        notify(name + ' · Interface preview');

      }

    };

  });

  /* GLOBAL FEEDBACK */

  document.addEventListener('click', e => {

    const button = e.target.closest(
      '[data-message]'
    );

    if (button) {

      notify(button.dataset.message);

    }

  });

})();
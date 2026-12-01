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

  /* SLEEP GRAPH */

  const sleepData = [

    [12, 20],
    [22, 25],
    [32, 22],
    [42, 30],
    [20, 20],
    [43, 25],
    [50, 24],
    [35, 29],
    [29, 25],
    [18, 23],
    [28, 25]

  ];

  $('#sleepChart').innerHTML =
    sleepData.map(([top, height], i) => `

      <div class="sleep-bar">

        <span style="
          --top:${top}%;
          --height:${height}%;
          --i:${i}
        "></span>

      </div>

    `).join('');

  /* DEMONSTRATION VITAL DATA */

  const vitalData = {

    Today: [72, 98, '7h 42m', '6,480'],

    Yesterday: [74, 97, '7h 18m', '5,920'],

    'Last 7 days': [71, 98, '7h 35m', '7,104']

  };

  $('#vitalPeriod').onchange = e => {

    const [heart, oxygen, sleep, steps] =
      vitalData[e.target.value];

    if ($('#heartValue')) $('#heartValue').textContent = heart;

    if ($('#oxygenValue')) $('#oxygenValue').textContent = oxygen + '%';

    if ($('#oxygenBar')) $('#oxygenBar').style.width = oxygen + '%';

    if ($('#sleepValue')) $('#sleepValue').textContent = sleep;

    if ($('#stepValue')) $('#stepValue').textContent = steps;

  };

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
(() => {

  const $ = s => document.querySelector(s);

  const $$ = s => [
    ...document.querySelectorAll(s)
  ];

  const chevron = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m7 10 5 5 5-5"/>
    </svg>
  `;

  const check = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5 12 4 4L19 6"/>
    </svg>
  `;

  const arrow = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 18 18 6M8 6h10v10"/>
    </svg>
  `;

  /* CUSTOM SELECT COMPONENT */

  function createFilter(select) {

    if (!select || select.dataset.enhanced) {
      return;
    }

    select.dataset.enhanced = 'true';

    const wrapper = document.createElement('div');

    wrapper.className = 'gq-filter';

    const trigger = document.createElement('button');

    trigger.type = 'button';

    trigger.className = 'gq-filter-trigger';

    trigger.setAttribute(
      'aria-haspopup',
      'listbox'
    );

    trigger.setAttribute(
      'aria-expanded',
      'false'
    );

    const menu = document.createElement('div');

    menu.className = 'gq-filter-menu';

    menu.id = select.id + '-custom-menu';

    menu.setAttribute('role', 'listbox');

    menu.setAttribute(
      'aria-label',
      select.getAttribute('aria-label') || 'Period'
    );

    trigger.setAttribute(
      'aria-controls',
      menu.id
    );

    menu.innerHTML = `
      <div class="gq-filter-caption">
        Select period
      </div>
    `;

    const options = [];

    let selectedIndex = select.selectedIndex;

    let opened = false;

    function render() {

      trigger.innerHTML = `
        <span></span>
        ${chevron}
      `;

      trigger.querySelector('span').textContent =
        select.options[select.selectedIndex].text;

      options.forEach((option, index) => {

        option.setAttribute(
          'aria-selected',
          String(index === select.selectedIndex)
        );

      });

    }

    function close(returnFocus = false) {

      opened = false;

      wrapper.classList.remove('is-open');

      trigger.setAttribute(
        'aria-expanded',
        'false'
      );

      menu.setAttribute(
        'aria-hidden',
        'true'
      );

      options.forEach(option => {
        option.tabIndex = -1;
      });

      if (returnFocus) {
        trigger.focus();
      }

    }

    function open() {

      $$('.gq-filter.is-open').forEach(el => {

        if (el !== wrapper) {
          el.dispatchEvent(
            new CustomEvent('gq-close')
          );
        }

      });

      opened = true;

      selectedIndex = select.selectedIndex;

      wrapper.classList.add('is-open');

      trigger.setAttribute(
        'aria-expanded',
        'true'
      );

      menu.setAttribute(
        'aria-hidden',
        'false'
      );

      options.forEach(option => {
        option.tabIndex = 0;
      });

      options[selectedIndex]?.focus();

    }

    function choose(index) {

      select.selectedIndex = index;

      select.dispatchEvent(
        new Event('change', {
          bubbles: true
        })
      );

      render();

      close(true);

    }

    [...select.options].forEach((item, index) => {

      const option = document.createElement('button');

      option.type = 'button';

      option.className = 'gq-filter-option';

      option.setAttribute('role', 'option');

      option.tabIndex = -1;

      const label = document.createElement('span');

      label.textContent = item.text;

      option.append(label);

      option.insertAdjacentHTML(
        'beforeend',
        check
      );

      option.onclick = () => choose(index);

      option.onfocus = () => {
        selectedIndex = index;
      };

      options.push(option);

      menu.append(option);

    });

    trigger.onclick = () => {
      opened ? close() : open();
    };

    wrapper.addEventListener(
      'gq-close',
      () => close()
    );

    wrapper.addEventListener('keydown', e => {

      if (e.key === 'Escape') {

        e.preventDefault();

        close(true);

        return;

      }

      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp'
      ) {

        e.preventDefault();

        if (!opened) {
          open();
          return;
        }

        const direction =
          e.key === 'ArrowDown' ? 1 : -1;

        selectedIndex = (
          selectedIndex +
          direction +
          options.length
        ) % options.length;

        options[selectedIndex].focus();

      }

      if (e.key === 'Tab') {
        close();
      }

      if (opened && e.key === 'Home') {

        e.preventDefault();

        options[0].focus();

      }

      if (opened && e.key === 'End') {

        e.preventDefault();

        options[options.length - 1].focus();

      }

    });

    document.addEventListener(
      'pointerdown',
      e => {

        if (!wrapper.contains(e.target)) {
          close();
        }

      }
    );

    select.addEventListener(
      'change',
      render
    );

    wrapper.append(trigger, menu);
    select.insertAdjacentElement(
      'afterend',
      wrapper
    );

    select.hidden = true;

    select.style.display = 'none';

    render();

    close();

  }

  createFilter($('#vitalPeriod'));

  createFilter($('#chartPeriod'));

})();
(() => {

  const $ = s => document.querySelector(s);

  const $$ = s => [
    ...document.querySelectorAll(s)
  ];

  const chevron = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m7 10 5 5 5-5"/>
    </svg>
  `;

  const check = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5 12 4 4L19 6"/>
    </svg>
  `;

  const arrow = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 18 18 6M8 6h10v10"/>
    </svg>
  `;


  $('#vitalPeriod')?.addEventListener(
    'change',
    () => {

      $$('.vital-value').forEach(el => {

        el.classList.remove('gq-updating');

        void el.offsetWidth;

        el.classList.add('gq-updating');

      });

    }
  );

})();
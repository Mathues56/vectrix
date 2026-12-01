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

  /* ANATOMICAL VIEWER */

  const image = $('#brainImage');
  const stage = $('#stage');
  const viewer = $('#viewer');
  const placeholder = $('#placeholder');

  function imageReady() {

    image.hidden = false;
    placeholder.hidden = true;

  }

  function imageMissing() {

    image.hidden = true;
    placeholder.hidden = false;

  }

  image.addEventListener('load', imageReady);
  image.addEventListener('error', imageMissing);

  if (image.complete) {

    image.naturalWidth
      ? imageReady()
      : imageMissing();

  }

  let objectURL = null;

  $('#imageFile').onchange = e => {

    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {

      notify('Please choose an image.');
      return;

    }

    if (objectURL) {
      URL.revokeObjectURL(objectURL);
    }

    objectURL = URL.createObjectURL(file);

    image.src = objectURL;

    resetView();

  };

  const view = {
    zoom: 1,
    x: 0,
    y: 0
  };

  let drag = null;

  function renderView() {

    stage.style.setProperty(
      '--zoom',
      view.zoom
    );

    stage.style.setProperty(
      '--x',
      view.x + 'px'
    );

    stage.style.setProperty(
      '--y',
      view.y + 'px'
    );

    $('#zoomValue').textContent =
      Math.round(view.zoom * 100) + '%';

  }

  function changeZoom(amount) {

    view.zoom = Math.min(
      2.5,
      Math.max(.75, view.zoom + amount)
    );

    renderView();

  }

  function resetView() {

    view.zoom = 1;
    view.x = 0;
    view.y = 0;

    renderView();

  }

  $('#zoomIn').onclick = () => {

    changeZoom(.15);

  };

  $('#zoomOut').onclick = () => {

    changeZoom(-.15);

  };

  $('#resetView').onclick = resetView;

  stage.addEventListener('pointerdown', e => {

    if (
      image.hidden ||
      e.target.closest('label,button')
    ) return;

    drag = {
      x: e.clientX,
      y: e.clientY,
      startX: view.x,
      startY: view.y
    };

    stage.setPointerCapture(e.pointerId);

    stage.classList.add('dragging');

  });

  stage.addEventListener('pointermove', e => {

    if (!drag) return;

    const limitX = viewer.clientWidth * .6;
    const limitY = viewer.clientHeight * .6;

    view.x = Math.max(
      -limitX,
      Math.min(
        limitX,
        drag.startX + e.clientX - drag.x
      )
    );

    view.y = Math.max(
      -limitY,
      Math.min(
        limitY,
        drag.startY + e.clientY - drag.y
      )
    );

    renderView();

  });

  function stopDrag() {

    drag = null;
    stage.classList.remove('dragging');

  }

  stage.addEventListener('pointerup', stopDrag);

  stage.addEventListener(
    'pointercancel',
    stopDrag
  );

  stage.addEventListener(
    'lostpointercapture',
    stopDrag
  );

  viewer.addEventListener('wheel', e => {

    if (!e.ctrlKey) return;

    e.preventDefault();

    changeZoom(e.deltaY > 0 ? -.1 : .1);

  }, { passive: false });

  /* REGION SELECTOR */

  $$('#regions button').forEach(button => {

    button.onclick = () => {

      $$('#regions button').forEach(b => {

        b.classList.toggle(
          'active',
          b === button
        );

        b.setAttribute(
          'aria-pressed',
          String(b === button)
        );

      });

      const region = button.textContent.trim()
        || 'All regions';

      notify(
        region +
        ' · Anatomical interface preview'
      );

    };

  });

renderView();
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
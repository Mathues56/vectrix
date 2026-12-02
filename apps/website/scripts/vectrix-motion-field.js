(() => {
  "use strict";

  const canvas = document.querySelector("#vx-motion-field");
  const hero = document.querySelector(".vx-hero");

  if (!canvas || !hero) return;

  const ctx = canvas.getContext("2d");

  if (!ctx) return;

  const motion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  const pointer = {
    x: 0.5,
    y: 0.5,
    targetX: 0.5,
    targetY: 0.5
  };

  let width = 0;
  let height = 0;
  let frame = null;
  let time = 0;
  let previousTime = null;
  let visible = true;

  function resize() {
    const rect = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = rect.width;
    height = rect.height;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    draw();
  }

  function isLight() {
    return document.documentElement.dataset.theme === "light";
  }

  function drawField(side) {
    const mobile = width < 600;
    const count = mobile ? 20 : 42;
    const spacing = mobile ? 5 : 6;
    const light = isLight();

    const color = light
      ? "82, 123, 33"
      : "186, 252, 102";

    const opacity = light ? 0.18 : 0.32;

    for (let i = 0; i < count; i++) {
      ctx.beginPath();

      for (let x = 0; x <= width + 6; x += 6) {
        const u = x / Math.max(width, 1);
        const edge = side === 1 ? u : 1 - u;

        const base =
          height * 0.5 +
          side * (height * 0.23 + i * spacing);

        const wave =
          Math.sin(u * 5.5 + time + i * 0.036 + side) *
          height * 0.13 * edge;

        const secondaryWave =
          Math.cos(u * 9 - time * 0.65 + i * 0.06) *
          18 * edge;

        const cursorInfluence =
          (pointer.y - 0.5) * 42 * edge;

        const horizontalInfluence =
          (pointer.x - 0.5) *
          Math.sin(u * Math.PI) * 20;

        const y =
          base +
          wave +
          secondaryWave +
          cursorInfluence +
          horizontalInfluence;

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      const gradient = ctx.createLinearGradient(
        0, 0, width, 0
      );

      const strength =
        opacity * (1 - i / (count * 1.6));

      gradient.addColorStop(
        0,
        `rgba(${color}, ${side === -1 ? strength : 0})`
      );

      gradient.addColorStop(
        0.5,
        `rgba(${color}, 0.025)`
      );

      gradient.addColorStop(
        1,
        `rgba(${color}, ${side === 1 ? strength : 0})`
      );

      ctx.strokeStyle = gradient;
      ctx.lineWidth = mobile ? 0.6 : 0.75;
      ctx.stroke();
    }
  }

  function draw() {
    if (!width || !height) return;

    ctx.clearRect(0, 0, width, height);

    drawField(-1);
    drawField(1);
  }

  function animate(timestamp) {
    frame = null;

    if (document.hidden || !visible || motion.matches) {
      previousTime = null;
      return;
    }

    const delta = previousTime === null
      ? 0
      : Math.min(timestamp - previousTime, 50);

    previousTime = timestamp;

    time += delta * 0.00035;

    pointer.x +=
      (pointer.targetX - pointer.x) * 0.035;

    pointer.y +=
      (pointer.targetY - pointer.y) * 0.035;

    draw();

    frame = requestAnimationFrame(animate);
  }

  function stop() {
    if (frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    }

    previousTime = null;
  }

  function start() {
    if (
      frame !== null ||
      document.hidden ||
      !visible ||
      motion.matches
    ) return;

    frame = requestAnimationFrame(animate);
  }

  hero.addEventListener("pointermove", event => {
    if (motion.matches) return;

    const rect = hero.getBoundingClientRect();

    pointer.targetX =
      (event.clientX - rect.left) / rect.width;

    pointer.targetY =
      (event.clientY - rect.top) / rect.height;
  }, { passive: true });

  hero.addEventListener("pointerleave", () => {
    pointer.targetX = 0.5;
    pointer.targetY = 0.5;
  });

  document.addEventListener("visibilitychange", () => {
    document.hidden ? stop() : start();
  });

  motion.addEventListener("change", () => {
    stop();

    if (motion.matches) {
      pointer.x = 0.5;
      pointer.y = 0.5;
      draw();
    } else {
      start();
    }
  });

  new ResizeObserver(resize).observe(hero);

  new MutationObserver(draw).observe(
    document.documentElement,
    {
      attributes: true,
      attributeFilter: ["data-theme"]
    }
  );

  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;

    visible ? start() : stop();
  }).observe(hero);

  resize();
  start();
})();

/* ==========================================================================
   VECTRIX — navigation.js
   Sticky header state and the mobile sheet. Focus-trap aware.
   ========================================================================== */
(() => {
  "use strict";

  const header = document.getElementById("site-header");
  const trigger = document.getElementById("menu-trigger");
  const panel = document.getElementById("mobile-panel");

  if (!header) return;

  /* ---- Sticky border on scroll ---- */
  let scrolled = false;
  const onScroll = () => {
    const next = window.scrollY > 6;
    if (next !== scrolled) {
      scrolled = next;
      header.classList.toggle("is-scrolled", scrolled);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Mobile sheet ---- */
  if (!trigger || !panel) return;

  let lastFocus = null;

  function focusables() {
    return Array.from(
      panel.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
  }

  function open() {
    lastFocus = document.activeElement;
    panel.dataset.open = "true";
    panel.setAttribute("aria-hidden", "false");
    trigger.setAttribute("aria-expanded", "true");
    trigger.setAttribute("aria-label", "Close menu");
    document.body.style.overflow = "hidden";
    const first = focusables()[0];
    if (first) first.focus();
    document.addEventListener("keydown", onKeydown);
  }

  function close({ restore = true } = {}) {
    panel.dataset.open = "false";
    panel.setAttribute("aria-hidden", "true");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-label", "Open menu");
    document.body.style.overflow = "";
    document.removeEventListener("keydown", onKeydown);
    if (restore && lastFocus) lastFocus.focus();
  }

  function onKeydown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;

    const items = focusables();
    if (!items.length) return;

    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  trigger.addEventListener("click", () => {
    if (panel.dataset.open === "true") close();
    else open();
  });

  panel.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => close({ restore: false }));
  });

  const desktop = window.matchMedia("(min-width: 721px)");
  desktop.addEventListener("change", (event) => {
    if (event.matches && panel.dataset.open === "true") {
      close({ restore: false });
    }
  });
})();

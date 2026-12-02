/* ==========================================================================
   VECTRIX — theme.js
   Persists the color theme and keeps the meta theme-color in sync.
   ========================================================================== */
(() => {
  "use strict";

  const KEY = "vx-theme";
  const root = document.documentElement;

  function current() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function apply(theme) {
    root.setAttribute("data-theme", theme);

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "light" ? "#f8f9f5" : "#0b0d0a");
    }

    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        theme === "light" ? "true" : "false"
      );
      button.setAttribute(
        "aria-label",
        theme === "light" ? "Switch to dark theme" : "Switch to light theme"
      );
    });

    try {
      localStorage.setItem(KEY, theme);
    } catch (error) {
      /* storage may be unavailable; the in-memory theme still applies */
    }

    window.dispatchEvent(
      new CustomEvent("vx:themechange", { detail: { theme } })
    );
  }

  function toggle() {
    apply(current() === "light" ? "dark" : "light");
  }

  let stored = "dark";
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") stored = saved;
    else if (window.matchMedia("(prefers-color-scheme: light)").matches) {
      stored = "light";
    }
  } catch (error) {
    /* ignore */
  }

  apply(stored);

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-theme-toggle]");
    if (trigger) {
      event.preventDefault();
      toggle();
    }
  });

  // React to OS-level changes only when the user has not chosen explicitly.
  window.matchMedia("(prefers-color-scheme: light)").addEventListener
    ?.("change", (event) => {
      let explicit = null;
      try {
        explicit = localStorage.getItem(KEY);
      } catch (error) {}
      if (explicit !== "light" && explicit !== "dark") {
        apply(event.matches ? "light" : "dark");
      }
    });

  window.VXTheme = { apply, toggle, current };
})();

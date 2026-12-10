(() => {
  "use strict";

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];

  const ROOT = new URL("../../", location.href);

  const icons = {
    search: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z M3 12l9 5 9-5M3 16l9 5 9-5"/>',
    dashboard: '<rect x="3" y="3" width="8" height="11" rx="2"/><rect x="14" y="3" width="7" height="6" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="17" width="8" height="4" rx="1"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    chart: '<path d="M3 3v18h18M7 16v-5m5 5V7m5 9V4"/>',
    financial: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M7 15h4"/>',
    navigation: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M5 8h2M5 12h2"/>',
    controls: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
    motion: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    feedback: '<path d="M6 8a6 6 0 0 1 12 0c0 6 3 7 3 9H3c0-2 3-3 3-9M10 21h4"/>',
    data: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M10 3v18"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4M7 21h10"/>',
    mobile: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 18h4"/>',
    external: '<path d="M14 3h7v7M21 3l-9 9M10 3H3v18h18v-7"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
    github: '<path d="M9 19c-4 1-4-2-6-2m12 5v-4a3 3 0 0 0-1-2.5c3-.4 6-1.5 6-6A5 5 0 0 0 18.5 6a5 5 0 0 0-.2-4S17 2 14 4a15 15 0 0 0-5 0C6 2 4.7 2 4.7 2a5 5 0 0 0-.2 4A5 5 0 0 0 3 9.5c0 4.5 3 5.6 6 6A3 3 0 0 0 8 18v4"/>'
  };

  const icon = name =>
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    (icons[name] || icons.layers) + '</svg>';

  function initIcons(root = document) {
    root.querySelectorAll("[data-icon]").forEach(element => {
      element.innerHTML = icon(element.dataset.icon);
    });
  }

  initIcons();

  const state = {
    items: [],
    type: "component",
    category: "all",
    query: "",
    sort: "default",
    limit: 30,
    selected: null,
    tab: "preview"
  };

  const TYPES = ["component", "dashboard", "collection"];
  const TARGETS = ["preview", "css", "javascript"];

  function applyUrl(url) {
    const params = new URLSearchParams(url.search);

    const type = params.get("type");
    const category = params.get("category");
    const query = params.get("q");
    const item = params.get("item");
    const tab = params.get("tab");

    state.type = TYPES.includes(type) ? type : "component";
    state.category = category || "all";
    state.query = query || "";
    state.limit = 30;

    return {
      item: item || null,
      tab: TARGETS.includes(tab) ? tab : "preview"
    };
  }

  function writeUrl({ push = false } = {}) {
    if (restoring) return;

    const url = new URL(location.href);

    if (state.type !== "component") {
      url.searchParams.set("type", state.type);
    } else {
      url.searchParams.delete("type");
    }

    if (state.category && state.category !== "all") {
      url.searchParams.set("category", state.category);
    } else {
      url.searchParams.delete("category");
    }

    if (state.query) {
      url.searchParams.set("q", state.query);
    } else {
      url.searchParams.delete("q");
    }

    if (state.selected) {
      url.searchParams.set("item", state.selected.id);
      if (TARGETS.includes(state.tab) && state.tab !== "preview") {
        url.searchParams.set("tab", state.tab);
      } else {
        url.searchParams.delete("tab");
      }
    } else {
      url.searchParams.delete("item");
      url.searchParams.delete("tab");
    }

    const next = url.pathname + url.search + url.hash;

    if (next === location.pathname + location.search + location.hash) {
      return;
    }

    history[push ? "pushState" : "replaceState"]({ vx: true }, "", next);
  }

  let requestVersion = 0;
  let toastTimer;
  let restoring = false;

  function notify(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.hidden = true, 2600);
  }

  function label(value) {
    return String(value || "other")
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, letter => letter.toUpperCase());
  }

  function sourceUrl(path) {
    if (typeof path !== "string" || !path) {
      throw new Error("Source unavailable");
    }

    const url = new URL(path, ROOT);

    if (
      url.origin !== ROOT.origin ||
      !url.pathname.startsWith(ROOT.pathname)
    ) {
      throw new Error("Invalid source path");
    }

    return url.href;
  }

  function updateCategories() {
    const navigation = $("#categories");
    const mobile = $("#mobile-category");

    navigation.replaceChildren();
    mobile.replaceChildren();

    const counts = new Map();

    state.items
      .filter(item => item.type === state.type)
      .forEach(item => {
        const key = item.category || "other";
        counts.set(key, (counts.get(key) || 0) + 1);
      });

    const categories = [
      ["all", [...counts.values()].reduce((a,b) => a+b, 0)],
      ...[...counts.entries()].sort((a,b) => a[0].localeCompare(b[0]))
    ];

    categories.forEach(([category,count]) => {
      const button = document.createElement("button");
      const text = document.createElement("span");
      const number = document.createElement("small");

      text.textContent = category === "all"
        ? "All categories"
        : label(category);

      number.textContent = count;

      button.append(text,number);
      button.dataset.category = category;
      button.classList.toggle("active", state.category === category);
      button.setAttribute("aria-pressed", String(state.category === category));

      button.onclick = () => {
        state.category = category;
        state.limit = 30;
        updateCategories();
        render();
        writeUrl();
      };

      navigation.append(button);

      const option = document.createElement("option");
      option.value = category;
      option.textContent = text.textContent;
      mobile.append(option);
    });

    mobile.value = state.category;
  }

  function filteredItems() {
    const query = state.query.toLowerCase();

    const items = state.items.filter(item => {
      const searchText = [
        item.name,
        item.id,
        item.category
      ].join(" ").toLowerCase();

      return item.type === state.type &&
        (state.category === "all" || item.category === state.category) &&
        searchText.includes(query);
    });

    if (state.sort !== "default") {
      items.sort((a,b) => {
        const order = a.name.localeCompare(b.name);
        return state.sort === "reverse" ? -order : order;
      });
    }

    return items;
  }

  function componentCard(item,index) {
    const card = document.createElement("article");

    card.tabIndex = 0;
    card.setAttribute("role", "button");

    card.setAttribute(
      "aria-label",
      "Open " + item.name
    );

    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openComponent(item);
      }
    });

    card.className = "component-card";
    card.style.animationDelay = Math.min(index * 20,200) + "ms";

    const visual = document.createElement("div");
    visual.className = "card-visual";

    const id = document.createElement("span");
    id.className = "card-id";
    id.textContent = item.id;

    const symbol = document.createElement("div");
    symbol.className = "visual-symbol";
    symbol.dataset.icon =
      item.type === "dashboard" ? "dashboard" :
      item.type === "collection" ? "grid" :
      String(item.category).includes("chart") ? "chart" :
      item.category;

    visual.append(id);

    if (item.preview) {
      try {
        const frame = document.createElement("iframe");

        frame.className = "live-card-frame";
        frame.title = item.name + " preview";

        frame.setAttribute("sandbox", "allow-scripts");
        frame.setAttribute("loading", "lazy");
        frame.setAttribute("tabindex", "-1");
        frame.setAttribute("aria-hidden", "true");

        const stage = document.createElement("div");
        stage.className = "live-card-stage";

        frame.src = sourceUrl(item.preview);

        stage.append(frame);
        visual.append(stage);

        visual.classList.add("has-live-preview");

        function resizePreview() {
          const width = stage.clientWidth;
          const height = stage.clientHeight;

          if (!width || !height) return;

          const baseWidth = item.type === "dashboard"
            ? 1440
            : item.type === "collection"
              ? 1100
              : 600;

          const baseHeight = item.type === "dashboard"
            ? 900
            : item.type === "collection"
              ? 900
              : 400;

          const scale = Math.min(
            width / baseWidth,
            height / baseHeight
          );

          frame.style.width = baseWidth + "px";
          frame.style.height = baseHeight + "px";

          // The component's own layout depends on the iframe viewport.
          // Scaling is only visual, so the frame keeps the full design size.
          frame.style.transform =
            "translate(-50%, -50%) scale(" +
            scale + ")";
        }

        requestAnimationFrame(resizePreview);

        frame.addEventListener("load", resizePreview);

      } catch {
        visual.append(symbol);
      }
    } else {
      visual.append(symbol);
    }

    const info = document.createElement("div");
    info.className = "card-info";

    const text = document.createElement("div");
    const name = document.createElement("strong");
    const category = document.createElement("small");

    name.textContent = item.name;
    category.textContent = label(item.category);

    text.append(name,category);

    const arrow = document.createElement("span");
    arrow.dataset.icon = "arrow";

    info.append(text,arrow);
    card.append(visual,info);

    card.onclick = () => openComponent(item);

    initIcons(card);

    return card;
  }

  function render() {
    const items = filteredItems();
    const grid = $("#component-grid");

    grid.replaceChildren();

    items.slice(0,state.limit).forEach((item,index) => {
      grid.append(componentCard(item,index));
    });

    $("#result-count").textContent =
      Math.min(state.limit,items.length) +
      " of " + items.length + " entries";

    $("#empty").hidden = items.length !== 0;
    $("#load-more").hidden = items.length <= state.limit;
  }

  function changeType(type) {
    state.type = type;
    state.category = "all";
    state.limit = 30;

    $$("#library-navigation button").forEach(button => {
      const active = button.dataset.type === type;
      button.classList.toggle("active",active);
      button.setAttribute("aria-pressed",String(active));
    });

    $("#page-title").textContent = {
      component: "Components",
      dashboard: "Dashboards",
      collection: "Collections"
    }[type];

    updateCategories();
    render();
  }

  function openComponent(item, { fromUrl = false } = {}) {
    state.selected = item;

    $("#detail-title").textContent = item.name;
    $("#detail-category").textContent =
      "VECTRIX / " + label(item.category).toUpperCase();

    $("#detail-id").textContent = item.id;

    const description = $("#detail-description");

    if (description) {
      const text = typeof item.description === "string"
        ? item.description.trim()
        : "";

      description.textContent = text;
      description.hidden = text === "";
    }

    $("#validation-status").textContent =
      item.validation?.approved === true
        ? "Manifest marked approved"
        : "Technical validation pending";

    $("#live-preview").style.width = "100%";

    $$("#viewport-tabs button").forEach(button => {
      button.classList.toggle("active",button.dataset.width === "100%");
    });

    if (item.preview) {
      try {
        const url = sourceUrl(item.preview);

        $("#live-preview").src = url;
        $("#open-preview").href = url;
        $("#open-preview").hidden = false;
      } catch {
        $("#live-preview").src = "about:blank";
        $("#open-preview").hidden = true;
      }
    } else {
      $("#live-preview").src = "about:blank";
      $("#open-preview").hidden = true;
    }

    const sourceLink = $("#open-source");

    if (sourceLink) {
      try {
        const sourcePath = item.sources?.html;
        sourceLink.href = sourceUrl(sourcePath);
        sourceLink.hidden = false;
      } catch {
        sourceLink.hidden = true;
      }
    }

    setTab("preview");

    if (!$("#detail").open) {
      $("#detail").showModal();
    }

    if (!fromUrl) {
      writeUrl({ push: true });
    }
  }

  async function setTab(tab) {
    state.tab = tab;
    const version = ++requestVersion;
    $$("#detail-tabs button").forEach(button => {
      const active = button.dataset.tab === tab;
      button.classList.toggle("active",active);
      button.setAttribute("aria-pressed",String(active));
    });

    $("#preview-panel").hidden = tab !== "preview";
    $("#code-panel").hidden = tab === "preview";
    $("#copy-code").hidden = true;

    if (tab === "preview") return;

    const output = $("#source-code");
    output.textContent = "Loading source...";

    try {
      const path = state.selected?.sources?.[tab];
      const response = await fetch(sourceUrl(path));

      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }

      const code = await response.text();

      if (version !== requestVersion) return;

      output.textContent = code;
      $("#copy-code").hidden = false;

    } catch (error) {
      if (version !== requestVersion) return;
      output.textContent = "Source unavailable: " + error.message;
    }
  }

  $("#copy-code").onclick = async () => {
    try {
      await navigator.clipboard.writeText($("#source-code").textContent);
      notify("Source copied");
    } catch {
      notify("Clipboard unavailable");
    }
  };

  $$("#detail-tabs button").forEach(button => {
    button.onclick = () => {
      setTab(button.dataset.tab);
      writeUrl();
    };
  });

  $$("#viewport-tabs button").forEach(button => {
    button.onclick = () => {
      $("#live-preview").style.width = button.dataset.width;

      $$("#viewport-tabs button").forEach(other => {
        other.classList.toggle("active",other === button);
      });
    };
  });

  $("#close-detail").onclick = () => $("#detail").close();

  $("#detail").addEventListener("close", () => {
    requestVersion++;
    $("#live-preview").src = "about:blank";
    state.selected = null;
    state.tab = "preview";
    writeUrl();
  });

  $$("#library-navigation button").forEach(button => {
    button.onclick = () => {
      changeType(button.dataset.type);
      writeUrl();
    };
  });

  $("#search").oninput = event => {
    state.query = event.target.value.trim();
    state.limit = 30;
    render();
    writeUrl();
  };

  $("#sort").onchange = event => {
    state.sort = event.target.value;
    state.limit = 30;
    render();
  };

  $("#mobile-category").onchange = event => {
    state.category = event.target.value;
    state.limit = 30;
    updateCategories();
    render();
    writeUrl();
  };

  $("#load-more").onclick = () => {
    state.limit += 30;
    render();
  };

  $("#clear-filters").onclick = () => {
    state.query = "";
    state.category = "all";
    state.limit = 30;
    $("#search").value = "";
    updateCategories();
    render();
    writeUrl();
  };

  document.addEventListener("keydown",event => {
    if (
      event.key === "/" &&
      !$("#detail").open &&
      !["INPUT","TEXTAREA","SELECT"].includes(event.target.tagName)
    ) {
      event.preventDefault();
      $("#search").focus();
    }
  });

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("vectrix-theme",theme);
    } catch {}
  }

  $("#theme-toggle").onclick = () => {
    setTheme(
      document.documentElement.dataset.theme === "dark"
        ? "light" : "dark"
    );
  };

  try {
    const saved = localStorage.getItem("vectrix-theme");
    if (saved === "light" || saved === "dark") {
      setTheme(saved);
    }
  } catch {}

  async function initialize() {
    try {
      const response = await fetch("./catalog.json", {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error("Catalog HTTP " + response.status);
      }

      const catalog = await response.json();

      if (!Array.isArray(catalog.items)) {
        throw new Error("Invalid catalog");
      }

      state.items = catalog.items;

      ["component","dashboard","collection"].forEach(type => {
        $("#" + type + "-count").textContent =
          state.items.filter(item => item.type === type).length;
      });

      const linked = applyUrl(new URL(location.href));

      if (state.query) {
        $("#search").value = state.query;
      }

      changeType(state.type);

      const match = linked.item
        ? state.items.find(item => item.id === linked.item)
        : null;

      if (match) {
        openComponent(match, { fromUrl: true });
        setTab(linked.tab);
      }

      history.replaceState(
        { vx: true },
        "",
        location.href
      );

    } catch (error) {
      $("#result-count").textContent = "Catalog unavailable";
      notify(error.message);
      console.error(error);
    }
  }

  window.addEventListener("popstate", () => {
    restoring = true;

    try {
      const linked = applyUrl(new URL(location.href));

      if (state.query) {
        $("#search").value = state.query;
      } else {
        $("#search").value = "";
      }

      changeType(state.type);

      const match = linked.item
        ? state.items.find(item => item.id === linked.item)
        : null;

      if (match) {
        openComponent(match, { fromUrl: true });
        setTab(linked.tab);
      } else if ($("#detail").open) {
        $("#detail").close();
      }
    } finally {
      restoring = false;
    }
  });

  initialize();

})();

/* VECTRIX CUSTOM SORT CONTROL */

(() => {
  "use strict";

  const native = document.querySelector("#sort");

  if (!native) return;

  const root = document.createElement("div");
  root.className = "vx-select";

  const trigger = document.createElement("button");

  trigger.type = "button";
  trigger.className = "vx-select-trigger";

  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-label", "Sort components");
  trigger.setAttribute("aria-controls", "vx-sort-menu");

  const label = document.createElement("span");

  const chevron = document.createElement("span");
  chevron.className = "vx-chevron";

  chevron.innerHTML = `
    <svg width="15" height="15" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" stroke-width="1.7">
      <path d="m6 9 6 6 6-6"/>
    </svg>
  `;

  trigger.append(label, chevron);

  const menu = document.createElement("div");

  menu.id = "vx-sort-menu";
  menu.className = "vx-select-menu";
  menu.setAttribute("role", "listbox");
  menu.setAttribute("aria-label", "Sort components");
  menu.hidden = true;

  const heading = document.createElement("span");

  heading.className = "vx-select-caption";
  heading.textContent = "Sort components";
  heading.setAttribute("aria-hidden", "true");

  menu.append(heading);

  function closeMenu(restoreFocus = false) {
    menu.hidden = true;
    trigger.setAttribute("aria-expanded", "false");

    if (restoreFocus) trigger.focus();
  }

  function refresh() {

    label.textContent =
      native.options[native.selectedIndex].textContent;

    menu.querySelectorAll("[role=option]")
      .forEach(button => {

        const selected =
          button.dataset.value === native.value;

        button.setAttribute(
          "aria-selected",
          String(selected)
        );

        button.querySelector(".vx-option-check").hidden =
          !selected;

      });

  }

  [...native.options].forEach(option => {

    const button = document.createElement("button");

    button.type = "button";
    button.className = "vx-select-option";

    button.dataset.value = option.value;
    button.setAttribute("role", "option");

    const text = document.createElement("span");
    text.textContent = option.textContent;

    const check = document.createElement("span");
    check.className = "vx-option-check";

    check.innerHTML = `
      <svg width="15" height="15" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" stroke-width="2">
        <path d="m5 12 4 4L19 6"/>
      </svg>
    `;

    button.append(text, check);

    button.onclick = () => {

      native.value = option.value;

      native.dispatchEvent(
        new Event("change", { bubbles: true })
      );

      refresh();
      closeMenu(true);

    };

    menu.append(button);

  });

  function openMenu() {
    menu.hidden = false;
    trigger.setAttribute("aria-expanded", "true");

    const selected = menu.querySelector(
      '[aria-selected="true"]'
    );

    (selected || menu.querySelector("[role=option]"))?.focus();
  }

  trigger.onclick = () => {
    menu.hidden ? openMenu() : closeMenu();
  };

  trigger.onkeydown = event => {
    if (event.key === "ArrowDown" ||
        event.key === "ArrowUp") {

      event.preventDefault();
      openMenu();

    }
  };

  menu.addEventListener("keydown", event => {

    const buttons = [
      ...menu.querySelectorAll("[role=option]")
    ];

    const index = buttons.indexOf(document.activeElement);

    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      buttons[(index + 1) % buttons.length].focus();
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      buttons[
        (index - 1 + buttons.length) % buttons.length
      ].focus();
    }

    if (event.key === "Home") {
      event.preventDefault();
      buttons[0].focus();
    }

    if (event.key === "End") {
      event.preventDefault();
      buttons[buttons.length - 1].focus();
    }

  });

  document.addEventListener("pointerdown", event => {
    if (!root.contains(event.target)) closeMenu();
  });

  root.addEventListener("focusout", event => {
    if (!root.contains(event.relatedTarget)) closeMenu();
  });

  native.addEventListener("change", refresh);

  native.hidden = true;

  root.append(trigger, menu);
  native.after(root);

  refresh();

})();

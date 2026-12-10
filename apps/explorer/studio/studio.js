(() => {
  "use strict";

  const $ = s => document.querySelector(s);

  const detail = $("#detail");
  const toolbar = $(".detail-toolbar");
  const preview = $("#preview-panel");
  const codePanel = $("#code-panel");
  const code = $("#source-code");

  if (!detail || !toolbar || !preview || !codePanel || !code) {
    return;
  }

  if ($("#vx-studio-actions")) return;

  let split = false;
  let sourceReady = false;

  const body = document.createElement("div");
  body.className = "vx-studio-body";

  preview.before(body);
  body.append(preview, codePanel);

  const pre = code.parentElement;

  const scroll = document.createElement("div");
  scroll.className = "vx-code-scroll";

  const numbers = document.createElement("div");
  numbers.className = "vx-line-numbers";
  numbers.setAttribute("aria-hidden", "true");

  pre.before(scroll);
  scroll.append(numbers, pre);

  const header = document.createElement("div");
  header.className = "vx-code-header";

  const identity = document.createElement("div");
  identity.className = "vx-file-identity";

  const dot = document.createElement("span");
  dot.className = "vx-language-dot";

  const filename = document.createElement("span");
  const metadata = document.createElement("span");

  identity.append(dot, filename);
  header.append(identity, metadata);

  codePanel.prepend(header);

  const actions = document.createElement("div");

  actions.id = "vx-studio-actions";
  actions.className = "vx-studio-actions";

  toolbar.append(actions);

  const paths = {
    split: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/>',
    expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    archive: '<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v13h14V8M9 12h6"/>'
  };

  function action(name, icon, handler) {

    const button = document.createElement("button");

    button.type = "button";
    button.className = "vx-studio-action";

    button.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      paths[icon] +
      '</svg>';

    const label = document.createElement("span");
    label.textContent = name;

    button.append(label);
    button.onclick = handler;
    actions.append(button);

    return button;
  }

  function language() {

    return $("#detail-tabs button.active")?.dataset.tab
      || "preview";
  }

  function fileName() {

    return {
      html: "index.html",
      css: "styles.css",
      javascript: "script.js"
    }[language()] || "";
  }

  function updateLayout() {

    const active = split && language() !== "preview";

    body.classList.toggle("vx-split", active);

    splitButton.classList.toggle("active", split);

    splitButton.setAttribute(
      "aria-pressed",
      String(split)
    );

    if (active) {
      preview.hidden = false;
      codePanel.hidden = false;
    }
  }

  const splitButton = action(
    "Split",
    "split",
    () => {

      split = !split;

      if (split && language() === "preview") {

        $("#detail-tabs button[data-tab=html]").click();

      } else {

        preview.hidden = language() !== "preview";
        updateLayout();
      }
    }
  );

  const expandButton = action(
    "Expand",
    "expand",
    () => {

      const active = detail.classList.toggle("vx-expanded");

      expandButton.classList.toggle("active", active);

      expandButton.setAttribute(
        "aria-pressed",
        String(active)
      );
    }
  );

  function downloadBlob(blob, name) {

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = name;

    document.body.append(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  const downloadButton = action(
    "Download",
    "download",
    () => {

      if (!sourceReady || language() === "preview") return;

      downloadBlob(
        new Blob(
          [code.textContent],
          { type: "text/plain;charset=utf-8" }
        ),
        fileName()
      );
    }
  );

  const archiveButton = action(
    "ZIP",
    "archive",
    async () => {

      const id = $("#detail-id").textContent;
      const status = $("#validation-status");

      archiveButton.disabled = true;

      try {

        const response = await fetch("./studio/archives.json");

        if (!response.ok) {
          throw new Error("Archive index unavailable");
        }

        const archives = await response.json();
        const entry = archives[id];

        if (!entry) {
          throw new Error("Archive unavailable");
        }

        const url = new URL(entry, location.href);
        const base = new URL("./archives/", location.href);

        if (
          url.origin !== base.origin ||
          !url.pathname.startsWith(base.pathname)
        ) {
          throw new Error("Invalid archive path");
        }

        const archive = await fetch(url);

        if (!archive.ok) {
          throw new Error("Download unavailable");
        }

        downloadBlob(
          await archive.blob(),
          id.replace(/[^a-zA-Z0-9_-]/g, "-") + ".zip"
        );

      } catch (error) {

        status.textContent = error.message;

      } finally {

        archiveButton.disabled = false;
      }
    }
  );

  archiveButton.hidden = true;

  fetch("./studio/archives.json", { cache: "no-store" })
    .then(response => {
      if (!response.ok) throw new Error("Archive index unavailable");
      return response.json();
    })
    .then(archives => {
      archiveButton.hidden = !archives ||
        typeof archives !== "object" ||
        Object.keys(archives).length === 0;
    })
    .catch(() => {
      archiveButton.hidden = true;
    });

  const observer = new MutationObserver(updateSource);

  function observe() {

    observer.observe(code, {
      childList: true,
      characterData: true,
      subtree: true
    });
  }

  function updateSource() {

    const text = code.textContent;
    const lang = language();

    sourceReady =
      lang !== "preview" &&
      text !== "Loading source..." &&
      !text.startsWith("Source unavailable:");

    downloadButton.disabled = !sourceReady;

    if (lang === "preview") return;

    header.dataset.language = lang;
    filename.textContent = fileName();

    if (!sourceReady) {

      metadata.textContent = "Source unavailable";
      numbers.textContent = "";

      return;
    }

    const lines = text.split("\n").length;

    numbers.textContent = Array.from(
      { length: lines },
      (_, index) => index + 1
    ).join("\n");

    metadata.textContent = lines + " lines / UTF-8";

    observer.disconnect();

    try {

      window.VectrixHighlighter.render(
        code, text, lang
      );

    } finally {

      observe();
    }

    updateLayout();
  }

  $("#detail-tabs").addEventListener("click", () => {

    requestAnimationFrame(() => {

      updateLayout();
      updateSource();

    });
  });

  detail.addEventListener("close", () => {

    split = false;
    sourceReady = false;

    body.classList.remove("vx-split");
    detail.classList.remove("vx-expanded");

    expandButton.classList.remove("active");

    expandButton.setAttribute("aria-pressed", "false");

    downloadButton.disabled = true;
  });

  observe();

  downloadButton.disabled = true;

})();

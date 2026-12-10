(() => {
  "use strict";

  const board = document.getElementById("board-grid");
  const tabs = Array.from(document.querySelectorAll("[data-view]"));
  const dialog = document.getElementById("reading-dialog");
  const form = document.getElementById("reading-form");
  const toast = document.getElementById("toast");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeView = "overview";
  let toastTimer = 0;
  let syncTimer = 0;

  const GLYPHS = {
    "0": ["01110","10001","10011","10101","11001","10001","01110"],
    "1": ["00100","01100","00100","00100","00100","00100","01110"],
    "2": ["01110","10001","00001","00010","00100","01000","11111"],
    "3": ["11110","00001","00001","01110","00001","00001","11110"],
    "4": ["00010","00110","01010","10010","11111","00010","00010"],
    "5": ["11111","10000","10000","11110","00001","00001","11110"],
    "6": ["01110","10000","10000","11110","10001","10001","01110"],
    "7": ["11111","00001","00010","00100","01000","01000","01000"],
    "8": ["01110","10001","10001","01110","10001","10001","01110"],
    "9": ["01110","10001","10001","01111","00001","00001","01110"],
    "+": ["00000","00100","00100","11111","00100","00100","00000"],
    ".": ["00","00","00","00","00","00","01"]
  };

  const SUMMARY = [
    { label: "In range", value: "128", note: "+4", color: "#c3dd1f" },
    { label: "Improving", value: "46", note: "+12%", color: "#c3dd1f" },
    { label: "Steady", value: "21", note: "no change", color: "#bdbab4" },
    { label: "Out of range", value: "05", note: "review", color: "#e0a86a" }
  ];

  const MARKERS = [
    { name: "Ferritin", value: "94", unit: "ng/mL", at: .46, from: .2, to: .78, note: "Reference 30 to 300, stable since autumn" },
    { name: "Vitamin D", value: "22", unit: "ng/mL", at: .16, from: .34, to: .86, note: "Below the example reference interval" },
    { name: "HbA1c", value: "5.1", unit: "%", at: .38, from: .12, to: .62, note: "Illustrative range, unchanged over four panels" },
    { name: "hs-CRP", value: "0.6", unit: "mg/L", at: .18, from: .05, to: .5, note: "Illustrative low reading in this sample" },
    { name: "TSH", value: "2.4", unit: "mIU/L", at: .52, from: .22, to: .8, note: "Example reference interval 0.4 to 4.0" },
    { name: "ApoB", value: "108", unit: "mg/dL", at: .82, from: .1, to: .7, note: "Sample value shown for interface demonstration" }
  ];

  const NIGHTS = [
    { day: "Mo", deep: 78, light: 214, rem: 96 },
    { day: "Tu", deep: 64, light: 226, rem: 82 },
    { day: "We", deep: 92, light: 198, rem: 108 },
    { day: "Th", deep: 71, light: 240, rem: 88 },
    { day: "Fr", deep: 58, light: 186, rem: 74 },
    { day: "Sa", deep: 104, light: 232, rem: 122 },
    { day: "Su", deep: 88, light: 220, rem: 110 }
  ];
  const longestNight = Math.max.apply(null, NIGHTS.map((night) => night.deep + night.light + night.rem));

  const VIDEO = {
    cell: "https://cdn.21st.dev/assets/mirror/c1/c145eadf6bbfebfff25a470c09fd88a0e8500915d7d2d7bf47c1c21eabe2a64a.mp4",
    mind: "https://cdn.21st.dev/assets/mirror/f3/f31521246c51aa8dfdc7a890dcf7000c0c0d3410b5b08d1a733815f82a407fde.mp4",
    panel: "https://cdn.21st.dev/assets/mirror/22/2274919f627490545f546697fae6716ca395c6d5c784ac0e69cd859503f8c9b8.mp4",
    night: "https://cdn.21st.dev/assets/mirror/04/04672faf4210cb771e4b80385c87bda9e69eaf11144d639f5152efe1004f0eb2.mp4"
  };

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[char];
    });
  }

  function dotNumber(value, size, color) {
    const chars = Array.from(String(value));
    let step = 0;
    const glyphs = chars.map(function (char) {
      const rows = GLYPHS[char];
      if (!rows) return "";
      const cols = rows[0].length;
      let cells = "";
      rows.forEach(function (row) {
        Array.from(row).forEach(function (cell) {
          if (cell === "1") {
            cells += '<i class="dot lit" style="--index:' + step + '"></i>';
            step += 1;
          } else {
            cells += '<i class="dot"></i>';
          }
        });
      });
      return '<span class="digit" style="--cols:' + cols + '">' + cells + "</span>";
    }).join("");
    return '<span class="dot-number size-' + (size || "md") + '" style="--dot-color:' + (color || "#171715") + '" role="img" aria-label="' + escapeHTML(value) + '">' + glyphs + "</span>";
  }

  function arrowIcon() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
  }

  function roundLink(dark) {
    return '<span class="round-link" aria-hidden="true">' + arrowIcon() + "</span>";
  }

  function videoBed(src) {
    if (reduceMotion || !src) return "";
    return '<video class="video-bed" muted loop playsinline autoplay preload="none" aria-hidden="true"><source src="' + escapeHTML(src) + '" type="video/mp4"></video><span class="video-tint" aria-hidden="true"></span>';
  }

  function cardHead(kicker, title, subtitle, right, light) {
    return '<div class="card-head"><div class="card-head-copy"><div class="kicker">' + kicker + '</div><h2 class="card-title">' + title + "</h2>" +
      (subtitle ? '<p class="card-subtitle">' + subtitle + "</p>" : "") + "</div>" + (right || "") + "</div>";
  }

  function card(className, content, delay) {
    return '<article class="board-card ' + className + '" style="animation-delay:' + (delay || 0) + 's">' + content + "</article>";
  }

  function summaryCard() {
    const stats = SUMMARY.map(function (item) {
      return '<div class="summary-cell"><div class="summary-top"><span class="meta-label">' + item.label + '</span><i class="signal-dot" style="background:' + item.color + '"></i></div><div class="summary-value-row">' +
        dotNumber(item.value, "sm", "#171715") + '<span class="summary-note">' + item.note + "</span></div></div>";
    }).join("");
    return card("board-card--summary", '<div class="summary-grid"><div class="member-cell"><div class="member-top"><div><div class="meta-label">Member</div><div class="member-name">Mara Thörne</div></div>' +
      roundLink(false) + '</div><div class="pill-row"><span class="pill pill--light">42 markers</span><span class="pill pill--light">3 panels</span><span class="pill pill--light">drawn 6 days ago</span></div></div>' +
      stats + "</div>", .04);
  }

  function heartCard() {
    let ticks = "";
    for (let i = 0; i < 22; i += 1) {
      const height = i === 11 ? 30 : (i % 4 === 3 ? 15 : 9);
      ticks += '<i style="height:' + height + 'px;opacity:' + (i === 11 ? 1 : .52) + '"></i>';
    }
    return card("card-heart mesh-cool", cardHead("Heart", "Resting heart rate", "Measured in the last hour before you wake up.", '<span class="card-chip">Lower</span>') +
      '<div class="metric-line">' + dotNumber("52", "xl", "#fff") + '<span class="metric-unit">bpm</span></div>' +
      '<p class="metric-caption">3 bpm below the same month last year</p>' +
      '<div class="chart-area"><div style="height:1px;background:rgba(255,255,255,.24)"></div><div class="tick-row">' + ticks + '</div><div class="chart-labels"><span>higher</span><span>your average</span><span>lower</span></div></div>', .08);
  }

  function variabilityCard() {
    const paths = [
      "M18 166C72 83 133 82 190 134C238 178 266 182 302 136C339 89 379 55 426 68C469 80 488 103 501 107",
      "M18 166C71 102 121 96 163 140C205 184 237 184 270 145C303 104 338 70 380 83C424 98 455 119 501 107",
      "M18 166C66 118 109 111 145 148C180 184 214 181 245 152C277 119 306 89 346 94C389 99 430 129 501 107"
    ];
    const curves = paths.map(function (path, i) {
      return '<path d="' + path + '" stroke="rgba(255,255,255,' + [".86",".62",".44"][i] + ')" stroke-width="' + [1.6,1.5,1.4][i] + '" stroke-linecap="round"/>';
    }).join("");
    return card("card-variability mesh-sand", videoBed(VIDEO.cell) + cardHead("Nervous system", "Heart rate variability", "Seven readings from last night.", roundLink(true)) +
      '<div class="metric-line">' + dotNumber("68", "lg", "#fff") + '<span class="metric-unit">ms</span><span class="metric-unit" style="margin-left:auto;color:#fff;font:400 20px \'Hanken Grotesk\'">Normal</span></div>' +
      '<div class="chart-area"><svg viewBox="0 0 520 200" fill="none" aria-hidden="true">' + curves +
      '<line x1="18" y1="166" x2="501" y2="107" stroke="rgba(255,255,255,.18)"/><circle cx="501" cy="107" r="7" fill="#c3dd1f"/></svg><div class="chart-labels"><span>Good above 50 ms</span><span>Last night</span></div></div>', .12);
  }

  function uploadCard() {
    return card("card-upload card-light", '<div class="card-head"><div class="card-head-copy"><div class="card-title">Upload<br>a lab report</div></div><span class="round-link">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></span></div>' +
      '<div class="paper-stack" aria-hidden="true"><i></i><i></i><i></i></div><button class="upload-trigger" id="upload-report" type="button"><span class="file-status" id="file-status">Reports on file<br>3 documents</span><span class="meta-label">Choose file ↗</span></button><input id="report-file" type="file" accept=".pdf,.png,.jpg,.jpeg" aria-label="Choose a demo report file">', .16);
  }

  function wearableCard() {
    return card("card-wearable mesh-rose", '<div class="card-head"><div class="card-title">Pair<br>your wearable</div><span class="card-chip"><i class="signal-dot"></i><span class="sync-label">Live sync</span></span></div>' +
      '<div class="wearable-orbit" aria-hidden="true"><i class="orbit-pulse"></i><i class="orbit-pulse delay"></i><span class="orbit-core"><i></i></span></div>' +
      '<div class="wearable-footer"><span>Steps today</span>' + dotNumber("8420", "sm", "#fff") + "</div>", .2);
  }

  function recoveryCard() {
    const paths = [
      "M40 136.2C65 92.8 112 64.9 171 61.2C227 57.4 273 74.8 292 101.5C304 118.2 298 134.3 263 139.9",
      "M40 136.2C75 69.8 152 41.9 244 45C334 48.1 397 81 405 115.1C409 129.4 400 137.4 378 141.1",
      "M40 136.2C92 48.1 206 26.4 332 37.6C441 47.5 511 83.5 516 118.2C518 130.6 509 139.3 490 143"
    ];
    const curves = paths.map(function (path, i) {
      return '<path d="' + path + '" stroke="rgba(255,255,255,' + [".88",".6",".4"][i] + ')" stroke-width="' + [1.7,1.5,1.4][i] + '" stroke-linecap="round" stroke-linejoin="round"/>';
    }).join("");
    return card("card-recovery mesh-clay", videoBed(VIDEO.mind) + cardHead("Response", "Recovery after a hard session", "Until your heart rate is back at its resting range.", '<span class="card-chip"><i class="signal-dot"></i>Fast</span>') +
      '<div class="metric-line">' + dotNumber("4.2", "lg", "#fff") + '<span class="metric-unit">hours</span></div>' +
      '<div class="chart-area"><svg viewBox="0 0 560 150" fill="none" aria-hidden="true"><g transform="scale(1,.8)">' + curves + '</g><circle cx="40" cy="109" r="7" fill="#c3dd1f"/><circle cx="263" cy="112" r="5" fill="#fff"/><circle cx="378" cy="113" r="6" fill="#fff"/><circle cx="490" cy="114" r="6" fill="#fff"/></svg>' +
      '<div class="chart-labels"><span>Fast</span><span>Normal</span><span>Slow</span><span>Critical</span></div></div>', .24);
  }

  function measurementsCard() {
    const ellipses = [
      [157,42,-25,.66],[138,60,-17,.5],[116,77,-7,.38],[94,92,8,.28],[72,104,22,.2]
    ].map(function (o) {
      return '<ellipse cx="302" cy="125" rx="' + o[0] + '" ry="' + o[1] + '" transform="rotate(' + o[2] + ' 302 125)" stroke="rgba(255,255,255,' + o[3] + ')" stroke-width="1.2"/>';
    }).join("");
    return card("card-measurements mesh-gold", cardHead("Longitudinal data", "Measurements", "", roundLink(true)) +
      '<div class="measurement-layout"><div class="measurement-copy">' + dotNumber("+2000", "lg", "#fff") +
      '<p>Readings combined across lab panels, a wearable and entries written down by hand.</p></div>' +
      '<div class="measurement-visual"><svg class="orbit-chart" viewBox="0 0 760 230" fill="none" aria-hidden="true">' + ellipses +
      '<line x1="145" y1="156" x2="625" y2="88" stroke="rgba(255,255,255,.15)"/><circle cx="213" cy="150" r="8" fill="#c3dd1f"/><circle cx="213" cy="150" r="15" stroke="rgba(195,221,31,.24)"/><circle cx="467" cy="99" r="4" fill="rgba(255,255,255,.7)"/><circle cx="550" cy="86" r="3" fill="rgba(255,255,255,.42)"/></svg></div></div>', .28);
  }

  function renderOverview() {
    return summaryCard() + heartCard() + variabilityCard() + '<div class="card-stack">' + uploadCard() + wearableCard() + "</div>" + recoveryCard() + measurementsCard();
  }

  function rangeRow(marker) {
    const inside = marker.at >= marker.from && marker.at <= marker.to;
    return '<div class="range-row"><div class="range-top"><span class="range-name">' + escapeHTML(marker.name) + '</span><span class="range-value"><strong>' +
      escapeHTML(marker.value) + "</strong> " + escapeHTML(marker.unit || "") + '</span></div><div class="range-track"><span class="range-normal" style="left:' +
      (marker.from * 100) + '%;width:' + ((marker.to - marker.from) * 100) + '%"></span><i class="range-marker ' +
      (inside ? "" : "outside") + '" style="left:' + (marker.at * 100) + '%"></i></div><span class="range-note">' + escapeHTML(marker.note) + "</span></div>";
  }

  function renderPanel() {
    const markerRows = MARKERS.map(rangeRow).join("");
    return card("panel-summary mesh-mist", videoBed(VIDEO.panel) + cardHead("Quarterly panel", "Forty two markers, one draw", "Illustrative panel summary. No clinical report is connected.", '<span class="card-chip"><i class="signal-dot"></i>Complete</span>') +
      '<div class="metric-line" style="margin-top:auto;padding-top:38px">' + dotNumber("42", "xl", "#fff") + '<span class="metric-unit">markers</span></div>' +
      '<div class="pill-row" style="margin-top:18px"><span class="pill">Metabolic</span><span class="pill">Iron</span><span class="pill">Thyroid</span><span class="pill">Lipids</span></div>', .05) +
      card("panel-inflammation mesh-cool", videoBed(VIDEO.cell) + cardHead("Inflammation", "hs-CRP over three years", "Trend shown for visual demonstration only.", roundLink(true)) +
      '<div class="metric-line" style="margin-top:auto">' + dotNumber("0.6", "lg", "#fff") + '<span class="metric-unit">mg/L</span></div>' +
      '<svg viewBox="0 0 520 90" style="width:100%;margin-top:16px" fill="none" aria-hidden="true"><path d="M10 68C60 66 96 63 140 64C186 65 214 22 246 26C280 30 300 66 344 68C392 70 452 62 510 60" stroke="rgba(255,255,255,.9)" stroke-width="1.8" stroke-linecap="round"/><circle cx="510" cy="60" r="6" fill="#c3dd1f"/></svg>' +
      '<div class="chart-labels"><span>2023</span><span>2024</span><span>2025</span><span>Today</span></div>', .1) +
      card("panel-range card-light", '<div class="card-head"><div class="card-head-copy"><div class="kicker">Reference</div><h2 class="card-title">Where the sample sits in the range</h2><p class="card-subtitle">Markers are illustrative and must not be used to interpret a real test result.</p></div>' + roundLink(false) + '</div><div class="range-grid">' + markerRows + "</div>", .15);
  }

  function sleepBars() {
    return NIGHTS.map(function (night, index) {
      const total = night.deep + night.light + night.rem;
      const height = Math.round((total / longestNight) * 168);
      const rem = (night.rem / total) * height;
      const light = (night.light / total) * height;
      const deep = (night.deep / total) * height;
      return '<div class="sleep-night"><div class="sleep-bar" style="height:' + height + 'px"><i class="rem" style="height:' + rem + 'px;animation-delay:' +
        (index * 45) + 'ms"></i><i class="light" style="height:' + light + 'px;animation-delay:' + (index * 45 + 30) +
        'ms"></i><i class="deep" style="height:' + deep + 'px;animation-delay:' + (index * 45 + 60) + 'ms"></i></div><small>' + night.day + "</small></div>";
    }).join("");
  }

  function renderRecovery() {
    return card("panel-summary mesh-mist", videoBed(VIDEO.night) + cardHead("Last night", "Seven hours, twenty four minutes", "Sleep stages shown from fictional wearable data.", '<span class="card-chip"><i class="signal-dot"></i>Rested</span>') +
      '<div class="metric-line" style="margin-top:auto;padding-top:40px">' + dotNumber("7.4", "xl", "#fff") + '<span class="metric-unit">hours</span></div>' +
      '<div class="pill-row" style="margin-top:16px"><span class="pill">88 min deep</span><span class="pill">110 min REM</span><span class="pill">1 wake</span></div>', .05) +
      card("panel-inflammation mesh-sand", videoBed(VIDEO.mind) + cardHead("Today", "Readiness", "Combined score from sample sleep, pulse and activity data.", roundLink(true)) +
      '<div class="readiness-layout"><div class="readiness-copy">' + dotNumber("82", "lg", "#fff") +
      '<p>Illustrative readiness score. This is not a training or medical recommendation.</p></div><div class="readiness-ring" role="img" aria-label="82 percent readiness score"><span>82%</span></div></div>', .1) +
      card("sleep-card card-light", '<div class="card-head"><div class="card-head-copy"><div class="kicker">Seven nights</div><h2 class="card-title">Sleep stages</h2><p class="card-subtitle">Deep, light and REM phases across the example week.</p></div>' + roundLink(false) + '</div>' +
      '<div class="sleep-bars">' + sleepBars() + '</div><div class="legend"><span><i></i>Deep</span><span><i class="legend-light"></i>Light</span><span><i class="legend-rem"></i>REM</span></div>', .15) +
      card("focus-card mesh-clay", videoBed(VIDEO.mind) + cardHead("Focus", "Clear hours per day", "From the short check-in answered each morning.", '<span class="card-chip">Steady</span>') +
      '<div class="focus-number">' + dotNumber("5.8", "lg", "#fff") + '<span class="metric-unit">hours</span></div><p class="metric-caption">Sample average across the last seven days.</p>', .2) +
      card("next-step mesh-gold", videoBed(VIDEO.cell) + '<div class="next-step-copy">' + cardHead("Next step", "Book the follow-up panel", "A placeholder action for a future booking integration.") +
      '</div><button class="next-step-button" type="button" disabled aria-disabled="true" title="No booking destination is configured">Booking link not configured ' + arrowIcon() + "</button>", .25);
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove("is-visible"); }, 3200);
  }

  function observeCards() {
    const cards = Array.from(board.querySelectorAll(".board-card"));
    if (reduceMotion || !("IntersectionObserver" in window)) {
      cards.forEach(function (item) { item.classList.add("is-visible"); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .08, rootMargin: "0px 0px -3% 0px" });
    cards.forEach(function (item) { observer.observe(item); });
  }

  function activateView(view) {
    activeView = view;
    tabs.forEach(function (tab) {
      const active = tab.dataset.view === view;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
      tab.tabIndex = active ? 0 : -1;
    });
    board.innerHTML = view === "panel" ? renderPanel() : (view === "recovery" ? renderRecovery() : renderOverview());
    observeCards();
    board.querySelectorAll("video").forEach(function (video) {
      if (!reduceMotion) {
        const playback = video.play();
        if (playback && typeof playback.catch === "function") playback.catch(function () {});
      }
    });
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () { activateView(tab.dataset.view); });
    tab.addEventListener("keydown", function (event) {
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[next].focus();
      activateView(tabs[next].dataset.view);
    });
  });

  function openReadingDialog() {
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    document.getElementById("reading-name").focus();
  }

  function closeReadingDialog() {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
    form.reset();
  }

  document.getElementById("add-reading").addEventListener("click", openReadingDialog);
  document.getElementById("close-dialog").addEventListener("click", closeReadingDialog);
  document.getElementById("cancel-reading").addEventListener("click", closeReadingDialog);
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) closeReadingDialog();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = document.getElementById("reading-name").value.trim();
    const value = document.getElementById("reading-value").value.trim();
    const unit = document.getElementById("reading-unit").value.trim();
    if (!name || !value) return;
    MARKERS.push({
      name: name.slice(0, 32),
      value: value.slice(0, 12),
      unit: unit.slice(0, 12),
      at: .5,
      from: .2,
      to: .8,
      note: "Added locally in this browser preview"
    });
    closeReadingDialog();
    if (activeView === "panel") activateView("panel");
    showToast("Reading added to this local demo.");
  });

  document.getElementById("live-sync").addEventListener("click", function (event) {
    const button = event.currentTarget;
    if (button.disabled) return;
    button.disabled = true;
    button.classList.add("is-syncing");
    showToast("Wearable sync simulated. No external device is connected.");
    window.clearTimeout(syncTimer);
    syncTimer = window.setTimeout(function () {
      button.disabled = false;
      button.classList.remove("is-syncing");
    }, 850);
  });

  document.getElementById("upload-report").addEventListener("click", function () {
    document.getElementById("report-file").click();
  });
  document.getElementById("report-file").addEventListener("change", function (event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    document.getElementById("file-status").textContent = file.name + " · selected locally";
    showToast("File selected in this preview. No upload was performed.");
  });

  activateView("overview");
})();
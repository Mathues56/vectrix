/* ORBIT · WEB3 INTELLIGENCE — Dashboard 024
   Native ES2019 translation of the Web3Bento module set.
   Simulated data only. No network, no wallet, no third-party libraries. */

(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduced = () => reduceMotion.matches;

  /* ---------------------------------------------------------------- */
  /* Data                                                             */
  /* ---------------------------------------------------------------- */

  function walk(seed, length, start, drift, volatility) {
    let h = seed;
    const random = () => {
      h = (h * 16807) % 2147483647;
      return h / 2147483647;
    };

    const values = [];
    let current = start;

    for (let index = 0; index < length; index += 1) {
      current *= 1 + drift + (random() - 0.5) * volatility;
      values.push(current);
    }

    return values.map((_, index) => {
      const window = values.slice(Math.max(0, index - 3), index + 1);
      return window.reduce((sum, value) => sum + value, 0) / window.length;
    });
  }

  const history = walk(7, 365, 61000, 0.0011, 0.045);
  const benchmark = walk(11, 365, 61000, 0.0006, 0.05);

  const allocation = [
    { symbol: "ETH", value: 58200 },
    { symbol: "USDC", value: 21400 },
    { symbol: "ARB", value: 9800 },
    { symbol: "OP", value: 6100 },
    { symbol: "Other", value: 4300 }
  ];

  const staking = {
    asset: "ETH",
    staked: 32,
    apy: 3.42,
    rewards: 0.41837215,
    usdPrice: 3368.5
  };

  const liquidity = {
    pair: "ETH / USDC",
    fee: "0.05%",
    min: 3120,
    max: 3640,
    price: 3368.5,
    fees: 412.8
  };

  const activity = [
    {
      id: "a1",
      kind: "bridge",
      title: "Bridge to Base",
      detail: "via Across",
      amount: "−1.20 ETH",
      status: "pending",
      time: "now"
    },
    {
      id: "a2",
      kind: "swap",
      title: "Swap ETH → USDC",
      detail: "Uniswap v4",
      amount: "+4,210 USDC",
      status: "confirmed",
      time: "12m"
    },
    {
      id: "a3",
      kind: "stake",
      title: "Stake",
      detail: "Lido",
      amount: "−2.00 ETH",
      status: "confirmed",
      time: "2h"
    },
    {
      id: "a4",
      kind: "mint",
      title: "Mint · Genesis Pass #418",
      detail: "Zora",
      amount: "−0.01 ETH",
      status: "confirmed",
      time: "1d"
    },
    {
      id: "a5",
      kind: "receive",
      title: "Received",
      detail: "from 0x8f…21c4",
      amount: "+500 USDC",
      status: "confirmed",
      time: "2d"
    }
  ];

  const cards = [
    {
      id: "k3",
      label: "Savings",
      last4: "3368",
      holder: "Roman Vasnev",
      expiry: "09/29",
      balance: "$12,480",
      color: "#fcb17e",
      color2: "#ed7665",
      ink: "#35180e"
    },
    {
      id: "k2",
      label: "Virtual",
      last4: "4352",
      holder: "Roman Vasnev",
      expiry: "03/28",
      balance: "$2,910",
      color: "#c7aff5",
      color2: "#847ce2",
      ink: "#16102f"
    },
    {
      id: "k1",
      label: "Main",
      last4: "6902",
      holder: "Roman Vasnev",
      expiry: "07/27",
      balance: "$84,316",
      color: "#b4f24e",
      color2: "#00cb90",
      ink: "#092104"
    }
  ];

  /* ---------------------------------------------------------------- */
  /* Formatting                                                       */
  /* ---------------------------------------------------------------- */

  const usdFormat = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

  const usdFormat2 = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const numberFormat = new Intl.NumberFormat("en-US");

  const usd = (value, digits = 0) => (digits ? usdFormat2 : usdFormat).format(value);
  const signedUsd = (value, digits = 0) =>
    (value >= 0 ? "+" : "−") + usd(Math.abs(value), digits);
  const clamp = (value, minimum, maximum) =>
    Math.max(minimum, Math.min(maximum, value));

  /* ---------------------------------------------------------------- */
  /* Toast                                                            */
  /* ---------------------------------------------------------------- */

  let toastTimer = 0;

  function toast(message) {
    const node = $("#toast");
    node.textContent = message;
    node.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      node.hidden = true;
    }, 2600);
  }

  /* ---------------------------------------------------------------- */
  /* Animation helpers                                                */
  /* ---------------------------------------------------------------- */

  function countUp(element, target, format, duration = 1300) {
    if (reduced()) {
      element.textContent = format(target);
      return;
    }

    const start = performance.now();

    function frame(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      element.textContent = format(target * eased);

      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  function dayLabel(offsetFromToday) {
    const date = new Date();
    date.setDate(date.getDate() + offsetFromToday);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric"
    });
  }

  /* ---------------------------------------------------------------- */
  /* 01 · Hero                                                        */
  /* ---------------------------------------------------------------- */

  function buildHero() {
    const value = history[history.length - 1];
    const month = history.slice(-31);
    const daily = month.slice(1).map((point, index) => (point / month[index] - 1) * 100);
    const maxAbs = Math.max(...daily.map(Math.abs), 0.01);
    const change = value - month[0];
    const percent = (value / month[0] - 1) * 100;

    countUp($("#netWorth"), value, (v) => usd(v));

    const changeNode = $("#monthChange");
    changeNode.textContent = `${signedUsd(change)} (${percent.toFixed(1)}%)`;
    changeNode.className = change >= 0 ? "up" : "down";

    $("#pnlStart").textContent = dayLabel(-daily.length);

    const bars = $("#pnlBars");
    const readout = $("#pnlReadout");
    bars.textContent = "";

    const nodes = daily.map((delta, index) => {
      const height = 18 + (Math.abs(delta) / maxAbs) * 82;
      const up = delta >= 0;

      const bar = document.createElement("button");
      bar.type = "button";
      bar.className = "pnl-bar";
      bar.style.height = reduced() ? `${height}%` : "6%";
      bar.style.background = up ? "var(--accent)" : "var(--accent-2)";
      bar.style.opacity = String(
        reduced() ? 1 : 0.35 + (Math.abs(delta) / maxAbs) * 0.65
      );
      bar.setAttribute(
        "aria-label",
        `${dayLabel(index - (daily.length - 1))}: ` +
          `${up ? "+" : "−"}${Math.abs(delta).toFixed(2)}%`
      );

      bar.addEventListener("pointerenter", () => focusBar(index));
      bar.addEventListener("focus", () => focusBar(index));
      bar.addEventListener("pointerleave", clearBars);
      bar.addEventListener("blur", clearBars);

      bars.append(bar);

      if (!reduced()) {
        window.setTimeout(() => {
          bar.style.height = `${height}%`;
        }, index * 18);
      }

      return bar;
    });

    function focusBar(index) {
      nodes.forEach((node, position) => {
        node.style.opacity =
          position === index ? "1" : "0.25";
      });

      const delta = daily[index];
      readout.textContent =
        `${dayLabel(index - (daily.length - 1))} · ` +
        `${delta >= 0 ? "+" : "−"}${Math.abs(delta).toFixed(2)}%`;
    }

    function clearBars() {
      nodes.forEach((node, position) => {
        node.style.opacity =
          String(0.35 + (Math.abs(daily[position]) / maxAbs) * 0.65);
      });
      readout.textContent = "Daily PnL";
    }
  }

  /* ---------------------------------------------------------------- */
  /* 02 · Cards                                                       */
  /* ---------------------------------------------------------------- */

  const CHIP_SVG = `
    <svg class="card-chip" viewBox="0 0 26 20" aria-hidden="true">
      <rect x="0.5" y="0.5" width="25" height="19" rx="4.5"
        fill="#edddb1" stroke="#9c8255"/>
      <path d="M0.5 7h7.5v6H0.5M25.5 7H18v6h7.5M8 0.5v19M18 0.5v19M8 10h10"
        fill="none" stroke="#967c4f" stroke-width="0.9"/>
    </svg>`;

  const WAVE_SVG = `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8.5 7.5a6 6 0 0 1 0 9M12 5a9.5 9.5 0 0 1 0 14M15.5 2.5a13 13 0 0 1 0 19"
        stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
    </svg>`;

  function buildCards() {
    const region = $("#stackRegion");
    const stack = $("#cardStack");
    const PEEK = 46;
    let order = cards.map((card) => card.id);
    let glare = 30;
    let dragging = false;

    $("#cardCount").textContent = String(cards.length);

    function faceMarkup(card) {
      return `
        <span class="card-ratio">
          <span class="card-inner">
            <span class="card-face">
              <span class="holo"></span>
            </span>
            <span class="card-top">
              <span class="card-brand">
                ${CHIP_SVG}
                <span class="card-label">${card.label}</span>
              </span>
              <span class="card-last4">**** ${card.last4}</span>
            </span>
            <span class="card-wave">${WAVE_SVG}</span>
          </span>
        </span>`;
    }

    function render() {
      const depth = order.length - 1;
      const front = cards.find((card) => card.id === order[order.length - 1]);
      stack.textContent = "";

      order.forEach((id, position) => {
        const card = cards.find((item) => item.id === id);
        const fromFront = order.length - 1 - position;
        const isFront = fromFront === 0;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "card-item";
        button.style.top = `${(depth - fromFront) * PEEK}px`;
        button.style.zIndex = String(position + 1);
        button.style.transform =
          `translateX(-50%) scale(${1 - fromFront * 0.055})`;
        button.style.color = card.ink;
        button.style.opacity = "1";
        button.dataset.front = String(isFront);
        button.setAttribute(
          "aria-label",
          `${card.label} card ending ${card.last4}` +
            (isFront ? ", selected" : ", bring to front")
        );
        button.setAttribute("aria-pressed", String(isFront));
        button.setAttribute("data-card", card.id);
        button.style.setProperty("--card-c1", card.color);
        button.style.setProperty("--card-c2", card.color2);
        button.style.setProperty("--card-ink", card.ink);

        button.innerHTML = faceMarkup(card);

        const holo = button.querySelector(".holo");
        if (holo) holo.style.backgroundPosition = `${glare + fromFront * 18}% 0`;

        button.addEventListener("click", () => {
          if (isFront) return;
          order = [...order.filter((entry) => entry !== id), id];
          render();
        });

        stack.append(button);
      });

      const spacer = document.createElement("div");
      spacer.className = "card-spacer";
      spacer.setAttribute("aria-hidden", "true");
      spacer.style.marginTop = `${depth * PEEK}px`;
      spacer.innerHTML = '<div class="card-spacer-inner"></div>';
      stack.append(spacer);

      if (front) {
        $("#frontNumber").textContent = `•••• •••• •••• ${front.last4}`;
        $("#frontHolder").textContent = `${front.holder} · ${front.expiry}`;
        $("#frontBalance").textContent = front.balance;
      }
    }

    region.addEventListener("pointermove", (event) => {
      const bounds = region.getBoundingClientRect();
      if (!bounds.width) return;
      dragging = true;
      glare = ((event.clientX - bounds.left) / bounds.width) * 100;
      $$(".holo", stack).forEach((holo, position) => {
        holo.style.backgroundPosition =
          `${glare + (order.length - 1 - position) * 18}% 0`;
      });
    });

    region.addEventListener("pointerleave", () => {
      dragging = false;
    });

    if (!reduced()) {
      let start = 0;
      const loop = (now) => {
        if (!start) start = now;
        if (!dragging) {
          glare = 30 + Math.sin((now - start) / 2600) * 30;
          $$(".holo", stack).forEach((holo, position) => {
            holo.style.backgroundPosition =
              `${glare + (order.length - 1 - position) * 18}% 0`;
          });
        }
        if (!reduceMotion.matches) requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    render();
  }

  /* ---------------------------------------------------------------- */
  /* 03 · Gas                                                         */
  /* ---------------------------------------------------------------- */

  function buildGas() {
    const ARC = Math.PI * 62; // 194.78
    let gwei = 14.2;
    let tier = "Normal";
    const multipliers = { Slow: 0.85, Normal: 1, Fast: 1.35 };

    $("#gasArc").style.strokeDasharray = String(ARC);

    function paint() {
      const value = gwei * multipliers[tier];
      const progress = Math.min(1, value / 60);
      const angle = -90 + progress * 180;

      $("#gasArc").style.strokeDashoffset = String(ARC * (1 - progress));
      $("#gasNeedle").style.transform = `rotate(${angle}deg)`;
      $("#gasGwei").textContent = value.toFixed(1);
      $("#gasCost").textContent = (value * 21000 * 1e-9 * 3368).toFixed(2);
    }

    $("#gasTier").addEventListener("click", (event) => {
      const button = event.target.closest("[data-tier]");
      if (!button) return;

      tier = button.dataset.tier;

      $$("#gasTier button").forEach((node) => {
        const active = node === button;
        node.classList.toggle("active", active);
        node.setAttribute("aria-checked", String(active));
      });

      paint();
    });

    if (!reduced()) {
      window.setInterval(() => {
        if (document.hidden) return;
        gwei = clamp(gwei + (Math.random() - 0.5) * 3.2, 4, 60);
        paint();
      }, 2200);
    }

    paint();
  }

  /* ---------------------------------------------------------------- */
  /* 04 · Chart                                                       */
  /* ---------------------------------------------------------------- */

  function buildChart() {
    const W = 640;
    const H = 220;
    let range = "1Y";

    const svg = $("#chartSvg");
    const grid = $("#chartGrid");

    for (let index = 0; index < 3; index += 1) {
      const y = (H * (index + 1)) / 4;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", "0");
      line.setAttribute("x2", String(W));
      line.setAttribute("y1", String(y));
      line.setAttribute("y2", String(y));
      line.setAttribute("class", "gridline");
      grid.append(line);
    }

    function smooth(points) {
      return points
        .map(([x, y], index) => {
          if (index === 0) return `M ${x.toFixed(1)} ${y.toFixed(1)}`;
          const [previousX, previousY] = points[index - 1];
          const middle = (previousX + x) / 2;
          return (
            `C ${middle.toFixed(1)} ${previousY.toFixed(1)}, ` +
            `${middle.toFixed(1)} ${y.toFixed(1)}, ${x.toFixed(1)} ${y.toFixed(1)}`
          );
        })
        .join(" ");
    }

    let series = { a: [], b: [], pa: [], pb: [] };
    let hover = null;

    function compute() {
      const take = { "1W": 8, "1M": 31, "1Y": history.length }[range];
      const step = range === "1Y" ? 7 : 1;

      const pick = (source) =>
        source
          .slice(-take)
          .filter((_, index, array) => index % step === 0 || index === array.length - 1);

      const a = pick(history);
      const b = pick(benchmark);
      const low = Math.min(...a, ...b);
      const high = Math.max(...a, ...b);

      const y = (value) =>
        H - 16 - ((value - low) / (high - low || 1)) * (H - 40);

      const pa = a.map((value, index) => [
        (index / (a.length - 1)) * W,
        y(value)
      ]);
      const pb = b.map((value, index) => [
        (index / (b.length - 1)) * W,
        y(value)
      ]);

      series = { a, b, pa, pb };
    }

    function drawLine(path, points, key) {
      const shape = smooth(points);

      if (key === "portfolio") {
        path.setAttribute("d", shape);
        $("#chartArea").setAttribute(
          "d",
          `${shape} L ${W} ${H} L 0 ${H} Z`
        );
      } else {
        path.setAttribute("d", shape);
      }
    }

    function paintAxis() {
      const labels =
        range === "1Y"
          ? ["Nov", "Jan", "Mar", "May", "Jul", "Sep", "Now"]
          : range === "1M"
            ? ["4w", "3w", "2w", "1w", "Now"]
            : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Now"];

      $("#chartAxis").innerHTML = labels
        .map((label) => `<span>${label}</span>`)
        .join("");
    }

    function paint(pointsAt = null) {
      const { a, b, pa, pb } = series;
      const index = pointsAt !== null ? pointsAt : a.length - 1;

      drawLine($("#chartLine"), pa, "portfolio");
      drawLine($("#chartBase"), pb, "benchmark");

      $("#chartPortfolio").textContent = usd(a[index]);
      $("#chartBenchmark").textContent = usd(b[index]);

      const lead =
        ((a[a.length - 1] / a[0] - 1) - (b[b.length - 1] / b[0] - 1)) * 100;
      const leadNode = $("#chartLead");
      leadNode.textContent =
        `${lead >= 0 ? "+" : "−"}${Math.abs(lead).toFixed(1)}% vs ETH`;
      leadNode.classList.toggle("down", lead < 0);

      const percentX = (pa[index][0] / W) * 100;
      const percentY = (pa[index][1] / H) * 100;
      const ghostY = (pb[index][1] / H) * 100;

      $("#chartCursor").style.left = `${percentX}%`;
      $("#chartDot").style.left = `${percentX}%`;
      $("#chartDot").style.top = `${percentY}%`;
      $("#chartDot2").style.left = `${percentX}%`;
      $("#chartDot2").style.top = `${ghostY}%`;
    }

    function setHover(value) {
      hover = value;

      const active = hover !== null && hover >= 0;
      $("#chartCursor").style.opacity = active ? "1" : "0";
      $("#chartDot2").style.opacity = active ? "1" : "0";

      paint(active ? hover : null);
    }

    const stage = $("#chartStage");

    stage.addEventListener("pointermove", (event) => {
      const bounds = stage.getBoundingClientRect();
      if (!bounds.width) return;
      const ratio = (event.clientX - bounds.left) / bounds.width;
      setHover(
        Math.round(clamp(ratio, 0, 1) * (series.a.length - 1))
      );
    });

    stage.addEventListener("pointerleave", () => setHover(null));

    $("#chartRange").addEventListener("click", (event) => {
      const button = event.target.closest("[data-range]");
      if (!button) return;

      range = button.dataset.range;

      $$("#chartRange button").forEach((node) => {
        const active = node === button;
        node.classList.toggle("active", active);
        node.setAttribute("aria-checked", String(active));
      });

      hover = null;
      compute();
      paintAxis();
      setHover(null);
    });

    compute();
    paintAxis();
    setHover(null);
  }

  /* ---------------------------------------------------------------- */
  /* 05 · Allocation                                                  */
  /* ---------------------------------------------------------------- */

  function buildAllocation() {
    const total = allocation.reduce((sum, item) => sum + item.value, 0);
    const palette = [
      "var(--accent)",
      "var(--accent-2)",
      "#b2b5d1",
      "#7c7f92",
      "#4b4c58"
    ];

    $("#allocTotal").textContent = usd(total);

    const bar = $("#allocBar");
    const list = $("#allocList");
    bar.textContent = "";
    list.textContent = "";

    const segments = allocation.map((item, index) => {
      const segment = document.createElement("span");
      segment.className = "alloc-seg";
      segment.style.flexBasis = reduced()
        ? `${(item.value / total) * 100}%`
        : `${100 / allocation.length}%`;
      segment.style.background = palette[index % palette.length];
      segment.setAttribute("aria-hidden", "true");
      bar.append(segment);
      return segment;
    });

    const rows = allocation.map((item, index) => {
      const row = document.createElement("li");
      row.className = "alloc-row";
      row.innerHTML = `
        <span class="alloc-symbol">
          <span class="alloc-dot" style="background:${palette[index % palette.length]}"></span>
          ${item.symbol}
        </span>
        <span class="alloc-pct">${((item.value / total) * 100).toFixed(1)}%</span>`;

      row.addEventListener("pointerenter", () => highlight(index));
      row.addEventListener("pointerleave", clear);

      list.append(row);
      return row;
    });

    function highlight(index) {
      segments.forEach((segment, position) => {
        segment.style.opacity = position === index ? "1" : "0.3";
      });
    }

    function clear() {
      segments.forEach((segment) => {
        segment.style.opacity = "1";
      });
    }

    if (!reduced()) {
      allocation.forEach((item, index) => {
        window.setTimeout(() => {
          segments[index].style.flexBasis =
            `${(item.value / total) * 100}%`;
        }, 200 + index * 60);
      });
    }

    void rows;
  }

  /* ---------------------------------------------------------------- */
  /* 06 · Staking                                                     */
  /* ---------------------------------------------------------------- */

  function buildStaking() {
    let rewards = staking.rewards;
    const perSecond = (staking.staked * staking.apy) / 100 / (365 * 24 * 3600);
    const EPOCH = 6.4 * 60;
    let elapsed = 211;
    let claimed = false;

    $("#stakeApy").textContent = staking.apy.toFixed(2);
    $("#stakeAmount").textContent = String(staking.staked);
    $("#stakeAsset").textContent = staking.asset;
    $("#stakeRewardsAsset").textContent = staking.asset;

    const epochs = [0.62, 0.7, 0.58, 0.81, 0.74, 0.9, 0.86, 0.95, 0.88, 1];

    $("#stakeEpochs").innerHTML = epochs
      .map(
        (value, index) =>
          `<span style="height:${value * 100}%;opacity:${(0.12 + (index / epochs.length) * 0.5).toFixed(2)}"></span>`
      )
      .join("");

    function paintRewards() {
      $("#stakeRewards").textContent = rewards.toFixed(8);
      $("#stakeUsd").textContent = usd(rewards * staking.usdPrice, 2);
    }

    function paintPayout() {
      const left = EPOCH - elapsed;
      const minutes = Math.floor(left / 60);
      const seconds = String(Math.floor(left % 60)).padStart(2, "0");

      $("#payoutLeft").textContent = `${minutes}m ${seconds}s`;
      $("#payoutBar").style.width = `${(elapsed / EPOCH) * 100}%`;
    }

    if (!reduced()) {
      window.setInterval(() => {
        rewards += perSecond * 0.1;
        paintRewards();
      }, 100);
    }

    window.setInterval(() => {
      elapsed = (elapsed + 1) % EPOCH;
      paintPayout();
    }, 1000);

    $("#claimRewards").addEventListener("click", (event) => {
      if (claimed) return;
      claimed = true;
      event.currentTarget.textContent = "Claim submitted";
      event.currentTarget.disabled = true;
      toast("Claim simulated locally. No transaction was sent.");
    });

    paintRewards();
    paintPayout();
  }

  /* ---------------------------------------------------------------- */
  /* 07 · Liquidity                                                   */
  /* ---------------------------------------------------------------- */

  function buildLiquidity() {
    let price = liquidity.price;

    const low = liquidity.min - (liquidity.max - liquidity.min) * 0.45;
    const high = liquidity.max + (liquidity.max - liquidity.min) * 0.45;
    const position = (value) => ((value - low) / (high - low)) * 100;

    $("#lpMin").textContent = numberFormat.format(liquidity.min);
    $("#lpMax").textContent = numberFormat.format(liquidity.max);
    $("#lpFees").textContent = usd(liquidity.fees, 2);
    $("#lpZone").style.left = `${position(liquidity.min)}%`;
    $("#lpZone").style.width =
      `${position(liquidity.max) - position(liquidity.min)}%`;

    function paint() {
      const inRange = price >= liquidity.min && price <= liquidity.max;

      $("#lpPrice").textContent = usd(price, 2);
      $("#lpMarker").style.left = `${clamp(position(price), 2, 98)}%`;

      const pill = $("#rangePill");
      pill.textContent = inRange ? "In range" : "Out of range";
      pill.classList.toggle("out", !inRange);

      $("#lpTrack").setAttribute(
        "aria-label",
        `Range ${usd(liquidity.min)} to ${usd(liquidity.max)}, ` +
          `price ${usd(price, 2)}`
      );
    }

    if (!reduced()) {
      window.setInterval(() => {
        if (document.hidden) return;
        price *= 1 + (Math.random() - 0.5) * 0.006;
        paint();
      }, 1800);
    }

    paint();
  }

  /* ---------------------------------------------------------------- */
  /* 08 · Block stream                                                */
  /* ---------------------------------------------------------------- */

  function buildBlocks() {
    const COUNT = 42;
    let blocks = Array.from({ length: COUNT }, (_, index) => {
      const fill =
        0.35 +
        ((((Math.sin(index * 12.9898) * 43758.5453) % 1) + 1) % 1) * 0.65;

      return {
        number: 21094290 + index,
        fill,
        txs: Math.round(80 + fill * 180)
      };
    });

    let ago = 0;
    const bars = $("#blockBars");

    function paint() {
      const last = blocks[blocks.length - 1];

      $("#blockNumber").textContent = `#${numberFormat.format(last.number)}`;
      $("#blockMeta").textContent =
        `${last.txs} txs · ${(last.fill * 100).toFixed(0)}% full`;

      const averageFill =
        blocks.reduce((sum, block) => sum + block.fill, 0) / blocks.length;
      const recent = blocks.slice(-10);
      const throughput =
        recent.reduce((sum, block) => sum + block.txs, 0) / 120;

      $("#blockGas").textContent = `${Math.round(averageFill * 100)}%`;
      $("#blockTps").textContent = `${throughput.toFixed(1)} tx/s`;
      $("#blockAgo").textContent = `${ago}s ago`;

      bars.textContent = "";

      blocks.forEach((block, index) => {
        const isLast = index === blocks.length - 1;
        const bar = document.createElement("span");
        bar.className = isLast ? "block-bar is-last" : "block-bar";
        bar.style.height = `${block.fill * 100}%`;
        bar.style.opacity = isLast
          ? "1"
          : String(0.15 + (index / blocks.length) * 0.45);
        bars.append(bar);
      });
    }

    if (!reduced()) {
      window.setInterval(() => {
        if (document.hidden) return;
        const fill = 0.3 + Math.random() * 0.7;
        blocks = [
          ...blocks.slice(1),
          {
            number: blocks[blocks.length - 1].number + 1,
            fill,
            txs: Math.round(80 + fill * 180)
          }
        ];
        ago = 0;
        paint();
      }, 3000);

      window.setInterval(() => {
        if (document.hidden) return;
        ago += 1;
        $("#blockAgo").textContent = `${ago}s ago`;
      }, 1000);
    }

    paint();
  }

  /* ---------------------------------------------------------------- */
  /* 09 · Activity                                                    */
  /* ---------------------------------------------------------------- */

  const KIND_ICON = {
    swap: "#i-swap",
    bridge: "#i-bridge",
    stake: "#i-stake",
    mint: "#i-mint",
    receive: "#i-receive"
  };

  function buildActivity() {
    const list = $("#activityList");
    list.textContent = "";

    activity.slice(0, 4).forEach((item, index) => {
      const row = document.createElement("li");
      row.className = "activity-row";

      const pending =
        item.status === "pending"
          ? `<svg class="spinner" width="10" height="10" viewBox="0 0 24 24" aria-hidden="true">
               <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor"
                 stroke-opacity="0.3" stroke-width="3"/>
               <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor"
                 stroke-width="3" stroke-linecap="round"/>
             </svg>`
          : "";

      row.innerHTML = `
        <span class="activity-icon">
          <svg class="ico"><use href="${KIND_ICON[item.kind]}"/></svg>
        </span>
        <div class="activity-body">
          <p class="activity-title">${item.title}</p>
          <p class="activity-detail">${item.detail} · ${item.time}</p>
        </div>
        <div class="activity-side">
          <p class="activity-amount">${item.amount}</p>
          <p class="activity-status ${item.status}">
            ${pending}${item.status}
          </p>
        </div>`;

      if (!reduced()) {
        row.style.opacity = "0";
        row.style.transform = "translateY(6px)";
        window.setTimeout(() => {
          row.style.transition = `opacity 500ms ease ${index * 70}ms, transform 500ms ${EASE} ${index * 70}ms`;
          row.style.opacity = "1";
          row.style.transform = "none";
        }, 300 + index * 70);
      }

      list.append(row);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Theme                                                            */
  /* ---------------------------------------------------------------- */

  const THEME_KEY = "vectrix-orbit-theme";

  function applyTheme(theme) {
    const light = theme === "light";

    document.documentElement.dataset.theme = light ? "light" : "dark";
    $("#app").dataset.theme = light ? "light" : "dark";

    const button = $("#toggleTheme");
    button.setAttribute(
      "aria-label",
      light ? "Switch to dark theme" : "Switch to light theme"
    );
    button.setAttribute("aria-pressed", String(light));
    $("use", button).setAttribute("href", light ? "#i-moon" : "#i-sun");
    $("#themeMeta").setAttribute("content", light ? "#ffffff" : "#0a0a0a");

    try {
      localStorage.setItem(THEME_KEY, light ? "light" : "dark");
    } catch (error) {
      void error;
    }
  }

  function buildTheme() {
    let stored = "dark";

    try {
      stored = localStorage.getItem(THEME_KEY) || "dark";
    } catch (error) {
      void error;
    }

    applyTheme(stored === "light" ? "light" : "dark");

    $("#toggleTheme").addEventListener("click", () => {
      const next =
        $("#app").dataset.theme === "light" ? "dark" : "light";
      applyTheme(next);
      toast(next === "light" ? "Light mode enabled" : "Dark mode enabled");
    });
  }

  /* ---------------------------------------------------------------- */
  /* Boot                                                             */
  /* ---------------------------------------------------------------- */

  function boot() {
    buildTheme();
    buildHero();
    buildCards();
    buildGas();
    buildChart();
    buildAllocation();
    buildStaking();
    buildLiquidity();
    buildBlocks();
    buildActivity();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

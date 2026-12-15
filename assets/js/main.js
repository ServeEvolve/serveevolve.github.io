/* ServeEvolve project page: theme, navigation, and every interactive figure.
   Plain DOM and SVG. Colours come from CSS classes, so a theme switch needs no redraw. */
(function () {
  "use strict";

  /* ---------- helpers ---------- */
  const $ = (q, r) => (r || document).querySelector(q);
  const $$ = (q, r) => Array.from((r || document).querySelectorAll(q));
  const SVGNS = "http://www.w3.org/2000/svg";

  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k]);
    for (const kid of kids.flat()) if (kid != null && kid !== false) e.append(kid);
    return e;
  }
  function s(tag, attrs, text) {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs || {}) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }

  const MARK = { "": "", d: "†", e: "‡", s: "*" };
  const fnum = (v, dp) => v.toLocaleString("en-US", { minimumFractionDigits: dp || 0, maximumFractionDigits: dp || 0 });
  const fx = (v, dp) => v.toFixed(dp == null ? 2 : dp) + "×";
  const fusd = v => "$" + fnum(v, 0);
  const fhours = v => (v < 100 ? v.toFixed(1) : v.toFixed(0)) + " h";
  const r1 = v => Math.round(v * 10) / 10;
  const last = a => a[a.length - 1];
  const mean = a => a.reduce((p, c) => p + c, 0) / a.length;
  const sdev = a => { const m = mean(a); return Math.sqrt(a.reduce((p, c) => p + (c - m) * (c - m), 0) / (a.length - 1)); };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  const lin = (d0, d1, p0, p1) => v => r1(p0 + (v - d0) * (p1 - p0) / (d1 - d0));
  const logScale = (d0, d1, p0, p1) => v => r1(p0 + Math.log(v / d0) * (p1 - p0) / Math.log(d1 / d0));
  function ticks(lo, hi, step) {
    const out = [];
    for (let i = Math.ceil(lo / step - 1e-9); i * step <= hi + 1e-9; i++) out.push(+(i * step).toFixed(6));
    return out;
  }

  /* step-after geometry: a value holds until the next x */
  function stepPath(xs, ys, X, Y) {
    let d = "";
    for (let i = 0; i < xs.length; i++) d += i ? `H${X(xs[i])}V${Y(ys[i])}` : `M${X(xs[0])},${Y(ys[0])}`;
    return d;
  }
  function stepBand(xs, lo, hi, X, Y) {
    let d = stepPath(xs, hi, X, Y);
    const n = xs.length - 1;
    d += `L${X(xs[n])},${Y(lo[n])}`;
    for (let i = n; i > 0; i--) d += `V${Y(lo[i - 1])}H${X(xs[i - 1])}`;
    return d + "Z";
  }
  function stepAt(xs, ys, x) {
    let v = null;
    for (let i = 0; i < xs.length && xs[i] <= x; i++) v = ys[i];
    return v;
  }

  /* horizontal bar from a baseline, rounded only at the data end */
  function hbar(x0, x1, y, hh, r) {
    const d = x1 >= x0 ? 1 : -1;
    r = Math.min(r, Math.abs(x1 - x0), hh / 2);
    return `M${x0},${y}H${x1 - d * r}Q${x1},${y} ${x1},${y + r}V${y + hh - r}Q${x1},${y + hh} ${x1 - d * r},${y + hh}H${x0}Z`;
  }

  /* a bar that grows out of its baseline x0 when its chart is redrawn with an entrance; from is the length it had before, as a fraction of the new one */
  function bar(x0, x1, y, hh, r, from) {
    return s("path", { d: hbar(x0, x1, y, hh, r), class: "bar", style: `transform-origin:${x0}px ${y}px` + (from ? `;--from:${from.toFixed(3)}` : "") });
  }
  /* width of a numeric label before it is laid out, to size the pill behind it; digits are tabular, so a per-character estimate is close */
  const textW = (t, px) => [...t].reduce((n, ch) => n + (".,".includes(ch) ? 0.3 : "†‡*".includes(ch) ? 0.5 : 0.64), 0) * px;

  const SHAPES = {
    tri: [[0, -1.2], [1.1, 0.85], [-1.1, 0.85]],
    inv: [[0, 1.2], [1.1, -0.85], [-1.1, -0.85]],
    dia: [[0, -1.3], [1.1, 0], [0, 1.3], [-1.1, 0]],
    star: Array.from({ length: 10 }, (_, i) => { const a = Math.PI * i / 5, r = i % 2 ? 0.62 : 1.5; return [r * Math.sin(a), -r * Math.cos(a)]; })
  };
  function mk(shape, x, y, r, cls) {
    let e;
    if (shape === "circle") e = s("circle", { cx: x, cy: y, r });
    else if (shape === "square") e = s("rect", { x: r1(x - r * 0.9), y: r1(y - r * 0.9), width: r1(r * 1.8), height: r1(r * 1.8), rx: 1 });
    else e = s("polygon", { points: SHAPES[shape].map(p => `${r1(x + p[0] * r)},${r1(y + p[1] * r)}`).join(" ") });
    e.setAttribute("class", "mk" + (cls ? " " + cls : ""));
    return e;
  }
  /* ±1 SD whisker with end caps, horizontal (dir "x") or vertical (dir "y") */
  function whisker(dir, a, b, at, cls) {
    const d = dir === "x" ? `M${a},${at}H${b}M${a},${at - 3.5}v7M${b},${at - 3.5}v7` : `M${at},${a}V${b}M${at - 3.5},${a}h7M${at - 3.5},${b}h7`;
    return s("path", { d, class: cls || "whisk" });
  }

  /* move label y positions apart so neighbours keep a minimum gap inside [lo, hi] */
  function spread(items, gap, lo, hi) {
    items.sort((a, b) => a.y - b.y);
    if (items.length && items[0].y < lo) items[0].y = lo;
    for (let i = 1; i < items.length; i++) if (items[i].y - items[i - 1].y < gap) items[i].y = items[i - 1].y + gap;
    for (let i = items.length - 1; i >= 0; i--) {
      const cap = i === items.length - 1 ? hi : items[i + 1].y - gap;
      if (items[i].y > cap) items[i].y = cap;
    }
    return items;
  }

  /* ---------- tooltip ---------- */
  function tipBox(plot) {
    let t = $(":scope > .tip", plot);
    if (!t) { t = h("div", { class: "tip", "aria-hidden": "true" }); plot.append(t); }
    return t;
  }
  function showTip(plot, evt, nodes) {
    const t = tipBox(plot), box = plot.getBoundingClientRect();
    t.replaceChildren(...nodes);
    t.classList.add("on");
    const x = evt.clientX - box.left, y = evt.clientY - box.top, tw = t.offsetWidth, th = t.offsetHeight;
    let left = x + 16;
    if (left + tw > box.width) left = x - tw - 16;
    left = clamp(left, 0, Math.max(0, box.width - tw));
    let top = y - th - 14;
    if (box.top + top < 68) top = Math.min(y + 20, window.innerHeight - box.top - th - 8);
    t.style.transform = `translate(${Math.round(left)}px,${Math.round(top)}px)`;
  }
  function hideTip(plot) { const t = $(":scope > .tip", plot); if (t) t.classList.remove("on"); }
  /* A touch tap fires no pointermove and is followed at once by pointerleave, so a tap shows the tip and it stays until the next tap or a scroll. */
  let dismissTip = null;
  document.addEventListener("pointerdown", () => { if (dismissTip) { dismissTip(); dismissTip = null; } }, true);
  function hover(el, show, hide) {
    el.addEventListener("pointermove", show);
    el.addEventListener("pointerdown", e => { if (e.pointerType === "touch") { show(e); dismissTip = hide; } });
    el.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") hide(); });
    el.addEventListener("pointercancel", hide);
  }
  const tipTitle = text => h("b", null, text);
  const tipRow = (cls, label, value, extra) => h("div", { class: "r" + (cls ? " " + cls : "") }, cls ? h("i") : null, h("span", null, label), h("strong", null, value, extra ? h("em", null, " " + extra) : null));
  const tipNote = text => h("p", null, text);

  /* ---------- chart hosts: redraw when the available width changes ---------- */
  /* A redraw that follows a control passes the entrance the new drawing plays: "anim" grows bars from their baseline and draws curves in,
     "relabel" fades the value labels, "pick" marks the newly selected point. A redraw after a resize passes none. */
  function chart(host, draw) {
    const c = { w: 0, redraw(entrance) {
      c.w = Math.round(host.clientWidth);
      if (!c.w) return;
      const el = draw(c.w);
      if (entrance) el.classList.add(entrance);
      if (el !== host.firstElementChild) host.replaceChildren(el);   /* a view that hands back its existing node keeps focus and selection */
      host.parentElement.classList.toggle("scrolls", host.scrollWidth > host.clientWidth + 1);
    } };
    new ResizeObserver(() => { const w = Math.round(host.clientWidth); if (w && w !== c.w) { hideTip(host.parentElement); c.redraw(); } }).observe(host);
    return c;
  }
  function svgRoot(W, H, w, label) {
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": label });
    if (W > w) svg.style.cssText = `width:${W}px;max-width:none`;
    return svg;
  }
  /* charts with a minimum width scroll inside this inner box; the tooltip stays on the outer .plot */
  function scrollHost(plot) {
    const inner = h("div", { class: "plot-scroll" });
    plot.append(inner, h("p", { class: "swipe", "aria-hidden": "true" }, "Swipe sideways to see the whole chart"));
    return inner;
  }
  function svgX(svg, evt, W) { const b = svg.getBoundingClientRect(); return (evt.clientX - b.left) * W / b.width; }

  /* The selected state of a segmented control is one block that slides between its buttons. It follows the aria state, whoever sets it,
     and is re-measured without motion whenever the control is laid out again. */
  function thumb(box) {
    const place = slide => {
      const b = $('[aria-selected="true"], [aria-pressed="true"]', box);
      if (!b || !b.offsetWidth) return;
      box.classList.toggle("slide", slide);
      /* The block takes the button's unrounded layout box, so both land on the same device pixels (offsetWidth and its kin round each value
         on its own and can put the block's edge one pixel past the button's). The scroll terms: a narrow control can scroll a pixel inside its clip. */
      const r = b.getBoundingClientRect(), o = box.getBoundingClientRect();
      [["x", r.left - o.left - box.clientLeft + box.scrollLeft], ["y", r.top - o.top - box.clientTop + box.scrollTop], ["w", r.width], ["h", r.height]].forEach(([k, v]) => box.style.setProperty("--t" + k, v + "px"));
      box.classList.add("thumb");
    };
    new MutationObserver(() => place(true)).observe(box, { subtree: true, attributes: true, attributeFilter: ["aria-selected", "aria-pressed"] });
    /* the buttons' border boxes too: at the narrow breakpoint they gain a border while the control keeps its size */
    const ro = new ResizeObserver(() => place(false));
    [box, ...$$("button", box)].forEach(el => ro.observe(el, { box: "border-box" }));
  }
  /* show the panels that match and hide the rest; a panel that becomes visible plays its entrance */
  function reveal(panels, match) {
    panels.forEach(p => { const on = match(p); if (on && p.hidden) p.classList.add("enter"); p.hidden = !on; });
  }

  /* segmented controls: static ones in the HTML are wired, dynamic ones are built */
  function wire(box, key, onPick) {
    const btns = $$("button", box), tabs = box.getAttribute("role") === "tablist", attr = tabs ? "aria-selected" : "aria-pressed";
    thumb(box);
    const set = v => btns.forEach(b => b.setAttribute(attr, String(b.dataset[key] === v)));
    btns.forEach((b, i) => {
      b.addEventListener("click", () => { if (b.getAttribute(attr) === "true") return; set(b.dataset[key]); onPick(b.dataset[key]); });
      if (tabs) b.addEventListener("keydown", e => {
        const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        const n = btns[(i + step + btns.length) % btns.length];
        n.focus(); n.click();
      });
    });
    return set;
  }
  function seg(label, items, cur, onPick) {
    const box = h("div", { class: "seg sm", role: "group", "aria-label": label });
    items.forEach(it => {
      const b = h("button", { type: "button", "aria-pressed": String(it.id === cur), disabled: it.disabled ? "" : null, title: it.title }, it.label);
      b.addEventListener("click", () => { if (b.getAttribute("aria-pressed") === "true") return; $$("button", box).forEach(o => o.setAttribute("aria-pressed", String(o === b))); onPick(it.id); });
      box.append(b);
    });
    thumb(box);
    return box;
  }
  function swatch(cls, o) {
    const g = s("svg", { viewBox: "0 0 30 12", class: cls, "aria-hidden": "true" });
    if (o.band) g.append(s("rect", { x: 0, y: 1, width: 30, height: 10, class: "band" }));
    if (o.ref) g.append(s("line", { x1: 0, x2: 30, y1: 6, y2: 6, class: "ref-line", "stroke-dasharray": o.dash }));
    else if (o.base) g.append(s("line", { x1: 0, x2: 30, y1: 6, y2: 6, class: "base-line" }));
    else if (o.line !== false) g.append(s("line", { x1: 0, x2: 30, y1: 6, y2: 6, class: "ser" + (o.thin ? " thin" : ""), "stroke-dasharray": o.dash }));
    if (o.whisk) g.append(whisker("x", 5, 25, 6));
    if (o.shape) g.append(mk(o.shape, 15, 6, o.shape === "star" ? 3.4 : 4, o.open ? "open" : ""));
    return g;
  }
  const legendItem = (cls, o, label) => h("li", null, o.box ? h("i", { class: "sw " + cls }) : swatch(cls, o), label);

  /* ---------- theme ---------- */
  function initTheme() {
    const root = document.documentElement, btn = $(".theme-btn");
    const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sync = () => btn.setAttribute("aria-pressed", String(root.dataset.theme === "dark"));
    const saved = () => { try { return localStorage.getItem("se-theme"); } catch (e) { return null; } };
    let fadeTimer = 0;
    const applyInstant = theme => {
      root.classList.add("theming");
      root.dataset.theme = theme;
      sync();
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theming")));
    };
    const set = (theme, animate) => {
      if (root.dataset.theme === theme) return;
      if (!animate || reduced()) { applyInstant(theme); return; }
      if (typeof document.startViewTransition === "function") {
        const vt = document.startViewTransition(() => applyInstant(theme));
        if (vt && vt.ready) vt.ready.catch(() => {});
        if (vt && vt.finished) vt.finished.catch(() => {});
        return;
      }
      clearTimeout(fadeTimer);
      root.classList.add("theme-fade");
      root.dataset.theme = theme;
      sync();
      fadeTimer = setTimeout(() => root.classList.remove("theme-fade"), 350);
    };
    btn.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      set(next, true);
      try { localStorage.setItem("se-theme", next); } catch (e) { /* storage blocked: the choice lasts for this page view */ }
    });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", e => { if (!saved()) set(e.matches ? "dark" : "light", true); });
    sync();
  }

  /* ---------- contents panel and scroll-spy ---------- */
  function initToc() {
    const toc = $("#floatToc"), btn = $(".toc-btn", toc), links = $$("#toc a").concat($$(".topnav .tn-sec"));
    const secs = $$("#toc a").map(a => document.getElementById(a.getAttribute("href").slice(1)));
    /* the open panel needs a free left margin beside the 1120px column */
    const roomy = () => window.innerWidth >= 1700;
    const setOpen = open => { toc.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); };
    let wasRoomy = roomy();
    setOpen(wasRoomy);
    /* the button hides while the panel is open, so focus moves into the panel */
    btn.addEventListener("click", () => { setOpen(true); ($("#toc a.on") || $("#toc a")).focus(); });
    toc.addEventListener("focusout", e => { if (!roomy() && e.relatedTarget && !toc.contains(e.relatedTarget)) setOpen(false); });
    const close = () => { const inside = toc.contains(document.activeElement); setOpen(false); if (inside) btn.focus(); };
    $(".toc-close", toc).addEventListener("click", close);
    $$("#toc a").forEach(a => a.addEventListener("click", () => { if (!roomy()) setOpen(false); }));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !roomy() && toc.classList.contains("open")) close(); });
    document.addEventListener("pointerdown", e => { if (!roomy() && toc.classList.contains("open") && !toc.contains(e.target)) setOpen(false); });
    window.addEventListener("resize", () => { const r = roomy(); if (r !== wasRoomy) { wasRoomy = r; setOpen(r); } });

    let queued = false;
    function spy() {
      queued = false;
      let cur = secs[0];
      for (const sec of secs) if (sec.getBoundingClientRect().top <= 150) cur = sec;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = last(secs);
      links.forEach(a => {
        const on = a.getAttribute("href") === "#" + cur.id;
        a.classList.toggle("on", on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(spy); } };
    window.addEventListener("scroll", queue, { passive: true });
    /* the page height changes without a scroll event when fonts arrive or the window is resized */
    window.addEventListener("resize", queue);
    window.addEventListener("load", queue);
    spy();
  }

  /* =====================================================================
     01  Results card
     ===================================================================== */
  const TASKS = ["chat", "rl", "turn", "batch"];
  const GH_GROUPS = [
    { title: "Stock, swept, and human-expert baselines", rows: ["def", "swept", "cont", "aut"] },
    { title: "Evolution on ServeEvolve's screening and verification stack (+SE)", rows: ["sa", "se"] }
  ];
  /* lens: the pixel length of each bar in the last end-to-end drawing, so a redraw can start its bars from there */
  const res = { hw: "mi300a", view: "e2e", split: 0, labels: "x", traj: "geo", sim: false, off: new Set(), lens: new Map() };
  let resChart;

  /* normalised score of one table cell: per-seed scores where the paper's data has them, else the ratio of table means */
  function miCell(sys, col, split) {
    const c = SE.mi300a.rows[sys][col];
    if (!c) return null;
    const [raw, rawSd, mark] = c[split], bold = SE.mi300a.best.includes(`${sys}.${col}.${split}`);
    if (col === "geo") return { x: raw, mark, bold };
    const base = SE.mi300a.rows.swept[col][split][0], up = SE.tasks[col].up, i = TASKS.indexOf(col);
    let x = up ? raw / base : base / raw, sd = rawSd ? x * rawSd / raw : 0;
    const per = split === 0 ? SE.series.normOpt[sys] : sys === "se" ? SE.series.normHeldSe : null;
    if (per) { x = per.m[i]; if (per.sd) sd = per.sd[i]; }
    return { x, sd, raw, rawSd, mark, bold };
  }
  function ghCell(sys, col) {
    const row = SE.gh200.rows[sys];
    if (col === "geo") return { x: row.geo, mark: row.turnOnly ? "s" : "", bold: sys === "se" };
    const c = row[col];
    if (!c) return null;
    const base = SE.gh200.rows.swept[col][0], up = SE.tasks[col].up;
    let x = up ? c[0] / base : base / c[0], sd = c[1] ? x * c[1] / c[0] : 0;
    if (sys === "se") {
      const xs = SE.gh200.seeds.filter(d => d.task === col).map(d => up ? d.v / base : base / d.v);
      x = mean(xs); sd = sdev(xs);
    }
    return { x, sd, raw: c[0], rawSd: c[1], bold: sys === "se" };
  }
  const MARK_NOTE = {
    d: "With fallback: failed or stalled held-out seeds count as 1.0×; a partially stalled seed averages its valid replays.",
    e: "8 of 12 Engram runs fail on hardware and count as 1.0×.",
    s: "Coding tasks only."
  };

  function drawE2E(w) {
    const plot = $("#res-plot"), gh = res.hw === "gh200", split = gh ? 0 : res.split;
    const cols = gh ? ["rl", "turn", "geo"] : ["chat", "rl", "turn", "batch", "geo"];
    const groups = gh ? GH_GROUPS : SE.mi300a.groups, systems = groups.flatMap(g => g.rows);
    const cell = (sys, col, sp) => gh ? ghCell(sys, col) : miCell(sys, col, sp);
    /* Every column has the same pixels per unit of speedup, so bar lengths compare across tasks, and each column is only as wide as its
       own largest value plus whisker needs. The widths cover both splits, so the split toggle moves the bars and not the axes.
       The axis starts at D0, below every value but one; that bar is cut with a break mark. LBL is the room kept for the label after the longest bar. */
    const D0 = 0.75, PADL = 6, LBL = 58, W = Math.max(w, gh ? 640 : 850), L = 122;
    const hi = cols.map(col => Math.max(...systems.flatMap(sys => (gh ? [0] : [0, 1]).map(sp => { const c = cell(sys, col, sp); return c ? c.x + (c.sd || 0) : 1; }))));
    const u = (W - L - cols.length * (PADL + LBL)) / hi.reduce((n, v) => n + v - D0, 0);
    const left = [];
    hi.reduce((x, v, j) => { left[j] = r1(x); return x + PADL + (v - D0) * u + LBL; }, L);
    const X = (j, v) => r1(left[j] + PADL + (v - D0) * u);
    const HEAD = 62, BAND = 26, ROW = 30;
    const H = HEAD + groups.length * BAND + systems.length * ROW + 30;
    const svg = svgRoot(W, H, w, "Speedup over Best swept by system and task. The same numbers are in the table below.");
    const gBack = s("g"), gGrid = s("g"), gBand = s("g"), gMarks = s("g"), gHit = s("g");
    svg.append(gBack, gGrid, gBand, gMarks, gHit);

    const gridStep = 0.1 * u >= 22 ? 0.1 : 0.2, labelStep = [0.1, 0.2].find(st => st * u >= 30) || 0.4;
    cols.forEach((col, j) => {
      const t = SE.tasks[col], x0 = X(j, D0);
      const base = !t ? null : gh ? SE.gh200.rows.swept[col][0] : SE.mi300a.rows.swept[col][split][0];
      /* ticks are counted from 1.0× in both directions; a round value just past the largest whisker still gets its line */
      const from1 = step => ticks((D0 - 1) / step, (hi[j] + 0.05 - 1) / step, 1).map(k => +(1 + k * step).toFixed(2));
      gGrid.append(s("text", { x: x0, y: 15, class: "lbl-b" }, t ? t.name : "Geomean"));
      gGrid.append(s("text", { x: x0, y: 32, class: "ax-t" }, t ? `${t.unit} ${t.up ? "↑" : "↓"}` : gh ? "RL and Turn ↑" : "four tasks ↑"));
      gGrid.append(s("text", { x: x0, y: 48, class: "ax-t" }, t ? `Best swept ${fnum(base, t.dp)}` : "Best swept 1.000"));
      from1(gridStep).forEach(v => { if (v !== 1) gGrid.append(s("line", { x1: X(j, v), x2: X(j, v), y1: HEAD, y2: H - 27, class: "ax-grid" })); });
      gGrid.append(s("line", { x1: X(j, 1), x2: X(j, 1), y1: HEAD - 4, y2: H - 24, class: "base-line" }));
      from1(labelStep).forEach(v => gGrid.append(s("text", { x: X(j, v), y: H - 9, class: v === 1 ? "ax-t ax-1" : "ax-t", "text-anchor": "middle" }, v.toFixed(1) + "×")));
    });

    const lens = new Map();
    let y = HEAD;
    groups.forEach((g, gi) => {
      gBand.append(s("rect", { x: 0, y, width: W, height: BAND - 3, class: "band-bg" }));
      gBand.append(s("text", { x: 10, y: y + 15, class: "band-t" }, g.title));
      y += BAND;
      g.rows.forEach(sys => {
        /* bar thickness ranks the rows: ServeEvolve, then the single-round +SE rows, then the external baselines */
        const S = SE.systems[sys], cy = y + ROW / 2, se = sys === "se", bh = se ? 16 : gi ? 13 : 9;
        const hl = s("rect", { x: 0, y, width: W, height: ROW, class: "row-hl", visibility: "hidden" });
        gBack.append(hl);
        /* over the hover highlight, so a hovered ServeEvolve row keeps its tint and key */
        if (se) gBack.append(s("rect", { x: 0, y, width: W, height: ROW, class: "row-se" }), s("rect", { x: 0, y, width: 3, height: ROW, class: "row-se-k" }));
        gMarks.append(s("text", { x: 10, y: cy + 4, class: se ? "lbl-b" : "lbl" }, S.name));
        cols.forEach((col, j) => {
          const c = cell(sys, col, split), g2 = s("g", { class: S.cls });
          if (!c) g2.append(s("text", { x: X(j, 1) + 6, y: cy + 4, class: "lbl-m" }, "—"));
          else {
            const cut = c.x < D0, x1 = X(j, 1), xv = X(j, cut ? D0 : c.x), was = res.lens.get(sys + col);
            lens.set(sys + col, xv - x1);
            if (Math.abs(c.x - 1) > 0.002) g2.append(bar(x1, xv, cy - bh / 2, bh, cut ? 0 : 3, was ? was / (xv - x1) : 0));
            if (cut) g2.append(s("path", { d: [5, 9].map(d => `M${xv + d + 1.5},${cy - bh / 2 - 2}l-3,${bh + 4}`).join(""), class: "brk val" }));
            if (c.sd > 0.004) g2.append(whisker("x", X(j, Math.max(D0, c.x - c.sd)), X(j, c.x + c.sd), cy));
            const text = (res.labels === "raw" && c.raw != null ? fnum(c.raw, SE.tasks[col].dp) : fx(c.x)) + MARK[c.mark || ""];
            const lx = X(j, Math.max(1, c.x + (c.sd || 0))) + 6;
            if (se) {
              const tw = textW(text, 12);
              g2.append(s("rect", { x: lx, y: cy - 9, width: r1(tw + 11), height: 18, rx: 9, class: "pill val" }));
              g2.append(s("text", { x: r1(lx + 5.5 + tw / 2), y: cy + 4, class: "pill-t val" + (c.bold ? " b" : ""), "text-anchor": "middle" }, text));
            } else g2.append(s("text", { x: lx, y: cy + 4, class: (c.bold ? "lbl-b" : sys === "swept" ? "lbl-m" : gi ? "lbl" : "lbl-2") + " halo val" }, text));
          }
          gMarks.append(g2);
          const hit = s("rect", { x: left[j], y, width: (left[j + 1] || W) - left[j], height: ROW, class: "hit cell" });
          hover(hit, e => { hl.setAttribute("visibility", "visible"); showTip(plot, e, e2eTip(sys, col, c, gh, split)); }, () => { hl.setAttribute("visibility", "hidden"); hideTip(plot); });
          gHit.append(hit);
        });
        y += ROW;
      });
    });
    res.lens = lens;
    return svg;
  }
  function e2eTip(sys, col, c, gh, split) {
    const S = SE.systems[sys], t = SE.tasks[col];
    const out = [tipTitle(`${S.name}: ${t ? t.name : "geomean"}`)];
    if (!c) { out.push(tipNote("Not evaluated on this task. " + S.what + ".")); return out; }
    out.push(tipRow(S.cls, "Speedup over Best swept", fx(c.x, 3), c.sd ? "± " + c.sd.toFixed(3) : ""));
    if (c.raw != null) out.push(tipRow(null, "Measured", fnum(c.raw, t.dp) + (c.rawSd != null ? " ± " + fnum(c.rawSd, t.dp) : ""), t.unit));
    if (!t) {
      const cost = (gh ? SE.gh200 : SE.mi300a).rows[sys].cost;
      if (cost) out.push(tipRow(null, "Search cost", `${cost[0].toFixed(1)} node-h / ${fusd(cost[1])}`));
    }
    out.push(tipNote([gh ? "Two-run optimization score." : split ? "Held-out split." : "Optimization split.", S.what + ".", MARK_NOTE[c.mark] || ""].join(" ").trim()));
    return out;
  }

  /* --- 24 h trajectories (MI300A) --- */
  const TRAJ = [
    { id: "se", shape: null, dash: null, name: "ServeEvolve, ±1 SD band" },
    { id: "bo4", shape: "square", dash: "7 3", name: "Bo4+SE" },
    { id: "sa", shape: "tri", dash: "4 3", name: "SA+SE" },
    { id: "sahw", shape: "inv", dash: "2 3", name: "SA-HW" },
    { id: "engram", shape: "dia", dash: "8 3 2 3", name: "Engram" },
    { id: "sweep", shape: null, dash: null, name: "24h Flag Sweep" }
  ];
  function drawTraj(w) {
    const plot = $("#res-plot"), geo = res.traj === "geo", D = geo ? SE.series.budget : SE.series.traj[res.traj];
    const W = Math.max(w, 640), H = 410, m = { l: 52, r: res.sim && !res.off.has("engram") ? 122 : 24, t: 28, b: 46 }, xMax = geo ? D.cap : 24;
    const X = lin(0, xMax, m.l, W - m.r), on = id => !res.off.has(id), defY = geo ? D.sweep.m[0] : D.def;
    /* every baseline as a step series; in the wall-clock view SA+SE, SA-HW, and Engram are a single end point */
    const line = id => id === "sa" && !geo ? { x: [0, D.sa.x], m: [1, D.sa.m] } : D[id];
    const end = id => geo ? (id === "sa" ? D.sa.mean : [D[id].meanUsd, D[id].n5]) : id === "sa" ? [D.sa.x, D.sa.m] : [last(D[id].x), last(D[id].m)];
    const endSd = id => geo ? 0 : D[id].sd || 0;
    const drawsLine = id => geo || id === "bo4";

    let lo = Math.min(1, defY), hi = 1;
    const see = v => { lo = Math.min(lo, v); hi = Math.max(hi, v); };
    D.se.m.forEach((v, i) => { see(v - D.se.sd[i]); see(v + D.se.sd[i]); });
    ["bo4", "sa", "sahw", "engram"].forEach(id => { const p = end(id); see(p[1] - endSd(id)); see(p[1] + endSd(id)); line(id).m.forEach(see); });
    D.sweep.m.forEach(see);
    if (res.sim && on("engram")) see(D.engram.sim);
    lo = Math.floor((lo - 0.015) * 20) / 20; hi = Math.ceil((hi + 0.015) * 20) / 20;
    const step = hi - lo > 0.62 ? 0.1 : 0.05, Y = lin(lo, hi, H - m.b, m.t);

    const svg = svgRoot(W, H, w, geo ? "Geomean speedup over Best swept against cumulative search spend." : `${SE.tasks[res.traj].name}: speedup over Best swept against wall-clock time.`);
    svg.append(s("text", { x: m.l, y: 12, class: "ax-l" }, "Best verified score, as speedup over Best swept"));
    ticks(lo, hi, step).forEach(v => {
      svg.append(s("line", { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), class: "ax-grid" }));
      svg.append(s("text", { x: m.l - 8, y: Y(v) + 4, class: "ax-t", "text-anchor": "end" }, v.toFixed(step < 0.1 ? 2 : 1) + "×"));
    });
    ticks(0, xMax, geo ? (W < 760 ? 100 : 50) : 2).forEach(v => {
      svg.append(s("line", { x1: X(v), x2: X(v), y1: H - m.b, y2: H - m.b + 5, class: "ax-line" }));
      svg.append(s("text", { x: X(v), y: H - m.b + 19, class: "ax-t", "text-anchor": "middle" }, geo ? "$" + v : String(v)));
    });
    svg.append(s("line", { x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b, class: "ax-line" }));
    svg.append(s("text", { x: (m.l + W - m.r) / 2, y: H - 7, class: "ax-l", "text-anchor": "middle" }, geo ? "Cumulative search spend above Best swept ($)" : "Wall-clock time (h)"));

    svg.append(s("line", { x1: m.l, x2: W - m.r, y1: Y(1), y2: Y(1), class: "ref-line" }));
    svg.append(s("line", { x1: m.l, x2: W - m.r, y1: Y(defY), y2: Y(defY), class: "ref-line", "stroke-dasharray": "2 4" }));

    const marks = s("g", { class: "wipe" });
    svg.append(marks);
    if (on("sweep")) {
      const g = s("g", { class: "s-sweep" });
      g.append(s("path", { d: stepPath(D.sweep.x, D.sweep.m, X, Y), class: "ser thin" }));
      g.append(mk("star", X(D.sweep.n5[0]), Y(D.sweep.n5[1]), 4.6));
      marks.append(g);
    }
    ["engram", "sahw", "sa", "bo4"].forEach(id => {
      if (!on(id)) return;
      const T = TRAJ.find(t => t.id === id), g = s("g", { class: SE.systems[id].cls }), p = end(id), px = X(p[0]), py = Y(p[1]), sd = endSd(id);
      if (drawsLine(id)) g.append(s("path", { d: stepPath(line(id).x, line(id).m, X, Y), class: "ser thin", "stroke-dasharray": T.dash }));
      if (sd > 0.004) g.append(whisker("y", Y(p[1] + sd), Y(p[1] - sd), px, "whisk-c"));
      if (id === "sa" && !geo) g.append(whisker("x", X(Math.max(0, D.sa.x - D.sa.xsd)), X(D.sa.x + D.sa.xsd), py, "whisk-c"));
      if (id === "engram" && res.sim) {
        const sy = Y(D.engram.sim);
        g.append(s("line", { x1: px, x2: px, y1: sy, y2: py, class: "ser thin", "stroke-dasharray": "2 3" }));
        g.append(mk("dia", px, sy, 5.2, "open"));
        g.append(s("text", { x: px + 10, y: sy + 4, class: "lbl halo" }, `simulated ${fx(D.engram.sim)}`));
      }
      g.append(mk(T.shape, px, py, 5.2));
      marks.append(g);
    });
    if (on("se")) {
      const g = s("g", { class: "s-se" }), q = D.se;
      g.append(s("path", { d: stepBand(q.x, q.m.map((v, i) => v - q.sd[i]), q.m.map((v, i) => v + q.sd[i]), X, Y), class: "band" }));
      g.append(s("path", { d: stepPath(q.x, q.m, X, Y), class: "ser" }));
      g.append(mk("circle", X(q.stop[0]), Y(q.stop[1]), 5.2, "open"));
      g.append(mk("star", X(q.n5[0]), Y(q.n5[1]), 5.2));
      g.append(s("text", { x: X(q.n5[0]) - 9, y: Y(q.n5[1]) + 17, class: "lbl-b halo", "text-anchor": "end" }, fx(q.n5[1])));
      marks.append(g);
    }

    svg.append(s("text", { x: W - m.r - 4, y: Y(defY) - 6, class: "ref-t halo", "text-anchor": "end" }, "Default"));

    const cross = s("line", { y1: m.t, y2: H - m.b, class: "cross", visibility: "hidden" });
    const hit = s("rect", { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, class: "hit" });
    hover(hit, e => {
      const px = clamp(svgX(svg, e, W), m.l, W - m.r), xv = (px - m.l) / (W - m.l - m.r) * xMax;
      cross.setAttribute("x1", px); cross.setAttribute("x2", px); cross.setAttribute("visibility", "visible");
      const rows = [tipTitle(geo ? `After ${fusd(xv)} of search spend` : `At ${xv.toFixed(1)} h`)];
      TRAJ.forEach(t => {
        if (!on(t.id)) return;
        const q = line(t.id), v = stepAt(q.x, q.m, xv);
        if (v == null) return;
        const sd = t.id === "se" ? stepAt(q.x, q.sd, xv) : 0;
        rows.push(tipRow(SE.systems[t.id].cls, SE.systems[t.id].name, fx(v, 3), sd ? "± " + sd.toFixed(3) : ""));
      });
      rows.push(tipRow("s-def", "Default", fx(defY, 3)));
      rows.push(tipNote("Mean best-so-far verified score across runs. Best swept is 1.000×."));
      showTip(plot, e, rows);
    }, () => { cross.setAttribute("visibility", "hidden"); hideTip(plot); });
    svg.append(cross, hit);
    return svg;
  }

  /* --- GH200: the six runs, end points only --- */
  function drawSeeds(w) {
    const plot = $("#res-plot"), W = Math.max(w, 620), two = W >= 860, gapX = 44, pw = two ? (W - gapX) / 2 : W, PH = 176, L = 168;
    const svg = svgRoot(W, two ? PH : PH * 2 + 16, w, "Speedup over Best swept for each of the six GH200 runs.");
    ["rl", "turn"].forEach((task, k) => {
      const ox = two ? k * (pw + gapX) : 0, oy = two ? 0 : k * (PH + 16), t = SE.tasks[task], base = SE.gh200.rows.swept[task][0];
      const X = lin(0.9, 1.5, ox + L, ox + pw - 18), rows = [oy + 62, oy + 92, oy + 122];
      svg.append(s("text", { x: ox, y: oy + 15, class: "lbl-b" }, t.name));
      svg.append(s("text", { x: ox, y: oy + 32, class: "ax-t" }, `${t.unit} ${t.up ? "↑" : "↓"}, Best swept ${fnum(base, t.dp)}`));
      ticks(0.9, 1.5, 0.1).forEach(v => {
        svg.append(s("line", { x1: X(v), x2: X(v), y1: oy + 44, y2: oy + PH - 30, class: v === 1 ? "ref-line" : "ax-grid" }));
        svg.append(s("text", { x: X(v), y: oy + PH - 13, class: "ax-t", "text-anchor": "middle" }, v.toFixed(1) + "×"));
      });
      [["sa", "SA+SE, 3-seed mean"], ["se", "ServeEvolve, 3-seed mean"]].forEach(([sys, label], i) => {
        const c = ghCell(sys, task), y = rows[i], g = s("g", { class: SE.systems[sys].cls + " wipe" });
        svg.append(s("text", { x: ox, y: y + 4, class: sys === "se" ? "lbl-b" : "lbl" }, label));
        g.append(whisker("x", X(Math.max(0.9, c.x - c.sd)), X(Math.min(1.5, c.x + c.sd)), y, "whisk-c"));
        const dot = mk(sys === "se" ? "dia" : "tri", X(c.x), y, 5.6);
        g.append(dot, s("text", { x: X(Math.min(1.5, c.x + c.sd)) + 7, y: y + 4, class: "lbl halo" }, fx(c.x)));
        const hit = s("rect", { x: ox + L - 8, y: y - 14, width: pw - L - 4, height: 28, class: "hit cell" });
        hover(hit, e => showTip(plot, e, [tipTitle(`${SE.systems[sys].name} on ${t.name}`), tipRow(SE.systems[sys].cls, "3-seed mean", fx(c.x, 3), "± " + c.sd.toFixed(3)), tipRow(null, "Measured", `${fnum(c.raw, t.dp)} ± ${fnum(c.rawSd, t.dp)}`, t.unit)]), () => hideTip(plot));
        svg.append(g, hit);
      });
      svg.append(s("text", { x: ox, y: rows[2] + 4, class: "lbl" }, "ServeEvolve, seeds 0 to 2"));
      const g = s("g", { class: "s-se wipe" });
      SE.gh200.seeds.filter(d => d.task === task).forEach(d => {
        const x = X(t.up ? d.v / base : base / d.v), dot = mk("circle", x, rows[2], 5.6);
        dot.classList.add("pt");
        hover(dot, e => showTip(plot, e, [
          tipTitle(`ServeEvolve seed ${d.seed} on ${t.name}`),
          tipRow("s-se", "Result", `${fnum(d.v, t.dp)} ${t.unit}`, `(${fx(d.x)})`),
          tipRow(null, "Rounds", String(d.rounds)),
          tipRow(null, "Gain from control-plane", d.ctrl + "%"),
          tipRow(null, "Gain from data-plane", d.data + "%"),
          tipRow(null, "Active GPU", d.gpuH.toFixed(1) + " node-h")]), () => hideTip(plot));
        g.append(dot, s("text", { x, y: rows[2] - 10, class: "lbl-m halo", "text-anchor": "middle" }, String(d.seed)));
      });
      svg.append(g);
    });
    return svg;
  }

  /* --- code versus flags, and the layer split on both platforms --- */
  function drawDecomp(w) {
    const plot = $("#res-plot"), W = Math.max(w, 600), two = W >= 900, gapX = 60, pw = two ? (W - gapX) / 2 : W;
    const CF = SE.codeFlag, kinds = [["flag", "Flags only", "k-flag"], ["code", "Code only", "k-code"], ["joint", "Joint", "k-joint"]];
    const A = { top: 50, pitch: 17, gap: 15 }, HA = A.top + CF.cols.length * (3 * A.pitch + A.gap) + 22;

    const miRow = i => Object.assign({ plat: "mi300a", label: "4×MI300A, 3 seeds", x: SE.series.normOpt.se.m[i] }, SE.layers[i]);
    const ghRows = task => SE.gh200.seeds.filter(d => d.task === task).map(d => ({ plat: "gh200", label: `4×GH200, seed ${d.seed}`, name: SE.tasks[task].name, ctrl: d.ctrl, cross: 0, data: d.data, x: d.x, seed: d }));
    const B = [{ head: "GRPO RL" }, miRow(1), ...ghRows("rl"), { head: "Coding Turn" }, miRow(2), ...ghRows("turn"), { head: "Mooncake Chat" }, miRow(0), { head: "Coding Batch" }, miRow(3)];
    const HB = 50 + B.reduce((n, r) => n + (r.head ? 25 : 22), 0) + 26;
    const oyB = two ? 0 : HA + 26, oxB = two ? pw + gapX : 0;
    const svg = svgRoot(W, two ? Math.max(HA, HB) : oyB + HB, w, "Left: flag-only, code-only, and joint speedups per task. Right: share of each verified gain by layer.");

    /* panel A */
    const LA = 176, XA = lin(0.9, 1.7, LA, pw - 46);
    svg.append(s("text", { x: 0, y: 15, class: "lbl-b" }, "Code versus flags, 4×MI300A"));
    svg.append(s("text", { x: 0, y: 32, class: "ax-t" }, "Speedup over Best swept, 12 runs"));
    [1.2, 1.4, 1.6].forEach(v => svg.append(s("line", { x1: XA(v), x2: XA(v), y1: A.top - 6, y2: HA - 26, class: "ax-grid" })));
    svg.append(s("line", { x1: XA(1), x2: XA(1), y1: A.top - 6, y2: HA - 26, class: "ref-line" }));
    [1, 1.2, 1.4, 1.6].forEach(v => svg.append(s("text", { x: XA(v), y: HA - 9, class: "ax-t", "text-anchor": "middle" }, v.toFixed(1) + "×")));
    CF.cols.forEach((name, i) => {
      const y0 = A.top + i * (3 * A.pitch + A.gap), prod = CF.flag[i] * CF.code[i];
      svg.append(s("text", { x: 0, y: y0 + A.pitch + 8, class: i === 4 ? "lbl-b" : "ax-l" }, name));
      kinds.forEach(([key, label, cls], k) => {
        const v = CF[key][i], y = y0 + k * A.pitch, g = s("g", { class: cls });
        g.append(s("text", { x: LA - 10, y: y + 10, class: "ax-t", "text-anchor": "end" }, label));
        g.append(bar(XA(1), XA(v), y + 1, 11, 3));
        g.append(s("text", { x: Math.max(XA(v), XA(1)) + 6, y: y + 10.5, class: (key === "joint" ? "lbl-b" : "lbl") + " halo val" }, fx(v, 3)));
        svg.append(g);
      });
      svg.append(s("line", { x1: XA(prod), x2: XA(prod), y1: y0 + 2 * A.pitch - 2, y2: y0 + 3 * A.pitch - 1, class: "tick-ink val" }));
      const hit = s("rect", { x: 0, y: y0 - 4, width: pw, height: 3 * A.pitch + 8, class: "hit cell" });
      hover(hit, e => showTip(plot, e, [tipTitle(name),
        tipRow("k-flag", "Flag changes on stock code", fx(CF.flag[i], 3)), tipRow("k-code", "Evolved code, swept flags", fx(CF.code[i], 3)),
        tipRow("k-joint", "Joint", fx(CF.joint[i], 3)), tipRow(null, "Flags only × code only", fx(prod, 3)),
        tipNote("The black tick marks the product of the two separate speedups: the joint result if code and flags did not interact.")]), () => hideTip(plot));
      svg.append(hit);
    });

    /* panel B */
    const LB = 148, x0 = oxB + LB, x1 = oxB + pw - 52, XB = lin(0, 100, x0, x1);
    svg.append(s("text", { x: oxB, y: oyB + 15, class: "lbl-b" }, "Which layer produced the verified gain"));
    svg.append(s("text", { x: oxB, y: oyB + 32, class: "ax-t" }, "Share of each run's gain, by layer of the promoted commits"));
    let y = oyB + 44;
    B.forEach(r => {
      if (r.head) { svg.append(s("text", { x: oxB, y: y + 18, class: "ax-l" }, r.head)); y += 25; return; }
      const g = s("g", { class: r.plat === res.hw ? null : "dim" });
      g.append(s("text", { x: oxB + 10, y: y + 14, class: "ax-t" }, r.label));
      let acc = 0;
      [["ctrl", "k-ctrl"], ["cross", "k-cross"], ["data", "k-data"]].forEach(([key, cls]) => {
        const v = r[key];
        if (!v) return;
        const a = XB(acc) + (acc ? 1 : 0), b = XB(acc + v) - (acc + v < 99.9 ? 1 : 0);
        g.append(s("rect", { x: a, y: y + 3, width: Math.max(1.5, b - a), height: 15, rx: 2, class: "bar " + cls, style: `transform-origin:${x0}px ${y}px` }));   /* the stack grows as one from 0% */
        if (b - a > 34) g.append(s("text", { x: a + 6, y: y + 14.5, class: "seg-t val" + (key === "data" ? " ink" : "") }, (v % 1 ? v.toFixed(1) : v) + "%"));
        acc += v;
      });
      g.append(s("text", { x: x1 + 8, y: y + 14, class: "lbl val" }, fx(r.x)));
      const hit = s("rect", { x: oxB, y: y, width: pw, height: 22, class: "hit cell" });
      hover(hit, e => {
        const rows = [tipTitle(`${r.name} on ${r.label}`), tipRow("k-ctrl", "Control-plane", r.ctrl + "%")];
        if (r.cross) rows.push(tipRow("k-cross", "Cross-layer", r.cross + "%"));
        rows.push(tipRow("k-data", "Data-plane", r.data + "%"));
        rows.push(tipRow(null, "Speedup over Best swept", fx(r.x), r.seed ? `${r.seed.rounds} rounds` : "optimization split"));
        showTip(plot, e, rows);
      }, () => hideTip(plot));
      svg.append(g, hit);
      y += 22;
    });
    [0, 50, 100].forEach(v => svg.append(s("text", { x: XB(v), y: y + 17, class: "ax-t", "text-anchor": v === 0 ? "start" : v === 100 ? "end" : "middle" }, v + "%")));
    return svg;
  }

  const RES_TEXT = {
    e2e: {
      mi300a: ["End-to-end speedup over Best swept", "Four tasks on 4×MI300A serving Qwen3.8-27B. Each bar starts at the Best swept baseline (1.0×) and extends right when the system is faster."],
      gh200: ["End-to-end speedup over Best swept", "RL and Coding Turn on 4×GH200. The same loop and prompts, with no simulator porting."]
    },
    traj: {
      mi300a: ["Verified score during a 24 h search", "Every step is a commit that passed paired replay on GPUs. All 12 runs were taken to 24\u00a0h."],
      gh200: ["The six ServeEvolve runs on 4×GH200", "The paper reports each GH200 run's verified end point, shown here, and full trajectories for MI300A."]
    },
    decomp: {
      mi300a: ["Where the gain comes from", "Code versus flags on MI300A, and the layer split on both platforms. Rows for the selected platform are emphasized."],
      gh200: ["Where the gain comes from", "Code versus flags on MI300A, and the layer split on both platforms. Rows for the selected platform are emphasized."]
    }
  };
  const RES_NOTE = {
    e2e: {
      mi300a: "Five clean replays per system; agentic rows are 3-seed means with ±1 SD whiskers. ↑ higher is better, ↓ lower is better; bars are oriented so that right of the 1.0× line is always faster than Best swept. All columns share one scale, so bar lengths compare across tasks, and each column is as wide as its largest value needs. Default's held-out Coding Turn bar (0.57×) runs past the left end of the axis and is cut with a break mark. Per-task bars use per-seed scores where the paper's data records them and the ratio of table means otherwise (whiskers scaled to first order); the Geomean column is the paper's reported value. † With fallback: failed or stalled held-out seeds count as 1.0× (2 of 12 SA+SE, 1 of 12 Bo4+SE, 1 of 12 ServeEvolve), and a partially stalled seed averages its valid replays (Bo4+SE RL held-out: 4,370 ± 39 after 1 of 5 seed-0 replays stalled). ‡ 8 of 12 Engram runs fail on hardware and count as 1.0×. * Coding tasks only.",
      gh200: "Two-run verified optimization scores, 3-seed mean ±1 SD, from a 17.7 to 23.6 h search cap. The paper's GH200 table reports the optimization split, so the held-out toggle is disabled here. ServeEvolve bars average the three per-seed scores; SA+SE bars are the ratio of table means. * Coding Turn only."
    },
    traj: {
      mi300a: "3-seed mean per task (12 runs for the geomean). The open ring marks where the default patience rule (P=3) stops the search; the star is the separate five-replay confirmation, which is why it can sit off the in-loop line (Coding Turn: 1.12× against 1.21× in the loop). In the budget view, baseline markers sit at each system's mean spend and five-replay score, and lines show the mean best-so-far score as spend accumulates. 24h Flag Sweep starts from Default.",
      gh200: "Two-run verified scores. Coding Turn seed 0 stayed on control-plane policies and finished near baseline (1.01×); seeds 1 and 2 found the FlashAttention-3 prefill kernels and reached 1.32× and 1.35×."
    },
    decomp: {
      mi300a: "Left: five-replay optimization scores, ratio of 3-seed means, from the paper's code-versus-flag table (MI300A only). That table's Joint row differs slightly from the main results table (Coding Turn 1.173× against 1.12×, geomean 1.374× against 1.354×); the paper reports both. Right: on MI300A most of the gain is data-plane on every task. On GH200, where stock CUDA GEMMs already run dense projections efficiently, RL gains are 79 to 100% control-plane, while the two winning Coding Turn seeds are 98 to 100% data-plane.",
      gh200: "Left: five-replay optimization scores, ratio of 3-seed means, from the paper's code-versus-flag table (MI300A only). That table's Joint row differs slightly from the main results table (Coding Turn 1.173× against 1.12×, geomean 1.374× against 1.354×); the paper reports both. Right: on MI300A most of the gain is data-plane on every task. On GH200, where stock CUDA GEMMs already run dense projections efficiently, RL gains are 79 to 100% control-plane, while the two winning Coding Turn seeds are 98 to 100% data-plane."
    }
  };

  /* in the wall-clock view only ServeEvolve, Bo4+SE, and the flag sweep have a multi-step line */
  function trajLegend() {
    const legend = $("#res-legend"), geo = res.traj === "geo";
    legend.replaceChildren();
    TRAJ.forEach(t => {
      const b = h("button", { type: "button", "aria-pressed": String(!res.off.has(t.id)), title: SE.systems[t.id].what },
        swatch(SE.systems[t.id].cls, { band: t.id === "se", dash: t.dash, shape: t.shape, thin: t.id !== "se", line: geo || !t.shape || t.id === "bo4" }), t.name);
      b.addEventListener("click", () => {
        if (res.off.has(t.id)) res.off.delete(t.id); else res.off.add(t.id);
        b.setAttribute("aria-pressed", String(!res.off.has(t.id)));
        marks();
        resChart.redraw();
      });
      legend.append(h("li", null, b));
    });
    const stop = legendItem("s-se", { line: false, shape: "circle", open: true }, "Auto-stop (P=3), ServeEvolve");
    const star = legendItem("", { line: false, shape: "star" }, "5-replay score (ServeEvolve, 24h Flag Sweep)");
    star.firstChild.style.setProperty("--c", "var(--ink-2)");
    const marks = () => { stop.hidden = res.off.has("se"); star.hidden = res.off.has("se") && res.off.has("sweep"); };
    marks();
    legend.append(stop, star, legendItem("", { ref: true }, "Best swept"), legendItem("", { ref: true, dash: "2 4" }, "Default"));
  }

  function setupRes(entrance) {
    const gh = res.hw === "gh200", ctl = $("#res-ctl"), legend = $("#res-legend");
    res.lens = new Map();   /* a new platform or view: bars grow from the baseline, not from their last length */
    $("#res-title").textContent = RES_TEXT[res.view][res.hw][0];
    $("#res-sub").textContent = RES_TEXT[res.view][res.hw][1];
    $("#res-note").textContent = RES_NOTE[res.view][res.hw];
    ctl.replaceChildren(); legend.replaceChildren();

    if (res.view === "e2e") {
      ctl.append(
        h("span", { class: "ctl-label" }, "Split"),
        seg("Trace split", [{ id: 0, label: "Optimization" }, { id: 1, label: "Held-out", disabled: gh, title: gh ? "The GH200 table reports optimization scores" : null }], gh ? 0 : res.split, v => { res.split = v; resChart.redraw("anim"); }),
        h("span", { class: "ctl-label" }, "Labels"),
        seg("Bar labels", [{ id: "x", label: "Speedup ×" }, { id: "raw", label: "Raw units" }], res.labels, v => { res.labels = v; resChart.redraw("relabel"); }));
      legend.append(legendItem("", { base: true }, "Best swept (1.0×)"), legendItem("", { line: false, whisk: true }, "±1 SD across 3 seeds"),
        h("li", null, "Bold label: best in its column"));
    } else if (res.view === "traj" && !gh) {
      const sim = h("input", { type: "checkbox" });
      sim.checked = res.sim;
      sim.addEventListener("change", () => { res.sim = sim.checked; resChart.redraw(); });
      ctl.append(
        seg("Trajectory", [{ id: "geo", label: "Geomean ($ Budget)" }, { id: "chat", label: "Mooncake Chat" }, { id: "rl", label: "GRPO RL" }, { id: "turn", label: "Coding Turn" }, { id: "batch", label: "Coding Batch" }], res.traj, v => { res.traj = v; trajLegend(); resChart.redraw("anim"); }),
        h("label", { class: "chk" }, sim, "Show Engram's best simulated score"));
      trajLegend();
    } else if (res.view === "traj") {
      legend.append(legendItem("s-se", { line: false, shape: "circle" }, "ServeEvolve, one run"), legendItem("s-se", { line: false, shape: "dia", whisk: true }, "ServeEvolve, 3-seed mean ±1 SD"),
        legendItem("s-sa", { line: false, shape: "tri", whisk: true }, "SA+SE, 3-seed mean ±1 SD"), legendItem("", { ref: true }, "Best swept (1.0×)"));
    } else {
      legend.append(legendItem("k-ctrl", { box: true }, "Control-plane"), legendItem("k-cross", { box: true }, "Cross-layer"), legendItem("k-data", { box: true }, "Data-plane"),
        h("li", null, h("i", { class: "sw tick" }), "Product of flags-only and code-only"), legendItem("", { ref: true }, "Best swept (1.0×)"));
    }
    resChart.redraw(entrance);
  }

  /* --- full tables --- */
  function tdVal(v, dp, bold) {
    if (!v) return h("td", { class: "r na" }, "—");
    const main = fnum(v[0], dp), td = h("td", { class: "r" }, bold ? h("b", null, main) : main);
    if (v[1] != null) td.append(h("span", { class: "sd" }, " ± " + (dp === 3 ? v[1].toFixed(3).replace(/^0/, "") : fnum(v[1], dp))));
    if (v[2]) td.append(h("sup", { class: "mk" }, MARK[v[2]]));
    return td;
  }
  const costCell = c => c ? h("td", { class: "r" }, `${c[0].toFixed(1)} / ${fusd(c[1])}`) : h("td", { class: "r na" }, "—");
  const sysHead = id => h("th", { scope: "row" }, SE.systems[id].name, h("small", null, SE.systems[id].what));

  function renderTable(hw, entrance) {
    const host = $("#tbl-main"), show = (...kids) => host.replaceChildren(h("div", { class: entrance }, kids));
    if (hw === "mi300a") {
      const M = SE.mi300a, cols = TASKS.concat("geo");
      const top = h("tr", { class: "grp" }, h("th", { rowspan: 2, scope: "col" }, "System"));
      const sub = h("tr");
      cols.forEach(c => {
        const t = SE.tasks[c];
        top.append(h("th", { colspan: 2, scope: "colgroup", class: "r" }, t ? t.name : "Geomean", h("small", null, t ? ` ${t.unit} ${t.up ? "↑" : "↓"}` : " × ↑")));
        sub.append(h("th", { class: "r", scope: "col" }, "Opt"), h("th", { class: "r", scope: "col" }, "Held"));
      });
      top.append(h("th", { rowspan: 2, class: "r", scope: "col" }, "Search cost", h("small", { class: "blk" }, "node-h / $")));
      const body = h("tbody");
      M.groups.forEach(g => {
        body.append(h("tr", { class: "band" }, h("th", { colspan: 12, scope: "rowgroup" }, g.title)));
        g.rows.forEach(id => {
          const tr = h("tr", { class: id === "se" ? "hero-row" : null }, h("th", { scope: "row", title: SE.systems[id].what }, SE.systems[id].name));
          cols.forEach(c => [0, 1].forEach(sp => tr.append(tdVal(M.rows[id][c] && M.rows[id][c][sp], c === "geo" ? 3 : SE.tasks[c].dp, M.best.includes(`${id}.${c}.${sp}`)))));
          tr.append(costCell(M.rows[id].cost));
          body.append(tr);
        });
      });
      show(
        h("div", { class: "scroll" }, h("table", { class: "tbl-min-lg" }, h("thead", null, top, sub), body)),
        h("p", { class: "fine" }, "Five clean replays; 3-seed mean ± SD for agentic rows. Search cost is incremental spend above the shared Best swept sweep, except 24h Flag Sweep, which is counted from Default. ServeEvolve is shown at the default P = 3 stopping rule; runs left to 24 h reach identical scores at 17.7 node-h / $413. * Coding tasks only. † With fallback: failed or stalled held-out seeds revert to 1.0× (2 of 12 SA+SE, 1 of 12 Bo4+SE, 1 of 12 ServeEvolve); without fallback the held-out geomeans are 1.190×, 1.317×, and 1.379×. A partially stalled seed averages its valid replays (Bo4+SE RL held-out: 4,370 ± 39 after 1 of 5 seed-0 replays stalled). ‡ 8 of 12 Engram runs fail on hardware and revert to 1.0×."));
    } else {
      const G = SE.gh200, body = h("tbody"), seeds = h("tbody");
      G.order.forEach(id => {
        const r = G.rows[id], bold = id === "se";
        const geo = h("td", { class: "r" }, bold ? h("b", null, fx(r.geo, 3)) : fx(r.geo, 3), r.turnOnly ? h("sup", { class: "mk" }, "*") : null);
        body.append(h("tr", { class: bold ? "hero-row" : null }, sysHead(id), tdVal(r.rl, 0, bold), tdVal(r.turn, 1, bold), geo, costCell(r.cost)));
      });
      G.seeds.forEach(d => {
        const t = SE.tasks[d.task], vs = G.seeds.filter(o => o.task === d.task).map(o => o.v), best = d.v === (t.up ? Math.max(...vs) : Math.min(...vs));
        seeds.append(h("tr", null, h("th", { scope: "row" }, t.name, h("small", null, `${t.unit} ${t.up ? "↑" : "↓"}`)), h("td", { class: "r" }, String(d.seed)), h("td", { class: "r" }, String(d.rounds)),
          h("td", { class: "r" }, best ? h("b", null, fnum(d.v, t.dp)) : fnum(d.v, t.dp)), h("td", { class: "r" }, fx(d.x)), h("td", { class: "r" }, d.ctrl + "%"), h("td", { class: "r" }, d.data + "%"), h("td", { class: "r" }, d.gpuH.toFixed(1))));
      });
      const th = (t, r) => h("th", { scope: "col", class: r ? "r" : null }, t);
      show(
        h("div", { class: "scroll" }, h("table", { class: "tbl-min-sm" },
          h("thead", null, h("tr", null, th("System"), th("GRPO RL, tok/s ↑", 1), th("Coding Turn, s ↓", 1), th("Geomean", 1), th("Search cost, node-h / $", 1))), body)),
        h("p", { class: "fine" }, "Two-run verified optimization scores; 3-seed mean ± SD; 17.7 to 23.6 h search cap. * Coding Turn only. Initial calibration matches held-out step latencies within 2.0 to 6.0% on GH200, versus 32 to 70% for SGLang's static roofline model, and ServeEvolve's RL standard deviation is 3.1× tighter than SA+SE's."),
        h("p", { class: "tbl-h" }, "All six ServeEvolve runs on 4×GH200"),
        h("div", { class: "scroll" }, h("table", { class: "tbl-min-md" },
          h("thead", null, h("tr", null, th("Task"), th("Seed", 1), th("Rounds", 1), th("Final, two-run", 1), th("Speedup", 1), th("Control-plane share", 1), th("Data-plane share", 1), th("Active GPU node-h", 1))), seeds)),
        h("p", { class: "fine" }, "Best swept is 7,979 tok/s on RL and 101.0 s on Coding Turn. Shares are the fraction of each run's verified gain from control-plane and data-plane commits. Mean 9.0 active GPU node-h and $344 per run."));
    }
  }

  function initResults() {
    resChart = chart($("#res-plot-in"), w => ({ e2e: drawE2E, traj: res.hw === "gh200" ? drawSeeds : drawTraj, decomp: drawDecomp })[res.view](w));
    wire($("#res-hw"), "hw", hw => { res.hw = hw; hideTip($("#res-plot")); setupRes("anim"); });
    wire($("#tbl-hw"), "hw", hw => renderTable(hw, "enter"));
    wire($("#res-view"), "view", v => { res.view = v; hideTip($("#res-plot")); setupRes("anim"); });
    setupRes();
    renderTable("mi300a");
  }

  /* =====================================================================
     02  Architecture stage selector
     ===================================================================== */
  function initStages() {
    const tabs = $$("#stage-tabs button"), hots = $$("#arch .hot"), wires = $$("#arch .wire"), panels = $$("#arch .stage-panel");
    const pick = id => {
      tabs.forEach(b => b.setAttribute("aria-selected", String(b.dataset.stage === id)));
      hots.forEach(g => { g.classList.toggle("on", g.dataset.stage === id); g.setAttribute("aria-pressed", String(g.dataset.stage === id)); });
      /* data-st lists the stages a connector touches */
      wires.forEach(g => g.classList.toggle("on", g.dataset.st.split(" ").includes(id)));
      reveal(panels, p => p.dataset.stage === id);
    };
    wire($("#stage-tabs"), "stage", pick);
    hots.forEach(g => {
      g.addEventListener("click", () => pick(g.dataset.stage));
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(g.dataset.stage); } });
    });
    pick("live");
  }

  /* =====================================================================
     03  Diff viewer
     ===================================================================== */
  function initCode() {
    $$(".diff[data-diff]").forEach(box => {
      const d = SE.diffs[box.dataset.diff], body = h("div");
      d.lines.forEach(([kind, text, note]) => {
        if (kind === "f") body.append(h("span", { class: "dl file" }, text, note ? h("em", null, note) : null));
        else if (kind === "n") body.append(h("span", { class: "dl note" }, text));
        else body.append(h("span", { class: "dl" + (kind === "+" ? " add" : kind === "-" ? " del" : ""), "data-s": kind === "-" ? "−" : kind }, text));
      });
      box.append(h("div", { class: "diff-head" }, h("b", null, d.title), h("span", null, d.tag)),
        h("div", { class: "diff-body", tabindex: 0, role: "group", "aria-label": "Code diff: " + d.title }, body));
    });
    const card = $("#code-card"), grid = $(".diff-grid", card), caseBar = $("#code-case"), st = { mode: "vendor", cs: "objective" };
    const show = () => reveal([grid, caseBar, ...$$(".case", card)], p => p === grid ? st.mode === "vendor" : st.mode === "cases" && (p === caseBar || p.dataset.case === st.cs));
    wire($("#code-mode"), "mode", v => { st.mode = v; show(); });
    wire(caseBar, "case", v => { st.cs = v; show(); });
    show();
  }

  /* =====================================================================
     04  Funnel, resource split, lifecycle cases
     ===================================================================== */
  const DARK_INK = ["c-rev", "c-skip", "c-par", "c-r1", "c-r2", "c-kern", "c-gpu", "c-expl", "c-misc"];
  const inkCls = cls => cls + (DARK_INK.includes(cls) ? " dark-ink" : "");

  function initFunnel() {
    const total = SE.funnel.reduce((n, f) => n + f.n, 0);
    const halves = [h("div", { class: "segbar" }), h("div", { class: "segbar" })];
    const bar = h("div", { class: "split-bar", role: "group", "aria-label": `Outcome of all ${total} branches` }), list = h("ul", { class: "fn-list" });
    const pick = i => {
      $$("button", bar).forEach((b, j) => { b.classList.toggle("on", j === i); b.setAttribute("aria-pressed", String(j === i)); });
      $$("li", list).forEach((li, j) => { li.classList.toggle("on", j === i); $("button", li).setAttribute("aria-expanded", String(j === i)); });
    };
    SE.funnel.forEach((f, i) => {
      const pct = (f.n / total * 100).toFixed(1) + "%";
      const b = h("button", { type: "button", class: inkCls(f.cls), style: `--w:${f.n}`, title: `${f.name}: ${f.n} (${pct})`, "aria-label": `${f.name}: ${f.n} branches, ${pct}` }, f.n / total >= 0.05 ? String(f.n) : "");
      const row = h("button", { type: "button", "aria-expanded": "false" }, h("i"), h("span", null, f.name), h("span", { class: "n" }, String(f.n)), h("span", { class: "p" }, pct));
      b.addEventListener("click", () => pick(i));
      row.addEventListener("click", () => pick(i));
      halves[i < 2 ? 0 : 1].append(b);   /* the first two outcomes end before any full GPU replay */
      list.append(h("li", { class: f.cls }, row, h("p", { class: "d" }, f.d)));
    });
    const pre = SE.funnel[0].n + SE.funnel[1].n;
    const half = (k, n, c, text) => h("div", { style: `--w:${n}` }, halves[k], h("p", { class: "brace", style: `--c:var(${c})`, "aria-hidden": "true" }, text));
    bar.append(half(0, pre, "--sky", `${pre} filtered before any full GPU replay`), half(1, total - pre, "--verm", `${total - pre} left for GPU verification`));
    $("#funnel").append(bar, list);
    pick(0);
  }
  function initResources() {
    SE.resources.forEach(r => {
      const bar = h("div", { class: "segbar static", role: "img", "aria-label": `${r.title}: ` + r.parts.map(p => `${p.name} ${p.v}%`).join(", ") });
      const pct = p => p.v.toFixed(p.v < 1 ? 2 : 1) + "%";
      r.parts.forEach(p => bar.append(h("span", { class: inkCls(p.cls), style: `--w:${p.v}`, title: `${p.name}: ${pct(p)}` }, p.v >= 16 ? pct(p) : "")));
      $("#resource").append(h("figure", { class: "res" }, h("div", { class: "res-h" }, r.title, h("span", null, r.total)), bar,
        h("ul", { class: "res-key" }, r.parts.map(p => h("li", { class: p.cls }, h("i"), `${p.name}, ${pct(p)}`)))));
    });
  }
  function initLife() {
    const panels = $$("#life-card .life");
    wire($("#life-tabs"), "life", v => reveal(panels, p => p.dataset.life === v));
  }

  /* =====================================================================
     05  Patience, fleet payback, drift
     ===================================================================== */
  const readRow = (label, value, small, big) => h("div", { class: big ? "big" : null }, h("dt", null, label), h("dd", null, value, small ? h("small", null, " " + small) : null));

  function initPatience() {
    const P = SE.series.pareto, st = { p: 2, x: "usd" }, plot = $("#pat-plot"), host = scrollHost(plot);
    const setSeg = wire($("#pat-seg"), "p", v => pick(+v));
    function readout() {
      const p = P.points[st.p], full = last(P.points);
      $("#pat-read").replaceChildren(
        readRow("Geomean speedup, optimization", fx(p.opt), null, true),
        readRow("Geomean speedup, held-out", fx(p.held)),
        readRow("Share of the 24 h gain", (p.gain % 1 ? p.gain.toFixed(1) : p.gain) + "%"),
        readRow("Runs passing held-out checks", p.pass.replace("/", " of ")),
        readRow("Wall-clock", p.wall.toFixed(1) + " h"),
        readRow("Active GPU", p.gpuH.toFixed(1) + " node-h"),
        readRow("Spend per run", fusd(p.usd), `GPU ${fusd(p.cGpu)}, LLM ${fusd(p.cLlm)}`),
        readRow("Saved versus running 24 h", fusd(full.usd - p.usd), `(${p.savedUsd.toFixed(1)}%)`));
    }
    function pick(i) { st.p = i; setSeg(String(i)); readout(); c.redraw("pick"); }
    const c = chart(host, w => {
      const usd = st.x === "usd", W = Math.max(w, 520), H = 350, m = { l: 52, r: 26, t: 28, b: 46 }, xMax = usd ? 450 : 24;
      const X = lin(0, xMax, m.l, W - m.r), Y = lin(1, 1.4, H - m.b, m.t), px = o => X(usd ? o.usd : o.wall);
      const svg = svgRoot(W, H, w, "Geomean speedup against search cost for each stopping rule, with SA+SE and Bo4+SE.");
      svg.append(s("text", { x: m.l, y: 12, class: "ax-l" }, "Geomean speedup over Best swept (optimization split)"));
      ticks(1, 1.4, 0.1).forEach(v => {
        svg.append(s("line", { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), class: v === 1 ? "ref-line" : "ax-grid" }));
        svg.append(s("text", { x: m.l - 8, y: Y(v) + 4, class: "ax-t", "text-anchor": "end" }, v.toFixed(1) + "×"));
      });
      ticks(0, xMax, usd ? 100 : 4).forEach(v => {
        svg.append(s("line", { x1: X(v), x2: X(v), y1: H - m.b, y2: H - m.b + 5, class: "ax-line" }));
        svg.append(s("text", { x: X(v), y: H - m.b + 19, class: "ax-t", "text-anchor": "middle" }, usd ? "$" + v : String(v)));
      });
      svg.append(s("line", { x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b, class: "ax-line" }));
      svg.append(s("text", { x: (m.l + W - m.r) / 2, y: H - 7, class: "ax-l", "text-anchor": "middle" }, usd ? "Incremental spend per run above Best swept ($)" : "Wall-clock time per run (h)"));

      const tip = (title, cls, o, extra) => e => showTip(plot, e, [tipTitle(title), tipRow(cls, "Geomean speedup", fx(o.opt || o.score, 3)), tipRow(null, "Spend", fusd(o.usd)), tipRow(null, "Wall-clock", o.wall.toFixed(1) + " h")].concat(extra ? [tipNote(extra)] : []));
      const base = [["sa", "tri", P.sa, "SA+SE", "One agent session, single round."], ["bo4", "square", P.bo4, "Bo4+SE", "Best of four independent sessions. Whisker: ±1 SD across runs."]];
      const marks = s("g", { class: "wipe" });
      svg.append(marks);
      base.forEach(([id, shape, o, name, note]) => {
        const g = s("g", { class: SE.systems[id].cls }), x = px(o), y = Y(o.score), sd = usd ? o.usdSd : o.wallSd;
        if (sd) g.append(whisker("x", X(Math.max(0, (usd ? o.usd : o.wall) - sd)), X(Math.min(xMax, (usd ? o.usd : o.wall) + sd)), y, "whisk-c"));
        const dot = mk(shape, x, y, 6);
        hover(dot, tip(name, SE.systems[id].cls, o, note), () => hideTip(plot));
        g.append(dot, s("text", { x, y: id === "bo4" ? y - 12 : y + 21, class: "lbl halo", "text-anchor": "middle" }, `${name} ${fx(o.score)}`));
        marks.append(g);
      });
      const g = s("g", { class: "s-se" });
      g.append(s("path", { d: "M" + P.points.map(o => `${px(o)},${Y(o.opt)}`).join("L"), class: "ser" }));
      /* P=3, P=4, and 24 h overlap, so hover and click go to the point whose centre is nearest the pointer */
      const near = e => { const x = svgX(svg, e, W); return P.points.reduce((best, o, i) => Math.abs(px(o) - x) < Math.abs(px(P.points[best]) - x) ? i : best, 0); };
      const seTip = e => { const o = P.points[near(e)]; tip(`ServeEvolve, ${o.label === "24h" ? "run to 24 h" : o.label}`, "s-se", o, `${o.gain}% of the 24 h gain; ${o.pass.replace("/", " of ")} runs pass held-out checks.`)(e); };
      P.points.map((o, i) => i).sort((a, b) => (a === st.p) - (b === st.p)).forEach(i => {
        const o = P.points[i], dot = mk("circle", px(o), Y(o.opt), i === st.p ? 7.5 : 5, (i === st.p ? "cur " : "open ") + "pt");
        dot.setAttribute("aria-hidden", "true");   /* pointer-only; the stopping-rule buttons are the accessible control */
        hover(dot, seTip, () => hideTip(plot));
        dot.addEventListener("click", e => pick(near(e)));
        g.append(dot);
      });
      /* P=3, P=4, and 24 h land within a few dollars of each other, so they share one label */
      g.append(s("text", { x: px(P.points[0]) - 4, y: Y(P.points[0].opt) - 13, class: "lbl-b halo", "text-anchor": "end" }, "P=1"));
      g.append(s("text", { x: px(P.points[1]) + 9, y: Y(P.points[1].opt) + 17, class: "lbl-b halo" }, "P=2"));
      g.append(s("text", { x: px(P.points[2]) - 4, y: Y(P.points[2].opt) - 13, class: "lbl-b halo", "text-anchor": "end" }, "P=3, P=4, 24h"));
      marks.append(g);
      return svg;
    });
    wire($("#pat-x"), "x", v => { st.x = v; c.redraw("anim"); });
    readout();
  }

  function initFleet() {
    const st = { n: 8, task: "rl" }, plot = $("#fleet-plot"), host = scrollHost(plot), slider = $("#fleet-n");
    const d = (task, key, n) => SE.fleet[task][key] / n;
    function readout() {
      const F = SE.fleet[st.task];
      $("#fleet-out").replaceChildren(String(st.n), h("small", null, ` ${st.n === 1 ? "node" : "nodes"} / ${st.n * 4} GPUs`));
      const days = v => v >= 48 ? `(${(v / 24).toFixed(1)} days)` : null;
      $("#fleet-read").replaceChildren(
        readRow("Break-even, GPU search time only", fhours(d(st.task, "d1Gpu", st.n)), days(d(st.task, "d1Gpu", st.n)), true),
        readRow("Break-even, all GPU, CPU, and LLM spend", fhours(d(st.task, "d1All", st.n)), days(d(st.task, "d1All", st.n)), true),
        readRow("Capacity freed per serving hour", ((F.s - 1) * st.n).toFixed(1) + " node-h"),
        readRow("Verified speedup S", fx(F.s, 3)),
        readRow("Search cost, GPU only", F.hGpu.toFixed(2) + " node-h"),
        readRow("Search cost, all-in", F.hAll.toFixed(2) + " node-h", `(${fusd(F.usd)} at $16 per node-h)`));
    }
    const c = chart(host, w => {
      const W = Math.max(w, 520), H = 350, m = { l: 52, r: 156, t: 28, b: 46 };
      const X = logScale(1, 64, m.l, W - m.r), Y = logScale(0.3, 200, H - m.b, m.t);
      const svg = svgRoot(W, H, w, "Break-even serving hours against fleet size on log axes, for both workloads.");
      svg.append(s("text", { x: m.l, y: 12, class: "ax-l" }, "Serving hours until the search is repaid (log scale)"));
      [0.5, 1, 2, 5, 10, 20, 50, 100].forEach(v => {
        svg.append(s("line", { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), class: "ax-grid" }));
        svg.append(s("text", { x: m.l - 8, y: Y(v) + 4, class: "ax-t", "text-anchor": "end" }, v + " h"));
      });
      [1, 2, 4, 8, 16, 32, 64].forEach(v => {
        svg.append(s("line", { x1: X(v), x2: X(v), y1: H - m.b, y2: H - m.b + 5, class: "ax-line" }));
        svg.append(s("text", { x: X(v), y: H - m.b + 19, class: "ax-t", "text-anchor": "middle" }, String(v)));
      });
      svg.append(s("line", { x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b, class: "ax-line" }));
      svg.append(s("text", { x: (m.l + W - m.r) / 2, y: H - 7, class: "ax-l", "text-anchor": "middle" }, "Fleet size N (4×MI300A nodes, log scale)"));

      svg.append(s("line", { x1: X(st.n), x2: X(st.n), y1: m.t, y2: H - m.b, class: "guide" }));
      const labels = [];
      ["rl", "batch"].forEach(task => {
        const sel = task === st.task, g = s("g", { class: sel ? "s-se wipe" : "s-def" });
        [["d1Gpu", null, "GPU only"], ["d1All", "6 4", "all-in"]].forEach(([key, dash, label]) => {
          g.append(s("line", { x1: X(1), y1: Y(d(task, key, 1)), x2: X(64), y2: Y(d(task, key, 64)), class: "ser" + (sel ? "" : " thin"), "stroke-dasharray": dash }));
          labels.push({ y: Y(d(task, key, 64)), text: `${SE.fleet[task].name}, ${label}`, sel });
          if (sel) g.append(mk("circle", X(st.n), Y(d(task, key, st.n)), 5.5));
        });
        svg.append(g);
      });
      spread(labels, 14, m.t + 8, H - m.b - 2).forEach(o => svg.append(s("text", { x: W - m.r + 8, y: o.y + 4, class: o.sel ? "lbl" : "lbl-m" }, o.text)));
      /* the four lines are parallel and about 20px apart, so the selected values are written at the top of the guide, where no line passes */
      const side = st.n <= 8 ? 1 : -1;
      svg.append(s("text", { x: X(st.n) + 8 * side, y: m.t + 11, class: "lbl-b halo", "text-anchor": side > 0 ? "start" : "end" }, `${fhours(d(st.task, "d1All", st.n))} all-in, ${fhours(d(st.task, "d1Gpu", st.n))} GPU only`));

      const cross = s("line", { y1: m.t, y2: H - m.b, class: "cross", visibility: "hidden" });
      const hit = s("rect", { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, class: "hit", "aria-hidden": "true" });   /* pointer-only; the slider is the accessible control */
      const nAt = e => clamp(Math.round(Math.pow(64, (svgX(svg, e, W) - m.l) / (W - m.l - m.r))), 1, 64);
      let shown = null;   /* N in the tooltip; a tap's click can land a few px from its pointerdown, so the click applies this value */
      hover(hit, e => {
        const n = shown = nAt(e);
        cross.setAttribute("x1", X(n)); cross.setAttribute("x2", X(n)); cross.setAttribute("visibility", "visible");
        const rows = [tipTitle(`${n} ${n === 1 ? "node" : "nodes"} (${n * 4} GPUs)`)];
        ["rl", "batch"].forEach(task => {
          const cls = task === st.task ? "s-se" : "s-def";
          rows.push(tipRow(cls, `${SE.fleet[task].name}, GPU only`, fhours(d(task, "d1Gpu", n))), tipRow(cls, `${SE.fleet[task].name}, all-in`, fhours(d(task, "d1All", n))));
        });
        rows.push(tipNote("Click to set the fleet size."));
        showTip(plot, e, rows);
      }, () => { shown = null; cross.setAttribute("visibility", "hidden"); hideTip(plot); });
      hit.addEventListener("click", e => { st.n = shown ?? nAt(e); slider.value = st.n; readout(); c.redraw(); });
      svg.append(cross, hit);
      return svg;
    });
    slider.addEventListener("input", () => { st.n = +slider.value; readout(); c.redraw(); });
    wire($("#fleet-task"), "task", v => { st.task = v; readout(); c.redraw("anim"); });
    readout();
  }

  function initDrift() {
    const st = { view: "load" }, plot = $("#drift-plot"), host = scrollHost(plot), legend = $("#drift-legend"), notes = $$("#drift-card .note-col > div");
    const LOAD = [["se", "s-se", "ServeEvolve, frozen commits", "circle", null], ["swept", "s-swept", "Best swept", "square", null], ["def", "s-def", "Default", "tri", "5 4"]];

    function drawLoad(w) {
      const D = SE.series.load, W = Math.max(w, 540), H = 360, m = { l: 52, r: 150, t: 28, b: 46 };
      const X = lin(0.64, 1.36, m.l, W - m.r), Y = lin(0, 1.5, H - m.b, m.t);
      const svg = svgRoot(W, H, w, "Held-out geomean against arrival rate for ServeEvolve, Best swept, and Default.");
      svg.append(s("text", { x: m.l, y: 12, class: "ax-l" }, "Held-out geomean, relative to Best swept at 1.0× load"));
      ticks(0, 1.5, 0.5).forEach(v => {
        svg.append(s("line", { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), class: v === 1 ? "ref-line" : "ax-grid" }));
        svg.append(s("text", { x: m.l - 8, y: Y(v) + 4, class: "ax-t", "text-anchor": "end" }, v ? v.toFixed(1) + "×" : "0"));
      });
      D.scales.forEach(v => {
        svg.append(s("line", { x1: X(v), x2: X(v), y1: H - m.b, y2: H - m.b + 5, class: "ax-line" }));
        svg.append(s("text", { x: X(v), y: H - m.b + 19, class: "ax-t", "text-anchor": "middle" }, fx(v)));
      });
      svg.append(s("line", { x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b, class: "ax-line" }));
      svg.append(s("text", { x: (m.l + W - m.r) / 2, y: H - 7, class: "ax-l", "text-anchor": "middle" }, "Arrival rate, relative to the trace the commits were evolved on"));
      svg.append(s("line", { x1: X(D.trigger), x2: X(D.trigger), y1: m.t, y2: H - m.b, class: "guide" }));
      svg.append(s("text", { x: X(D.trigger) + 6, y: m.t + 11, class: "ref-t" }, "drift monitor triggers"));

      const labels = [];
      LOAD.forEach(([id, cls, name, shape, dash]) => {
        const q = D[id], g = s("g", { class: cls + " wipe" });
        g.append(s("path", { d: "M" + D.scales.map((v, i) => `${X(v)},${Y(q.g[i])}`).join("L"), class: "ser" + (id === "se" ? "" : " thin"), "stroke-dasharray": dash }));
        D.scales.forEach((v, i) => {
          if (q.sd[i] > 0.012) g.append(whisker("y", Y(q.g[i] + q.sd[i]), Y(q.g[i] - q.sd[i]), X(v), "whisk-c"));
          g.append(mk(shape, X(v), Y(q.g[i]), 5));
        });
        labels.push({ y: Y(last(q.g)), text: `${name.split(",")[0]} ${fx(last(q.g))}`, bold: id === "se" });
        svg.append(g);
      });
      spread(labels, 15, m.t + 8, H - m.b - 2).forEach(o => svg.append(s("text", { x: X(1.3) + 12, y: o.y + 4, class: o.bold ? "lbl-b" : "lbl" }, o.text)));
      const bx = X(1.3) - 16, ya = Y(last(D.se.g)) + 9, yb = Y(last(D.swept.g)) - 9;
      svg.append(s("path", { d: `M${bx - 4},${ya}H${bx}V${yb}H${bx - 4}`, class: "whisk" }));
      svg.append(s("text", { x: bx - 8, y: ya + 12, class: "lbl-b halo", "text-anchor": "end" }, `${fx(last(D.se.same))} at the same load`));

      const cross = s("line", { y1: m.t, y2: H - m.b, class: "cross", visibility: "hidden" });
      const hit = s("rect", { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, class: "hit" });
      hover(hit, e => {
        const px = svgX(svg, e, W);
        let i = 0;
        D.scales.forEach((v, k) => { if (Math.abs(X(v) - px) < Math.abs(X(D.scales[i]) - px)) i = k; });
        cross.setAttribute("x1", X(D.scales[i])); cross.setAttribute("x2", X(D.scales[i])); cross.setAttribute("visibility", "visible");
        const raw = id => { const p = D[id].per; return `chat goodput ${p.chat.raw[i].toFixed(3)}, turn ${p.turn.raw[i].toFixed(1)} s, batch ${fnum(p.batch.raw[i])} s`; };
        showTip(plot, e, [tipTitle(`At ${fx(D.scales[i])} arrival rate`)]
          .concat(LOAD.map(([id, cls, name]) => tipRow(cls, name.split(",")[0], fx(D[id].g[i], 3), "± " + D[id].sd[i].toFixed(3))))
          .concat([tipRow(null, "ServeEvolve vs. Best swept here", fx(D.se.same[i])), tipNote(`ServeEvolve: ${raw("se")}.`), tipNote(`Best swept: ${raw("swept")}.`)]));
      }, () => { cross.setAttribute("visibility", "hidden"); hideTip(plot); });
      svg.append(cross, hit);
      return svg;
    }

    function drawWarm(w, key) {
      const D = SE.series[key], W = Math.max(w, 560), H = 360, m = { l: 52, r: 176, t: 28, b: 46 };
      const X = lin(0, 24, m.l, W - m.r), Y = lin(0, 1, H - m.b, m.t);
      const svg = svgRoot(W, H, w, "Chat goodput against hours since the warm restart, with static baselines.");
      svg.append(s("text", { x: m.l, y: 12, class: "ax-l" }, "Chat goodput under the drifted workload"));
      ticks(0, 1, 0.2).forEach(v => {
        svg.append(s("line", { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), class: "ax-grid" }));
        svg.append(s("text", { x: m.l - 8, y: Y(v) + 4, class: "ax-t", "text-anchor": "end" }, v.toFixed(1)));
      });
      ticks(0, 24, 4).forEach(v => {
        svg.append(s("line", { x1: X(v), x2: X(v), y1: H - m.b, y2: H - m.b + 5, class: "ax-line" }));
        svg.append(s("text", { x: X(v), y: H - m.b + 19, class: "ax-t", "text-anchor": "middle" }, String(v)));
      });
      svg.append(s("line", { x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b, class: "ax-line" }));
      svg.append(s("text", { x: (m.l + W - m.r) / 2, y: H - 7, class: "ax-l", "text-anchor": "middle" }, "Hours since the warm restart"));

      const refs = [["Before drift", D.pre, "1 4"], ["Prior swept flags", D.base.prior, null], ["Default", D.base.def, "2 4"]];
      if (D.base.reswept != null) refs.splice(2, 0, ["Fresh re-sweep", D.base.reswept, "8 3 2 3"]);
      const labels = refs.map(([name, v, dash]) => {
        svg.append(s("line", { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), class: "ref-line", "stroke-dasharray": dash }));
        return { y: Y(v), text: `${name} ${v.toFixed(3)}` };
      });
      labels.push({ y: Y(D.final[0]), text: `After re-evolution ${D.final[0].toFixed(3)}`, bold: true });
      spread(labels, 15, m.t + 8, H - m.b - 2).forEach(o => svg.append(s("text", { x: W - m.r + 8, y: o.y + 4, class: o.bold ? "lbl-b" : "lbl-m" }, o.text)));

      const g = s("g", { class: "s-se wipe" }), c01 = v => clamp(v, 0, 1);
      g.append(s("path", { d: stepBand(D.x, D.m.map((v, i) => c01(v - D.sd[i])), D.m.map((v, i) => c01(v + D.sd[i])), X, Y), class: "band" }));
      g.append(s("path", { d: stepPath(D.x, D.m, X, Y), class: "ser" }));
      g.append(mk("circle", X(D.p1.wall), Y(D.p1.score), 5.4, "open"));
      g.append(mk("star", X(D.wall), Y(D.final[0]), 5.4));
      g.append(s("text", { x: X(0) + 8, y: Y(D.start[0]) + 18, class: "lbl halo" }, `warm start ${D.start[0].toFixed(3)}`));
      g.append(s("text", { x: X(D.p1.wall) + 9, y: Y(D.p1.score) + 17, class: "lbl halo" }, `stop at ${D.p1.wall} h, ${fusd(D.p1.usd)}`));
      svg.append(g);

      const cross = s("line", { y1: m.t, y2: H - m.b, class: "cross", visibility: "hidden" });
      const hit = s("rect", { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, class: "hit" });
      hover(hit, e => {
        const px = clamp(svgX(svg, e, W), m.l, W - m.r), xv = (px - m.l) / (W - m.l - m.r) * 24;
        cross.setAttribute("x1", px); cross.setAttribute("x2", px); cross.setAttribute("visibility", "visible");
        showTip(plot, e, [tipTitle(`${xv.toFixed(1)} h after the warm restart`), tipRow("s-se", "Warm-started ServeEvolve", stepAt(D.x, D.m, xv).toFixed(3), "± " + stepAt(D.x, D.sd, xv).toFixed(3))]
          .concat(refs.map(([name, v]) => tipRow("s-def", name, v.toFixed(3)))));
      }, () => { cross.setAttribute("visibility", "hidden"); hideTip(plot); });
      svg.append(cross, hit);
      return svg;
    }

    /* The grid is plain HTML and does not depend on the width, so it is built once and the same node is shown again on every redraw. */
    let transferEl = null;
    function drawTransfer() {
      if (transferEl) return transferEl;
      const T = SE.series.transfer, names = TASKS.map(t => SE.tasks[t].name), read = $("#transfer-read");
      const grid = h("div", { class: "heat", role: "group", "aria-label": "Cross-task transfer matrix" }, h("span", { class: "hy" }), T.labels.map(l => h("span", { class: "hx" }, l)));
      T.rows.forEach((row, i) => {
        grid.append(h("span", { class: "hy" }, T.labels[i]));
        row.forEach((v, j) => {
          const b = h("button", { type: "button", "aria-pressed": "false", class: (v == null ? "to" : v >= 1 ? "pos" : "neg") + (i === j ? " diag" : "") });
          let text;
          if (v == null) { b.textContent = "Timeout"; text = `Commits evolved on ${names[i]} time out (over 3,600 s) when replayed on held-out ${names[j]}.`; }
          else {
            const p = Math.min(92, 10 + Math.abs(v - 1) / (v > 1 ? 0.66 : 0.83) * 82);
            b.style.setProperty("--c", `color-mix(in srgb, var(${v >= 1 ? "--cobalt" : "--verm"}) ${p.toFixed(0)}%, var(--panel))`);
            if (p > 70) b.classList.add("hi");   /* above this mix the fill is saturated enough to need the opposite ink */
            b.textContent = fx(v);
            text = i === j ? `Evolved and replayed on ${names[i]}: ${fx(v)} over Best swept on the held-out split.` + (i === 3 ? ` This value counts one failed seed as 1.0×; it is ${fx(T.batchNoFallback)} without that fallback.` : "")
              : `Commits evolved on ${names[i]}, replayed on held-out ${names[j]}: ${fx(v)} relative to Best swept.`;
          }
          b.setAttribute("aria-label", text);
          b.addEventListener("click", () => {
            $$("button", grid).forEach(o => { o.classList.toggle("on", o === b); o.setAttribute("aria-pressed", String(o === b)); });
            read.textContent = text;
          });
          grid.append(b);
        });
      });
      transferEl = h("div", { class: "enter" }, h("p", { class: "heat-ax" }, "Rows: task the commit was evolved on. Columns: held-out task it is replayed on. Values are speedups over Best swept on the target task."), grid);
      return transferEl;
    }

    const warmRead = (id, D) => $(id).replaceChildren(
      readRow("Warm start, before re-evolution", D.start[0].toFixed(3)),
      readRow("After re-evolution, 5 replays", D.final[0].toFixed(3), "± " + D.final[1].toFixed(3)),
      readRow(["Stopping at ", h("em", null, "P"), h("sub", null, "drift"), " = 1"], D.p1.score.toFixed(3), `${D.p1.wall} h, ${fusd(D.p1.usd)}`),
      readRow("Full 24 h re-evolution", fusd(D.usd), `${D.wall.toFixed(1)} h`));
    warmRead("#slo-read", SE.series.slo);
    warmRead("#surge-read", SE.series.surge);

    function legendFor(view) {
      if (view === "load") return LOAD.map(([, cls, name, shape, dash]) => legendItem(cls, { shape, dash, thin: cls !== "s-se" }, name)).concat([legendItem("", { line: false, whisk: true }, "±1 SD, 3 replays")]);
      if (view === "transfer") return [legendItem("", { box: true }, "Faster than Best swept"), legendItem("", { box: true }, "Slower than Best swept")].map((li, i) => { li.firstChild.style.setProperty("--c", i ? "var(--verm)" : "var(--cobalt)"); return li; }).concat([h("li", null, "Outlined: evolved and replayed on the same task")]);
      const out = [legendItem("s-se", { band: true }, "Warm-started ServeEvolve, 3-seed mean ±1 SD"), legendItem("s-se", { line: false, shape: "circle", open: true }, "Stop at drift patience 1"), legendItem("s-se", { line: false, shape: "star" }, "5-replay score"),
        legendItem("", { ref: true, dash: "1 4" }, "Before drift"), legendItem("", { ref: true }, "Prior swept flags")];
      if (view === "slo") out.push(legendItem("", { ref: true, dash: "8 3 2 3" }, "Fresh re-sweep"));
      return out.concat([legendItem("", { ref: true, dash: "2 4" }, "Default")]);
    }
    const c = chart(host, w => st.view === "load" ? drawLoad(w) : st.view === "transfer" ? drawTransfer() : drawWarm(w, st.view));
    wire($("#drift-tabs"), "drift", v => {
      st.view = v;
      hideTip(plot);
      reveal(notes, n => n.dataset.drift === v);
      legend.replaceChildren(...legendFor(v));
      c.redraw("anim");
    });
    legend.replaceChildren(...legendFor("load"));
  }

  /* =====================================================================
     06  BibTeX copy
     ===================================================================== */
  function initBib() {
    const btn = $("#bib-copy"), label = $("span", btn), pre = $("#bib-text");
    btn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(pre.textContent); }
      catch (e) {
        /* the async clipboard API needs a secure context; fall back to copying a selection */
        const range = document.createRange(), sel = getSelection();
        range.selectNodeContents(pre); sel.removeAllRanges(); sel.addRange(range);
        document.execCommand("copy");
        sel.removeAllRanges();
      }
      btn.classList.add("done"); label.textContent = "Copied";
      setTimeout(() => { btn.classList.remove("done"); label.textContent = "Copy"; }, 1800);
    });
  }

  /* The browser follows a deep link while the page is still being built, and the page height keeps changing until the web fonts are applied,
     so the target can end up off position. On a fresh navigation it is aligned once more when the layout is final, unless the reader has
     already started to interact. Smooth scrolling is switched on only after that, so the first jump is not animated toward a stale position. */
  let touched = false;
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach(t => window.addEventListener(t, () => { touched = true; }, { once: true, passive: true }));
  window.addEventListener("load", () => document.fonts.ready.then(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (target && !touched && nav && nav.type === "navigate") target.scrollIntoView();
    requestAnimationFrame(() => document.documentElement.classList.add("ready"));
  }));
  /* looping diagram motion runs only while its figure is on screen */
  const onScreen = new IntersectionObserver(entries => entries.forEach(e => e.target.classList.toggle("run", e.isIntersecting)));
  $$(".glance, #arch").forEach(el => onScreen.observe(el));
  initTheme(); initToc(); initResults(); initStages(); initCode(); initFunnel(); initResources(); initLife(); initPatience(); initFleet(); initDrift(); initBib();
})();

/* Deck engine: keyboard, pointer, and touch navigation, step reveals, hash routing, overview, theme, and fullscreen. */
(function () {
  "use strict";
  const root = document.documentElement, $ = id => document.getElementById(id);
  const slides = [...document.querySelectorAll(".slide")];
  const MAIN = slides.filter(s => s.id[0] === "s").length, BACK = slides.length - MAIN;
  const ACTS = [["A", "The problem", "S1–S4"], ["B", "The method", "S5–S12"], ["C", "What it discovered", "S13–S15"], ["D", "Results and open questions", "S16–S20"], ["X", "Backup", "B1–B8"]];
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let cur = -1, at = 0;

  /* per-slide metadata; each slide also carries its number for the printed version */
  const deck = slides.map((el, i) => {
    const stepped = [...el.querySelectorAll("[data-step]")].map(n => [n, +n.dataset.step]);
    const back = i >= MAIN, label = back ? "B" + (i - MAIN + 1) : String(i + 1);
    const h = el.querySelector("h2, h1").cloneNode(true);
    const badge = h.querySelector(".bk"); if (badge) badge.remove();
    const no = document.createElement("div");
    no.className = "print-no"; no.setAttribute("aria-hidden", "true"); no.textContent = back ? `${label} / B${BACK}` : `${label} / ${MAIN}`;
    el.appendChild(no);
    return { el, stepped, steps: Math.max(0, +el.dataset.steps || 0, ...stepped.map(s => s[1])), back, label, total: back ? "B" + BACK : String(MAIN), title: h.textContent.trim() };
  });

  /* ---------- progress rail ---------- */
  const rail = $("rail");
  const ticks = deck.map((d, i) => { const t = document.createElement("i"); if (i && d.el.dataset.act !== deck[i - 1].el.dataset.act) t.className = "gap"; rail.appendChild(t); return t; });

  /* ---------- showing a slide ---------- */
  function paintSteps() {
    const d = deck[cur];
    d.stepped.forEach(([n, k]) => n.classList.toggle("in", k <= at));
    d.el.dispatchEvent(new CustomEvent("deck:step", { detail: at }));
    $("btn-prev").disabled = cur === 0 && at === 0;
    $("btn-next").disabled = cur === deck.length - 1 && at === d.steps;
  }
  /* step: a number, or "all" to show the finished slide */
  function show(i, step) {
    i = Math.max(0, Math.min(deck.length - 1, i));
    const d = deck[i], changed = i !== cur;
    at = step === "all" ? d.steps : Math.max(0, Math.min(d.steps, step || 0));
    if (changed) {
      hideTip();
      if (cur >= 0) deck[cur].el.classList.remove("on");
      cur = i;
      d.el.classList.add("on");
      ticks.forEach((t, k) => { t.classList.toggle("done", k < i); t.classList.toggle("cur", k === i); });
      $("count").innerHTML = `${d.label} <span>/ ${d.total}</span>`;
      document.title = `${d.label}. ${d.title} | ServeEvolve Slides`;
      if (location.hash !== "#" + d.el.id) history.replaceState(null, "", "#" + d.el.id);
      window.scrollTo(0, 0);
    }
    paintSteps();
  }
  const next = () => { if (at < deck[cur].steps) { at++; paintSteps(); } else if (cur < deck.length - 1) show(cur + 1, 0); };
  const back = () => { if (at > 0) { at--; paintSteps(); } else if (cur > 0) show(cur - 1, "all"); };
  const jump = n => { if (cur + n >= 0 && cur + n < deck.length) show(cur + n, "all"); };
  const fromHash = () => deck.findIndex(d => "#" + d.el.id === location.hash.toLowerCase());

  /* ---------- theme, shared with the project page ---------- */
  const tbtn = document.querySelector(".theme-btn");
  const isDark = () => root.getAttribute("data-theme") === "dark";
  const setTheme = t => { root.setAttribute("data-theme", t); tbtn.setAttribute("aria-pressed", String(t === "dark")); };
  let fadeT = 0;
  function swapTheme(t) {
    if (still.matches) { setTheme(t); return; }
    if (document.startViewTransition) {
      root.classList.add("theming");
      const done = () => root.classList.remove("theming");
      document.startViewTransition(() => setTheme(t)).finished.then(done, done);
    } else {
      root.classList.add("theme-fade"); setTheme(t);
      clearTimeout(fadeT); fadeT = setTimeout(() => root.classList.remove("theme-fade"), 360);
    }
  }
  function toggleTheme() { const t = isDark() ? "light" : "dark"; try { localStorage.setItem("se-theme", t); } catch (e) { /* storage blocked: the choice lasts for this visit */ } swapTheme(t); }
  setTheme(isDark() ? "dark" : "light");
  window.addEventListener("storage", e => { if (e.key === "se-theme" && (e.newValue === "dark" || e.newValue === "light")) setTheme(e.newValue); });

  /* ---------- overview and help ---------- */
  const ov = $("overview"), help = $("help"), ovCards = [];
  ACTS.forEach(([k, name, range]) => {
    const act = document.createElement("div"); act.className = "ov-act";
    act.innerHTML = `<h3>${k === "X" ? name : "Act " + k}<small>${k === "X" ? range : name}</small></h3><div class="ov-g"></div>`;
    deck.forEach((d, i) => {
      if (d.el.dataset.act !== k) return;
      const b = document.createElement("button"); b.type = "button";
      const n = document.createElement("b"); n.textContent = d.back ? d.label : "S" + d.label;
      const t = document.createElement("span"); t.textContent = d.title;
      b.append(n, t);
      b.addEventListener("click", () => { ov.close(); show(i, "all"); });
      ovCards[i] = b; act.lastElementChild.appendChild(b);
    });
    $("ov").appendChild(act);
  });
  function toggleDialog(d) {
    if (d.open) { d.close(); return; }
    [ov, help].forEach(x => { if (x.open) x.close(); });
    if (d === ov) ovCards.forEach((b, i) => i === cur ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
    d.showModal();
    if (d === ov) ovCards[cur].focus();
  }
  [ov, help].forEach(d => d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); }));

  /* ---------- fullscreen ---------- */
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  function toggleFull() {
    if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const go = root.requestFullscreen || root.webkitRequestFullscreen;
    if (go) { const p = go.call(root); if (p && p.catch) p.catch(() => {}); }
  }
  let idleT = 0;
  const wake = () => { root.classList.remove("idle"); clearTimeout(idleT); if (fsEl()) idleT = setTimeout(() => root.classList.add("idle"), 2500); };
  document.addEventListener("pointermove", wake);
  ["fullscreenchange", "webkitfullscreenchange"].forEach(n => document.addEventListener(n, wake));

  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key, low = k.toLowerCase();
    if (low === "o" || low === "g") { e.preventDefault(); toggleDialog(ov); return; }
    if (k === "?") { e.preventDefault(); toggleDialog(help); return; }
    if (low === "t") { toggleTheme(); return; }
    if (low === "f") { toggleFull(); return; }
    if (ov.open) {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[k], i = ovCards.indexOf(document.activeElement);
      if (d && ovCards[i + d]) { e.preventDefault(); ovCards[i + d].focus(); }
      return;
    }
    if (help.open) return;
    const onButton = e.target.closest && e.target.closest("button, a");
    if (k === " " && onButton) return;
    const act = { ArrowRight: () => e.shiftKey ? jump(1) : next(), ArrowLeft: () => e.shiftKey ? jump(-1) : back(), " ": () => e.shiftKey ? back() : next(), PageDown: next, PageUp: back, Home: () => show(0, 0), End: () => show(MAIN - 1, "all") }[k];
    if (act) { e.preventDefault(); act(); }
  });

  /* ---------- pointer and touch ---------- */
  const on = (id, f) => $(id).addEventListener("click", f);
  on("btn-next", next); on("btn-prev", back); on("btn-grid", () => toggleDialog(ov)); on("btn-help", () => toggleDialog(help)); on("btn-full", toggleFull);
  tbtn.addEventListener("click", toggleTheme);
  /* after a mouse click, hand focus back to the page so Space and the arrows keep driving the deck */
  document.addEventListener("click", e => { const b = e.target.closest(".bar button, .seg button"); if (b && e.detail) b.blur(); });
  let touch = null;
  const scrollsX = n => { for (; n && n !== document.body; n = n.parentElement) if (n.scrollWidth > n.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return true; return false; };
  document.addEventListener("touchstart", e => { const p = e.changedTouches[0]; touch = e.touches.length === 1 && !ov.open && !help.open && !scrollsX(e.target.nodeType === 1 ? e.target : e.target.parentElement) ? [p.clientX, p.clientY] : null; }, { passive: true });
  document.addEventListener("touchend", e => {
    if (!touch) return;
    const p = e.changedTouches[0], dx = p.clientX - touch[0], dy = p.clientY - touch[1]; touch = null;
    if (Math.abs(dx) > 56 && Math.abs(dx) > 2 * Math.abs(dy)) (dx < 0 ? next : back)();
  }, { passive: true });

  /* ---------- tooltips on chart marks ---------- */
  const tip = $("tip");
  function hideTip() { tip.classList.remove("on"); }
  document.addEventListener("pointermove", e => {
    const m = e.target.closest && e.target.closest("[data-tip]");
    if (!m) { hideTip(); return; }
    if (tip.textContent !== m.dataset.tip) tip.textContent = m.dataset.tip;
    const r = tip.getBoundingClientRect(), x = Math.min(e.clientX + 14, window.innerWidth - r.width - 8), y = e.clientY - r.height - 12;
    tip.style.transform = `translate(${Math.max(8, x)}px, ${y < 8 ? e.clientY + 18 : y}px)`;
    tip.classList.add("on");
  });
  document.addEventListener("pointerleave", hideTip);

  /* ---------- start ---------- */
  window.addEventListener("hashchange", () => { const i = fromHash(); if (i >= 0 && i !== cur) show(i, "all"); });
  const first = fromHash();
  show(first < 0 ? 0 : first, first < 0 ? 0 : "all");
})();

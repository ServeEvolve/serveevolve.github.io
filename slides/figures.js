/* Figures for the ServeEvolve slides. Charts are drawn from SE (../assets/js/data.js) wherever the paper's plot data is available there,
   so the deck and the project page always show the same numbers. One SVG unit is one design pixel of the 1600 x 900 canvas. */
(function () {
  "use strict";

  /* ---------- helpers ---------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const n1 = v => Math.round(v * 10) / 10;
  const num = (v, dp) => v.toLocaleString("en-US", { minimumFractionDigits: dp || 0, maximumFractionDigits: dp || 0 });
  const X = (v, dp) => v.toFixed(dp == null ? 2 : dp) + "×";
  const tip = t => t ? ` data-tip="${esc(t)}"` : "";
  const T = (x, y, s, c, a) => `<text x="${n1(x)}" y="${n1(y)}" class="${c || "b"}" ${a || ""}>${esc(s)}</text>`;
  const R = (x, y, w, h, c, rx, t) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(0, w))}" height="${n1(h)}" rx="${rx || 0}" class="${c}"${tip(t)}/>`;
  const P = (d, c, a) => `<path d="${d}" class="${c}" ${a || ""}/>`;
  const C = (x, y, r, c, t) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" class="${c}"${tip(t)}/>`;
  const G = (s, a) => `<g ${a || ""}>${s}</g>`;
  const step = (n, s) => `<g data-step="${n}">${s}</g>`;
  /* bars are square at the baseline and rounded at the data end */
  const barH = (x, y, w, h, c, t) => { const r = Math.min(4, w / 2); return `<path d="M${n1(x)} ${n1(y)}h${n1(w - r)}a${r} ${r} 0 0 1 ${r} ${r}v${n1(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${n1(-(w - r))}z" class="${c} gx"${tip(t)}/>`; };
  const barV = (x, y, w, h, c, t) => { const r = Math.min(4, h / 2); return `<path d="M${n1(x)} ${n1(y + h)}v${n1(-(h - r))}a${r} ${r} 0 0 1 ${r} ${-r}h${n1(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${n1(h - r)}z" class="${c} gy"${tip(t)}/>`; };
  const lin = (d0, d1, r0, r1) => v => r0 + (v - d0) / (d1 - d0) * (r1 - r0);
  const line = pts => pts.map((p, i) => (i ? "L" : "M") + n1(p[0]) + " " + n1(p[1])).join("");
  const stair = pts => pts.map((p, i) => i ? "H" + n1(p[0]) + "V" + n1(p[1]) : "M" + n1(p[0]) + " " + n1(p[1])).join("");

  const A = SE.mi300a.rows, S = SE.series;
  const FIG = {};

  /* ---------- S3: four tasks ---------- */
  FIG.tasks = () => {
    const rows = [
      ["Mooncake Chat", "bursty, open loop", ["Goodput: first token within 3 s", "and at most 60 ms per token"], ["No mixed chunking, short prefills first,", "Mamba-to-KV ratio 0.5, TLRU eviction"], 66.2, 33.8, A.swept.geo && 0.563 / 0.494],
      ["GRPO RL", "256 in flight, 8 answers per prompt", ["Throughput: output tokens", "per second"], ["Dense mixed chunking,", "Mamba-to-KV ratio 1.8"], 6.7, 93.3, 3240 / 2752],
      ["Coding Turn", "closed-loop agent sessions", ["Mean delay of each turn"], ["At most 128 running requests,", "larger chunks, TLRU eviction"], 33.7, 66.3, 235.3 / 197.1],
      ["Coding Batch", "closed-loop agent sessions", ["Time until the last", "session finishes"], ["No concurrency cap,", "LRU eviction"], 46.3, 53.7, 2524 / 2394]
    ];
    const bx = 880, bw = 440, y0 = 52, rh = 150;
    let s = T(0, 22, "Task", "s") + T(292, 22, "What counts as better", "s") + T(566, 22, "Best launch flags", "s") + R(bx, 10, 14, 14, "f-cb", 3) + T(bx + 22, 22, "Control plane", "b") + R(bx + 140, 10, 14, 14, "f-vm", 3) + T(bx + 162, 22, "Data plane", "b") + T(1456, 22, "Best flags vs. stock", "s end") + P(`M0 38H1456`, "heavy");
    rows.forEach((r, i) => {
      const y = y0 + i * rh, m = y + 54, w = r[4] / 100 * bw;
      s += T(0, m, r[0], "sf") + T(0, m + 27, r[1], "s");
      r[2].forEach((t, k) => { s += T(292, m - 4 + k * 23 - (r[2].length > 1 ? 4 : -4), t, "b"); });
      r[3].forEach((t, k) => { s += T(566, m - 8 + k * 23, t, "b"); });
      s += G(R(bx, m - 28, w - 1, 44, "f-cb", 3, `${r[0]}, control plane: ${r[4]}% of probe sensitivity`) + R(bx + w + 1, m - 28, bw - w - 1, 44, "f-vm", 3, `${r[0]}, data plane: ${r[5]}% of probe sensitivity`), 'class="gx"');
      s += w > 60 ? T(bx + 14, m, Math.round(r[4]) + "%", "on", 'style="font-size:20px"') : T(bx + w / 2, m - 36, Math.round(r[4]) + "%", "v mid");
      s += T(bx + bw - 14, m, Math.round(r[5]) + "%", "on end", 'style="font-size:20px"');
      s += T(1456, m + 2, X(r[6]), "N3 end");
      if (i < 3) s += P(`M0 ${y + rh - 18}H1456`, "grid");
    });
    const py = y0 + 3 * rh - 18;
    s += R(0, py - 16, 338, 32, "bx or", 16) + T(169, py + 5, "Same session trace, different objective", "b mid", 'style="font-weight:600"');
    return s;
  };

  /* ---------- S7: predictor shape outside the calibrated range (schematic) ---------- */
  FIG.hull = () => {
    const x0 = 44, x1 = 690, yb = 340, xh = 330;
    const f = (x, k, q) => yb - 26 - k * (x - x0) - q * (x - x0) * (x - x0);
    const truth = x => f(x, .30, .00022), hyb = x => x < xh ? truth(x) - 1 : truth(xh) - 1 - (x - xh) * .385;
    const xs = [66, 92, 118, 150, 176, 208, 236, 262, 290, 316], dev = [4, -5, 3, 5, -4, 3, -5, 4, -3, 3];
    const pts = (fn, a, b) => { const p = []; for (let x = a; x <= b; x += 11) p.push([x, fn(x)]); return p; };
    let s = R(x0, 18, xh - x0, yb - 18, "zn sk", 3) + T(x0 + 14, 44, "calibrated range", "s") + T(xh + 16, 38, "never measured before", "s");
    s += P(`M${x0} 18V${yb}H${x1}`, "axis") + T((x0 + x1) / 2, yb + 28, "larger prefill batches", "s mid") + T(0, 0, "step latency", "s mid", `transform="translate(26 ${(yb + 18) / 2}) rotate(-90)"`);
    s += P(line(pts(truth, xh, x1)), "ref");
    s += P(`M${xh} ${n1(truth(xh))}H${x1}`, "ln bd t3");
    s += P(line(pts(hyb, x0, x1)), "ln sk t3 wp");
    xs.forEach((x, i) => { s += C(x, truth(x) + dev[i], 4.5, "f-ink dot"); });
    s += T(x1, truth(xh) + 28, "Trees alone go flat: 48–76% error", "v end", 'style="font-size:17px"') + T(x1, truth(xh) + 50, "they cannot extrapolate", "s end");
    s += T(xh + 16, 68, "Ridge + monotone trees", "v", 'style="font-size:17px"') + T(xh + 16, 90, "keep rising: 13–33% error", "v", 'style="font-size:17px"');
    s += T(x0, 392, "Dots: measured steps. Dashed: true trend. Errors are for prefills of 4K tokens or more.", "s");
    return s;
  };

  /* ---------- S7: queue-scan injection ---------- */
  FIG.scan = () => {
    const rows = [["Real GPUs", 37.1, "f-vm", "3,146 to 1,980 tok/s"], ["Simulator, CPU-coupled clock", 40.3, "f-sk", "predicts the drop"], ["Simulator, clock that ignores CPU time", .2, "f-sl", "sees nothing"]];
    const x = lin(0, 45, 0, 590);
    let s = P("M0 18V318", "base");
    rows.forEach((r, i) => {
      const y = 22 + i * 102;
      s += T(14, y + 20, r[0], "h2") + barH(1, y + 34, Math.max(4, x(r[1])), 24, r[2], `${r[0]}: −${r[1].toFixed(1)}% throughput`) + T(x(r[1]) + 16, y + 54, "−" + r[1].toFixed(1) + "%", "N3") + (i === 2 ? T(x(r[1]) + 104, y + 53, r[3], "s") : T(14, y + 51, r[3], "on", 'style="font-size:15px"'));
    });
    s += T(0, 356, "Python cost is real cost. A clock that only counts GPU time would", "b") + T(0, 379, "let a slow scheduler through.", "b");
    return s;
  };

  /* ---------- S8 ---------- */
  FIG.probes = () => {
    const rows = [["Baseline, replayed as is", 0], ["8× KV and recurrent-state cache", .10], ["4× concurrency and admission slots", .07], ["Finer prefill pacing", .13], ["Different queue order", .05], ["Larger cache and admission together", .15], ["Host CPU time set to zero", .06], ["GPU steps twice as fast", .9]];
    const bx = 352, bw = 370;
    let s = T(0, 18, "What each simulation relaxes", "s") + T(bx, 18, "change in the objective", "s") + P("M0 32H740", "heavy");
    rows.forEach((r, i) => {
      const y = 40 + i * 56, big = i === 7;
      s += R(0, y + 10, 34, 34, big ? "bx vm" : "bx sk", 5) + T(17, y + 33, i + 1, "h2 mid") + T(50, y + 33, r[0], big ? "h2" : "b");
      if (r[1]) s += barH(bx + 1, y + 16, r[1] * bw, 22, big ? "f-vm" : "f-sk o60"); else s += T(bx + 10, y + 33, "reference", "s");
      if (i < 7) s += P(`M0 ${y + 54}H740`, "grid");
    });
    s += P(`M${bx} 40V488`, "base");
    return s;
  };
  FIG.diag = () => {
    const rows = [["Probes only", 50.0, "f-sl", 18], ["Source reading only", 69.4, "f-sl", 25], ["Both together", 80.6, "f-cb", 29]];
    let s = "";
    rows.forEach((r, i) => { const y = 6 + i * 72; s += T(0, y + 34, r[0], i === 2 ? "h2" : "b") + R(172, y + 16, 360, 24, "zn t", 3) + barH(172, y + 16, r[1] * 3.6, 24, r[2], `${r[0]}: ${r[3]} of 36 correct`) + T(640, y + 37, r[1].toFixed(1) + "%", "N3 end"); });
    return s;
  };

  /* ---------- S10: branch funnel ---------- */
  FIG.funnel = () => {
    const ST = [
      [358, "Explored branches", "12 runs, 103 rounds", "f-sl"],
      [198, "After simulation or microbenchmark", "160 screened out", "f-sk", "CPU, or a brief GPU lease"],
      [131, "After diff review", "67 vetoed", "f-sk", "0 GPU-s: reviewer has no shell, never sees the speedup"],
      [115, "After semantic parity on a booted server", "12 skipped for budget or conflict, 4 stopped", "f-vm", "10 to 60 s on 4 GPUs"],
      [66, "Promoted after paired replay", "49 rejected", "f-tl", "up to two full replays on 4 GPUs"]
    ];
    const w = lin(0, 358, 0, 560);
    let s = "";
    ST.forEach((r, i) => {
      const y = i * 130, W = w(r[0]);
      let g = T(0, y + 22, r[1], "h");
      if (r[4]) g += T(850, y + 22, r[4], "s end");
      if (i) g += R(W + 2, y + 36, w(ST[i - 1][0]) - W - 2, 44, "zn bd", 3) + `<rect x="${n1(W + 2)}" y="${y + 36}" width="${n1(w(ST[i - 1][0]) - W - 2)}" height="44" fill="url(#h-bad)" rx="3"${tip(r[2])}/>`;
      g += R(0, y + 36, W, 44, r[3] + " gx", 4, `${r[0]} branches left (${(r[0] / 3.58).toFixed(1)}%)`);
      g += T(16, y + 66, num(r[0]), "on", 'style="font-size:24px"');
      g += T((i ? w(ST[i - 1][0]) : W) + 14, y + 63, r[2], "b");
      if (i) g += P(`M8 ${y - 42}V${y - 4}`, "ln", 'marker-end="url(#a-ink)"');
      s += i ? step(i, g) : g;
    });
    s += step(4, T(0, 636, "Counts: branches still alive after each check. Hatched: removed by it.", "s"));
    return s;
  };

  /* ---------- S12: Engram, simulated against real ---------- */
  FIG.engram = () => {
    const rows = [
      ["Mooncake Chat", S.traj.chat.engram.sim, null, "2 of 3 runs out of memory at startup, the third is slower"],
      ["GRPO RL", S.traj.rl.engram.sim, null, "3 of 3 runs stall"],
      ["Coding Turn", S.traj.turn.engram.sim, null, "3 of 3 runs crash on live requests"],
      ["Coding Batch", S.traj.batch.engram.sim, S.normOpt.engram.m[3], "runs, but slower: 2,632 s against 2,394 s"]
    ];
    const x = lin(.8, 1.8, 190, 900), y0 = 70, rh = 108;
    let s = G(C(196, 18, 7, "ring pl") + T(212, 24, "Simulated speedup", "b") + C(388, 18, 7.5, "f-vm") + T(404, 24, "Measured on GPUs", "b") + P("M570 11l14 14M584 11l-14 14", "ln bd t3") + T(596, 24, "Fails, counted as 1.0×", "b"));
    [.8, 1, 1.2, 1.4, 1.6, 1.8].forEach(v => { s += P(`M${n1(x(v))} 46V502`, v === 1 ? "base" : "grid") + T(x(v), 528, v.toFixed(1) + "×", "ax mid"); });
    s += T(x(1), 554, "Best swept flags", "s mid");
    rows.forEach((r, i) => {
      const y = y0 + i * rh + 30, v = r[2] || 1;
      s += T(0, y + 6, r[0], "h") + P(`M${n1(x(r[1]) - 12)} ${y}H${n1(x(v) + 18)}`, "ln bd", 'marker-end="url(#a-bd)"') + C(x(r[1]), y, 9, "ring pl", `${r[0]}: ${X(r[1])} in simulation`) + T(x(r[1]) + 18, y + 7, X(r[1]), "N3");
      if (r[2]) s += C(x(v), y, 9, "f-vm dot", `${r[0]}: ${X(v)} on GPUs`) + T(x(v) - 16, y + 6, X(v), "v end");
      else s += P(`M${n1(x(v) - 8)} ${y - 8}l16 16M${n1(x(v) + 8)} ${y - 8}l-16 16`, "ln bd t3");
      s += T(x(1) + 14, y + 32, r[3], "b halo");
    });
    return s;
  };

  /* ---------- S14: eight siblings (schematic) ---------- */
  FIG.dedup = svg => {
    const ev = svg.dataset.mode === "evolved", x0 = 84, full = 470, lh = 44;
    let s = "";
    for (let i = 0; i < 8; i++) {
      const y = 14 + i * lh, lead = !ev || i === 0;
      s += T(0, y + 20, "answer " + (i + 1), "s");
      if (lead) {
        s += R(x0, y + 2, 16, 26, "f-tl", 3, "Shared system prompt, already cached") + R(x0 + 18, y + 2, full, 26, "f-vm gx", 3, "Computing the full shared prompt") + dec(x0 + 18 + full + 6, y, 770);
        s += T(x0 + 34, y + 21, ev ? "the leader computes the prompt" : "computes the whole prompt", "on", 'style="font-size:15px"');
      } else {
        s += P(`M${x0} ${y + 15}H${x0 + 494}`, "ref") + R(x0 + 498, y + 2, 30, 26, "f-tl", 3, "Cache hit: the prompt is reused") + dec(x0 + 534, y, 770);
      }
    }
    function dec(a, y, b) { let g = ""; for (let x = a; x + 9 <= b; x += 13) g += R(x, y + 2, 9, 26, "f-cb", 2); return g; }
    s += P(`M${x0} 372H770`, "axis", 'marker-end="url(#a-ink)"') + T(770, 394, "time", "s end");
    const ly = 424;
    s += R(0, ly - 12, 14, 14, "f-tl", 3) + T(22, ly, "already cached", "b") + R(154, ly - 12, 14, 14, "f-vm", 3) + T(176, ly, "prefill on GPU", "b") + R(308, ly - 12, 14, 14, "f-cb", 3) + T(330, ly, "writing the answer", "b");
    s += T(0, 460, ev ? "One prompt computed once. Seven siblings wait one pass, then hit the cache." : "The same prompt computed eight times, and the batch is full of copies.", "h2");
    return s;
  };

  /* ---------- S15: the relay on one chat run ---------- */
  FIG.relay = () => {
    const x = r => 50 + r * 86, y = lin(.5, .95, 548, 60), x1 = 868;
    let s = "";
    [.5, .6, .7, .8, .9].forEach(v => { s += P(`M42 ${n1(y(v))}H${x1}`, "grid") + T(34, y(v) + 5, v.toFixed(1), "ax end"); });
    for (let r = 0; r <= 9; r++) s += T(x(r), 578, r || "start", "ax mid");
    s += T((x(0) + x(9)) / 2, 608, "evolution round", "s mid") + T(0, 30, "goodput", "s");
    const dot = (r, v, c, t) => C(x(r), y(v), 8, c + " dot", t);
    s += C(x(0), y(.563), 8, "f-sl dot", "Best swept flags: 0.563") + T(x(0) - 4, y(.563) + 32, "0.563", "v") + T(x(0) - 4, y(.563) + 52, "tuned flags", "s");
    s += step(1, P(stair([[x(0) + 9, y(.563)], [x(1), y(.752)], [x(2), y(.8)]]), "ln vm t3") + dot(1, .752, "f-vm", "Round 1: 0.752") + dot(2, .8, "f-vm", "Round 2: 0.800") + T(x(1) - 14, y(.752) - 14, "0.752", "v end") + T(x(2) - 12, y(.8) - 14, "0.800", "v end") + T(x(1) + 14, y(.752) + 30, "faster prefill", "b") + T(x(1) + 14, y(.752) + 52, "and decode", "b") + T(x(1) + 14, y(.752) + 74, "kernels", "b"));
    const rx = x(2.5);
    s += step(2, P(`M${rx} 60V548`, "ln sk dash") + R(rx - 70, 18, 226, 34, "bx sk", 17) + T(rx + 43, 40, "simulator re-calibrated", "h2 mid"));
    const cross = (r, v) => P(`M${n1(x(r) - 8)} ${n1(y(v) - 8)}l16 16M${n1(x(r) + 8)} ${n1(y(v) - 8)}l-16 16`, "ln bd t3");
    s += step(3, cross(3, .735) + cross(4, .735) + T(x(3) - 12, y(.735) + 34, "3: hidden env read", "b") + T(x(3) - 12, y(.735) + 56, "4: clock that could differ", "b") + T(x(3) - 12, y(.735) + 78, "across GPU ranks", "b") + T(x(3) - 12, y(.735) + 102, "blocked at 0 GPU-s", "s") + P(stair([[x(2) + 9, y(.8)], [x(5), y(.815)]]), "ln cb t3") + dot(5, .815, "f-cb", "Round 5: 0.815") + T(x(5) + 2, y(.815) - 44, "0.815", "v mid") + T(x(5) + 2, y(.815) - 22, "defer prefills", "b mid"));
    s += step(4, C(x(6), y(.735), 7, "ring bd") + cross(7, .735) + T(x(6) - 10, y(.735) + 34, "6: filtered early", "b") + T(x(6) - 10, y(.735) + 56, "7: first replay +2.1σ,", "b") + T(x(6) - 10, y(.735) + 78, "second −1.0σ", "b") + P(stair([[x(5) + 9, y(.815)], [x(8), y(.874)]]), "ln cb t3") + dot(8, .874, "f-cb", "Round 8: 0.874") + T(x(8) - 14, y(.874) - 8, "0.874", "v end") + T(x(8) - 14, y(.874) - 32, "quadratic cost model", "b end"));
    s += step(5, P(stair([[x(8), y(.874) - 9], [x(8), y(.911)], [x(9), y(.911)]]), "ln cb t3") + dot(9, .911, "f-cb", "Round 9: 0.911") + T(x(9) + 12, y(.911) - 18, "0.911", "N3 end") + T(x(9) + 12, y(.911) - 48, "chunk parking", "b end") + T(x(8) + 12, y(.911) + 30, "held-out 0.904", "s"));
    s += G(R(x(4), 462, 14, 14, "f-vm", 3) + T(x(4) + 22, 474, "kernel commit", "b") + R(x(4), 488, 14, 14, "f-cb", 3) + T(x(4) + 22, 500, "scheduler commit", "b") + P(`M${n1(x(6.3))} 463l12 12M${n1(x(6.3) + 12)} 463l-12 12`, "ln bd t3") + T(x(6.3) + 22, 474, "rejected candidate", "b"));
    return s;
  };

  /* ---------- S16 ---------- */
  FIG.ladder = () => {
    const g = k => [A[k].geo[0][0], A[k].geo[1][0]];
    const L = [["Best swept", "swept", "f-sl", "32-trial flag sweep", ""], ["SA-HW", "sahw", "f-sl", "one agent,", "real GPUs only"], ["SA+SE", "sa", "f-sk o60", "+ simulator", "and verifier"], ["Bo4+SE", "bo4", "f-tl", "+ three more", "parallel tries"], ["ServeEvolve", "se", "f-cb", "+ rounds that", "build on each other"]];
    const y = lin(.96, 1.4, 470, 46), cw = 132;
    let s = G(R(0, 4, 14, 14, "f-cb", 3) + T(22, 16, "optimization traces", "b") + C(204, 11, 6.5, "ring ink") + T(220, 16, "held-out traces", "b"));
    [1, 1.1, 1.2, 1.3].forEach(v => { s += P(`M0 ${n1(y(v))}H660`, v === 1 ? "base" : "grid"); });
    L.forEach((r, i) => {
      const [o, h] = g(r[1]), x = i * cw + 32, w = cw - 64;
      s += i === 0 ? R(x, y(1) - 3, w, 3, r[2]) : barV(x, y(o), w, y(1) - y(o), r[2], `${r[0]}: ${X(o, 3)} optimization, ${X(h, 3)} held-out`);
      if (i) s += C(x + w / 2, y(h), 6.5, "ring ink", `${r[0]}, held-out: ${X(h, 3)}`);
      s += T(x + w / 2, y(Math.max(o, i ? h : o)) - 16, X(o), "N3 mid");
      s += T(x + w / 2, 502, r[0], "h2 mid") + T(x + w / 2, 526, r[3], "x mid") + T(x + w / 2, 545, r[4], "x mid");
    });
    s += T(0, 590, "ServeEvolve: 1.36× held-out, or 1.76× over stock defaults", "h2");
    return s;
  };
  FIG.score = svg => {
    const k = +(svg.dataset.split || 0), keys = ["chat", "rl", "turn", "batch"], ratio = [S.normOpt.se.m, S.normHeldSe.m][k], x = lin(.96, 1.7, 284, 660);
    const gain = ["higher is better", "tok/s, higher is better", "s, lower is better", "s, lower is better"];
    let s = T(0, 16, k ? "Fresh traces the search never saw" : "The traces the search ran on", "s") + T(284, 16, "speedup over Best swept", "s") + P("M0 30H740", "heavy");
    keys.forEach((t, i) => {
      const y = 38 + i * 84, d = SE.tasks[t], b = A.swept[t][k][0], v = A.se[t][k][0], cut = k === 1 && t === "batch";
      s += T(0, y + 26, d.name, "h2") + T(0, y + 50, num(b, d.dp) + " → " + num(v, d.dp), "v") + T(0, y + 70, gain[i] + (cut ? ", one seed at 1.0×" : ""), "x");
      s += barH(285, y + 22, x(ratio[i]) - 285, 24, "f-cb", `${d.name}, ${k ? "held-out" : "optimization"}\nBest swept ${num(b, d.dp)}, ServeEvolve ${num(v, d.dp)} ± ${num(A.se[t][k][1], d.dp)}\n${X(ratio[i])} mean of per-seed speedups`) + T(x(ratio[i]) + 12, y + 43, X(ratio[i]), "N3");
      if (i < 3) s += P(`M0 ${y + 80}H740`, "grid");
    });
    s += P("M284 38V366", "base");
    return s;
  };

  /* ---------- S17 ---------- */
  FIG.codeflag = () => {
    const f = SE.codeFlag.flag[1], c = SE.codeFlag.code[1], j = SE.codeFlag.joint[1], p = f * c, x = lin(1, 1.62, 0, 600);
    const rows = [["Evolved flags on stock code", f, "f-sl"], ["Evolved code with the swept flags", c, "f-cb"]];
    let s = P("M0 8V392", "base");
    rows.forEach((r, i) => { const y = 4 + i * 92; s += T(14, y + 22, r[0], "b") + barH(1, y + 34, x(r[1]), 24, r[2], `${r[0]}: ${X(r[1], 3)}`) + T(x(r[1]) + 14, y + 54, X(r[1], 3), "N3"); });
    s += T(14, 210, "If the two gains simply multiplied", "b") + `<rect x="1" y="222" width="${n1(x(p))}" height="24" rx="3" class="bx w dash" style="stroke:var(--mut)"/>` + T(x(p) + 14, 242, X(p, 3), "N3");
    s += T(14, 302, "Evolved code and flags together", "h2") + R(1, 314, x(p) - 2, 24, "f-cb gx", 0, `Joint: ${X(j, 3)}`) + barH(x(p) + 1, 314, x(j) - x(p) - 1, 24, "f-tl", `Beyond the product: ${X(j / p, 3)}`) + T(x(j) + 14, 335, X(j, 3), "N3");
    s += P(`M${n1(x(p))} 250V348`, "ref") + T((x(p) + x(j)) / 2, 368, "extra gain from working together", "b mid");
    return s;
  };
  FIG.commits = () => {
    const rows = [["GEMM and runtime", 37, "f-vm", "matrix kernels, collectives, graph capture"], ["GDN and attention", 16, "f-vm", "Split-KV, decode-tail split"], ["Scheduling and admission", 10, "f-cb", "deferral, parking, sibling dedup"], ["KV and Mamba cache", 3, "f-cb", "tool-call pinning, lazy slots"]];
    const x = lin(0, 37, 0, 318);
    let s = "";
    rows.forEach((r, i) => { const y = i * 70; s += T(0, y + 24, r[0], "h2") + T(0, y + 46, r[3], "x") + barH(292, y + 12, x(r[1]), 24, r[2], `${r[0]}: ${r[1]} of 66 commits`) + T(292 + x(r[1]) + 12, y + 33, r[1], "N3") + T(292 + x(r[1]) + (r[1] > 9 ? 50 : 36), y + 32, Math.round(r[1] / .66) + "%", "s"); });
    s += P("M291 2V262", "base") + R(292, 272, 14, 14, "f-vm", 3) + T(314, 284, "data plane", "b") + R(420, 272, 14, 14, "f-cb", 3) + T(442, 284, "control plane", "b");
    return s;
  };

  /* ---------- S18 ---------- */
  FIG.ablate = () => {
    const rows = [
      ["Without diagnosis", "No probes or root-cause report.", "Agents guess where to edit, and chat's", "mixed bottlenecks punish that the most.", 90, 35, "0.594", "4,471"],
      ["Without the ledger", "No memory across rounds.", "RL's gains stack over seven to nine commits,", "so repeating dead ends costs the most.", 26, 67, "0.786", "3,856"],
      ["Without calibration", "A static roofline instead of a fitted model.", "Batch shapes are misranked,", "which RL is most sensitive to.", 9, 35, "0.836", "4,457"]
    ];
    const bx = 470, x = lin(0, 100, 0, 690);
    let s = R(bx, 4, 14, 14, "f-cb", 3) + T(bx + 22, 17, "Mooncake Chat", "b") + R(bx + 160, 4, 14, 14, "f-vm", 3) + T(bx + 182, 17, "GRPO RL", "b") + T(1456, 17, "score without it (full system)", "s end") + P("M0 34H1456", "heavy");
    rows.forEach((r, i) => {
      const y = 48 + i * 188;
      s += T(0, y + 48, r[0], "sf") + T(0, y + 80, r[1], "b") + T(0, y + 108, r[2], "s") + T(0, y + 129, r[3], "s");
      s += barH(bx + 1, y + 32, x(r[4]), 40, "f-cb", `${r[0]}, chat: ${r[4]}% of the gain lost (goodput ${r[6]})`) + T(bx + x(r[4]) + 16, y + 66, r[4] + "%", "N2") + T(1456, y + 58, r[6] + " (0.864)", "v end");
      s += barH(bx + 1, y + 92, x(r[5]), 40, "f-vm", `${r[0]}, RL: ${r[5]}% of the gain lost (${r[7]} tok/s)`) + T(bx + x(r[5]) + 16, y + 126, r[5] + "%", "N2") + T(1456, y + 118, r[7] + " (5,121) tok/s", "v end");
      if (i < 2) s += P(`M0 ${y + 174}H1456`, "grid");
    });
    return s + P(`M${bx} 48V598`, "base");
  };

  /* ---------- S19 ---------- */
  FIG.cost = () => {
    const x = lin(0, 404.3, 0, 424);
    const p = S.pareto.points.find(d => d.label === "P=3");
    const rows = [["On-demand GPUs", "$279", "69%", "f-vm"], ["LLM tokens", "$125", "31%", "f-sl"], ["CPU simulation", "<$1", "0.2%", "f-sk"]];
    let s = G(R(0, 0, x(p.cGpu) - 1, 44, "f-vm", 4, "On-demand GPUs: $279") + R(x(p.cGpu) + 1, 0, x(p.cLlm) - 3, 44, "f-sl", 4, "LLM tokens: $125") + R(421, 0, 3, 44, "f-sk", 1, "CPU simulation: under $1"), 'class="gx"');
    rows.forEach((r, i) => { const y = 84 + i * 56; s += R(0, y, 14, 14, r[3], 3) + T(24, y + 13, r[0], "b", 'style="font-size:18px"') + T(330, y + 14, r[1], "N3 end") + T(424, y + 13, r[2], "s end", 'style="font-size:17px"') + (i < 2 ? P(`M0 ${y + 34}H424`, "grid") : ""); });
    return s;
  };
  FIG.drift = () => {
    const D = S.slo, U = S.surge;
    const panel = (x0, title, sub, vals) => {
      const y = lin(0, .9, 490, 120), bw = 84, gap = 116;
      let s = T(x0, 24, title, "h") + T(x0, 50, sub, "s") + P(`M${x0} 490H${x0 + 444}`, "base");
      s += P(`M${x0} ${n1(y(.864))}H${x0 + 444}`, "ref") + T(x0, y(.864) - 10, "before the change: 0.864", "s");
      vals.forEach((v, i) => {
        const bx = x0 + 6 + i * gap;
        s += barV(bx, y(v[0]), bw, 490 - y(v[0]), v[1], v[5]) + T(bx + bw / 2, y(v[0]) + (v[0] > .7 ? 30 : -12), v[0].toFixed(3), v[0] > .7 ? "on mid" : "v mid", 'style="font-size:20px"');
        s += T(bx + bw / 2, 516, v[2], "b mid") + T(bx + bw / 2, 537, v[3], "b mid") + T(bx + bw / 2, 566, v[4], "h2 mid");
      });
      return s;
    };
    return panel(0, "Latency targets tightened", "first token 3 s to 2 s, per token 60 ms to 30 ms", [
      [D.base.reswept, "f-sl", "flags", "re-swept", "", "Best flags after a new sweep: 0.304"], [D.start[0], "f-cb o45", "inherited", "commits", "$0", "Old commits, no new search: 0.615"], [D.p1.score, "f-cb o80", "early", "stop", "$" + D.p1.usd, `Early stop: ${D.p1.score} after ${D.p1.wall} h`], [D.final[0], "f-cb", "full", "search", "$" + D.usd, `Full warm restart: ${D.final[0]} after ${D.wall} h`]
    ]) + panel(524, "Traffic doubles", "2× arrival rate, same latency targets", [
      [U.base.prior, "f-sl", "flags", "as before", "", "Prior best flags: 0.013"], [U.start[0], "f-cb o45", "inherited", "commits", "$0", "Old commits, no new search: 0.555"], [U.p1.score, "f-cb o80", "early", "stop", "$" + U.p1.usd, `Early stop: ${U.p1.score} after ${U.p1.wall} h`], [U.final[0], "f-cb", "full", "search", "$" + U.usd, `Full warm restart: ${U.final[0]} after ${U.wall} h`]
    ]) + T(0, 598, "Goodput on Mooncake Chat. Early stop: the search ends after its first round that adds nothing beyond noise.", "s");
  };

  /* ---------- backup ---------- */
  FIG.turns = () => {
    const x = lin(0, 75, 0, 560);
    let s = P("M0 176H560", "axis");
    [0, 25, 50, 75].forEach(v => { s += T(x(v), 200, v, "ax " + (v ? v === 75 ? "end" : "mid" : "")); });
    s += T(0, 26, "Scheduler or cache policy", "b") + R(x(8), 42, x(15) - x(8), 22, "f-cb", 4, "8 to 15 tool calls") + T(x(15) + 12, 60, "8–15", "v");
    s += T(x(30), 106, "Custom Triton kernel", "b") + R(x(30), 116, x(70) - x(30), 22, "f-vm", 4, "30 to 70 tool calls") + T(x(30) + 14, 133, "30–70", "on", 'style="font-size:17px"');
    s += P(`M${n1(x(25))} 38V176`, "ln bd dash") + T(x(25) + 10, 163, "25-turn cap", "h2");
    return s;
  };
  FIG.pages = () => {
    let s = "";
    [["Stock kernel", 1, "f-sl", "32 lookups"], ["Evolved kernel", 16, "f-tl", "2 lookups"]].forEach((r, k) => {
      const y = k * 98;
      s += T(0, y + 34, r[0], "h2") + T(0, y + 57, r[3] + " for 32 tokens", "s");
      for (let i = 0; i < 32; i++) s += R(190 + i * 24.5, y + 42, 21, 24, "f-cb o45", 2);
      for (let i = 0; i < 32; i += r[1]) s += R(190 + i * 24.5, y + 8, r[1] * 24.5 - 3.5, 14, r[2], 3) + P(`M${n1(190 + i * 24.5 + (r[1] * 24.5 - 3.5) / 2)} ${y + 23}V${y + 39}`, "axis");
    });
    return s;
  };
  const frame = (o) => {
    let s = "";
    o.yt.forEach(v => { s += P(`M${o.x0} ${n1(o.y(v))}H${o.x1}`, v === 1 ? "base" : "grid") + T(o.x0 - 10, o.y(v) + 5, v.toFixed(1) + "×", "ax end"); });
    o.xt.forEach(v => { s += T(o.x(v), o.yb + 24, "$" + v, "ax mid"); });
    return s + T((o.x0 + o.x1) / 2, o.yb + 50, "spend per run", "s mid");
  };
  FIG.pareto = () => {
    const x0 = 54, x1 = 680, yb = 392, x = lin(0, 450, x0, x1), y = lin(1, 1.4, yb, 24), p = S.pareto, at = l => p.points.find(d => d.label === l);
    let s = frame({ x, y, x0, x1, yb, yt: [1, 1.1, 1.2, 1.3, 1.4], xt: [0, 100, 200, 300, 400] });
    const b = p.bo4;
    s += P(line([[x(0), y(1)], ...p.points.map(d => [x(d.usd), y(d.opt)])]), "ln cb t3 wp");
    s += P(`M${n1(x(b.usd - b.usdSd))} ${n1(y(b.score))}H${n1(x(b.usd + b.usdSd))}`, "ln tl") + C(x(b.usd), y(b.score), 9, "f-tl dot", `Bo4+SE: ${X(b.score)} for $267 ± $121`) + T(x(b.usd) - 4, y(b.score) - 40, "Bo4+SE", "h2 mid") + T(x(b.usd) - 4, y(b.score) - 19, "1.29×, $267", "s mid");
    s += C(x(p.sa.usd), y(p.sa.score), 9, "f-sk dot", `SA+SE: ${X(p.sa.score)} for $78`) + T(x(p.sa.usd), y(p.sa.score) - 40, "SA+SE", "h2 mid") + T(x(p.sa.usd), y(p.sa.score) - 19, "1.19×, $78", "s mid");
    [["P=1", 0, 32, "mid"], ["P=2", -16, -30, "end"], ["P=3", 4, -38, "mid"]].forEach(([l, dx, dy, a]) => { const d = at(l); s += C(x(d.usd), y(d.opt), l === "P=3" ? 10 : 8, "f-cb dot", `ServeEvolve at ${l}: ${X(d.opt)} optimization, ${X(d.held)} held-out, $${Math.round(d.usd)}`) + T(x(d.usd) + dx, y(d.opt) + dy, l, "h2 " + a) + T(x(d.usd) + dx, y(d.opt) + dy + 21, `${X(d.opt)}, $${Math.round(d.usd)}`, "s " + a); });
    s += T(x1, y(1.235), "P=4 and 5 reach the same score", "s end") + T(x1, y(1.235) + 20, "for at most $413", "s end");
    return s;
  };
  FIG.budget = () => {
    const x0 = 54, x1 = 680, yb = 392, B = S.budget, x = lin(0, B.cap, x0, x1), y = lin(.85, 1.4, yb, 24);
    let s = frame({ x, y, x0, x1, yb, yt: [.9, 1, 1.1, 1.2, 1.3, 1.4], xt: [0, 100, 200, 300, 400] });
    const val = (d, u) => { let v = d.m[0]; d.x.forEach((q, i) => { if (q <= u) v = d.m[i]; }); return v; };
    const draw = (d, c) => { const pts = d.x.map((u, i) => [u, d.m[i]]).filter(q => q[0] <= B.cap); pts.push([B.cap, val(d, B.cap)]); return P(stair(pts.map(q => [x(q[0]), y(q[1])])), "ln t3 wp " + c); };
    s += draw(B.sweep, "mu") + draw(B.engram, "pl") + draw(B.sahw, "mu dash") + draw(B.sa, "sk dash") + draw(B.bo4, "tl") + draw(B.se, "cb");
    s += P(`M${n1(x(300))} 24V${yb}`, "ref");
    [["ServeEvolve", B.se, "f-cb"], ["Bo4+SE", B.bo4, "f-tl"]].forEach(([n, d, c]) => { const v = val(d, 300); s += C(x(300), y(v), 7, c + " dot", `${n} at $300: ${X(v)}`); });
    s += T(x(300) - 12, y(val(B.se, 300)) - 12, X(val(B.se, 300)) + " at $300", "v end") + T(x(300) + 12, y(val(B.bo4, 300)) + 26, X(val(B.bo4, 300)), "v");
    s += T(x1, y(val(B.se, 449)) + 46, "ServeEvolve", "h2 end halo") + T(x1, y(val(B.bo4, 449)) + 24, "Bo4+SE", "h2 end halo") + T(x1, y(val(B.sa, 449)) + 24, "SA+SE", "h2 end halo") + T(x1, y(val(B.sahw, 449)) - 9, "SA-HW", "s end halo") + T(x1, y(val(B.engram, 449)) + 22, "Engram", "s end halo") + T(x(90), y(.945) + 24, "24h Flag Sweep", "s halo");
    return s;
  };
  FIG.gh200 = () => {
    const x = lin(1, 1.4, 320, 700), bx = 850, bw = 420;
    let s = T(320, 18, "speedup over Best swept", "s") + R(bx, 5, 14, 14, "f-cb", 3) + T(bx + 22, 18, "gain from control plane", "b") + R(bx + 214, 5, 14, 14, "f-vm", 3) + T(bx + 236, 18, "gain from data plane", "b") + T(1456, 18, "GPU node-h", "s end") + P("M0 34H1456", "heavy");
    const why = { rl: ["GRPO RL", "Sibling dedup and recurrent", "save points one step earlier"], turn: ["Coding Turn", "FlashAttention-3 for prefill,", "no hidden CPU-GPU syncs"] };
    SE.gh200.seeds.forEach((d, i) => {
      const y = 46 + i * 84 + (i > 2 ? 14 : 0), t = SE.tasks[d.task];
      if (d.seed === 0) s += T(0, y + 42, why[d.task][0], "sf") + T(0, y + 76, why[d.task][1], "s") + T(0, y + 97, why[d.task][2], "s");
      s += barH(321, y + 22, Math.max(5, x(d.x) - 320), 24, "f-sl", `${t.name} seed ${d.seed}: ${X(d.x)} in ${d.rounds} rounds`) + T(x(d.x) + 14, y + 43, X(d.x), "N3") + T(820, y + 40, num(d.v, t.dp) + " " + t.unit, "b end");
      const w = d.ctrl / 100 * bw;
      s += G((w > 1 ? R(bx, y + 18, w - (d.data ? 1 : 0), 32, "f-cb", 3, `Control plane: ${d.ctrl}% of the gain`) : "") + (d.data ? R(bx + w + 1, y + 18, bw - w - 1, 32, "f-vm", 3, `Data plane: ${d.data}% of the gain`) : ""), 'class="gx"');
      if (d.ctrl > 20) s += T(bx + 12, y + 40, d.ctrl + "%", "on"); if (d.data > 20) s += T(bx + bw - 12, y + 40, d.data + "%", "on end");
      s += T(1456, y + 41, d.gpuH.toFixed(1), "v end") + T(306, y + 40, "seed " + d.seed, "s end");
      if (i !== 2 && i < 5) s += P(`M250 ${y + 78}H1456`, "grid"); else if (i === 2) s += P(`M0 ${y + 86}H1456`, "hair");
    });
    s += P("M320 46V560", "base");
    return s;
  };
  FIG.matrix = () => {
    const cases = [["A1", "Unpaced 16K prefill chunks", "Chat"], ["A2", "Recurrent-state pool too small", "RL"], ["A3", "GPU time spread over many kernels", "RL"], ["A4", "Decode time spread over many kernels", "Coding Turn"], ["B1", "Quadratic queue scan", "RL"], ["B2", "Eviction order inverted", "Coding Turn"], ["B3", "Redundant IPC and detokenizing", "Coding Batch"], ["B4", "Graph capture capped at 4 requests", "Chat"], ["C1", "Saturated, nothing to fix", "Chat"], ["C2", "Saturated, nothing to fix", "Chat"], ["C3", "Saturated, nothing to fix", "Coding"], ["C4", "Saturated, nothing to fix", "Coding"]];
    const M = [["Probes only", "largest single probe wins", [3, 3, 0, 0, 0, 0, 0, 0, 3, 3, 3, 3]], ["Source reading only", "one agent, no probes", [3, 3, 0, 0, 3, 3, 0, 1, 3, 3, 3, 3]], ["ServeEvolve", "probes and source reading", [3, 3, 0, 1, 3, 3, 1, 3, 3, 3, 3, 3]]];
    const x0 = 268, cw = 85, cx = i => x0 + i * cw + (i > 3 ? 12 : 0) + (i > 7 ? 12 : 0) + cw / 2;
    let s = "";
    [["Reachable by a flag or a GPU probe", 0, 3], ["Hidden in the source code", 4, 7], ["No headroom left", 8, 11]].forEach(g => { s += T((cx(g[1]) + cx(g[2])) / 2, 18, g[0], "h2 mid") + P(`M${cx(g[1]) - cw / 2 + 4} 32H${cx(g[2]) + cw / 2 - 4}`, "heavy"); });
    cases.forEach((c, i) => { s += T(cx(i), 60, c[0], "v mid"); });
    s += T(1456, 60, "correct", "s end");
    [2, 3].forEach(i => { s += R(cx(i) - cw / 2 + 3, 72, cw - 6, 296, "zn bd", 5); });
    s += R(cx(6) - cw / 2 + 3, 72, cw - 6, 296, "zn bd", 5);
    M.forEach((m, r) => {
      const y = 80 + r * 98, c = r === 2 ? "cb" : "ink";
      s += T(0, y + 42, m[0], "h") + T(0, y + 66, m[1], "s");
      m[2].forEach((h, i) => { let g = R(cx(i) - cw / 2 + 2, y, cw - 4, 92, "hit", 0, `${m[0]}, case ${cases[i][0]}: ${h} of 3 correct\n${cases[i][1]} (${cases[i][2]})`); for (let k = 0; k < 3; k++) g += C(cx(i) - 23 + k * 23, y + 46, 8.5, k < h ? "f-" + c : "ring " + (r === 2 ? "cb" : "ink")); s += G(g); });
      const tot = m[2].reduce((a, b) => a + b, 0);
      s += T(1456, y + 46, (tot / .36).toFixed(1) + "%", "N3 end") + T(1456, y + 68, tot + " of 36", "s end");
      if (r < 2) s += P(`M0 ${y + 95}H1456`, "grid");
    });
    s += P("M0 384H1456", "hair");
    const note = (x, k, t, l) => T(x, 424, k, "h2") + T(x, 450, t, "b") + l.map((q, i) => T(x, 476 + i * 22, q, "s")).join("");
    s += note(0, "A3, A4", "Compute spread over many kernels", ["With flags already tuned, the remaining gain is split", "across four kernel families, so no single one stands out."]);
    s += note(500, "B3", "Redundant IPC and detokenizing", ["It finds the right files in 3 of 3 seeds, but twice", "files the fix under the control plane."]);
    s += note(1000, "Why misses are affordable", "Each round still places four bets", ["Picks #2 to #4 supply 61% of promoted commits,", "and the ledger records what failed."]);
    return s;
  };

  /* ---------- code diffs ---------- */
  const KW = "def|return|if|else|elif|not|and|or|is|in|for|while|None|True|False|import|from|as|class|lambda";
  const RX = new RegExp(`(#.*$)|("[^"]*")|\\b(${KW})\\b|\\b(\\d+(?:\\.\\d+)?(?:e-?\\d+)?)\\b`, "g");
  const hl = t => { let o = "", i = 0, m; RX.lastIndex = 0; while ((m = RX.exec(t))) { o += esc(t.slice(i, m.index)); const k = m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : "n"; o += `<span class="tk-${k}">${esc(m[0])}</span>`; i = m.index + m[0].length; } return o + esc(t.slice(i)); };
  const HEAD = {
    infinity: ["Batch-gated streaming loads and stores", "RL +142 tok/s"], pdl: ["One guard condition", "Coding Batch −57.8 s"], nvlink: ["Scale pull blocks, lift the cap", "RL +121 tok/s"], fa3: ["FA3 prefill and shifted save points", "Turn −26 s, RL +259 tok/s"],
    lpm: ["From an absolute check to a relative one", "RL +646 tok/s"], parking: ["Chunk parking, excerpt", "0.874 → 0.911"], pacer: ["Page-aware slot lookup", "Coding Batch −170.3 s"], ttl: ["Pin after a tool call, price recomputation", "Coding Turn −6.1 s"], overlap: ["A dedicated communication stream", "Coding Turn −6.2 s"], sync: ["Remove three implicit waits", "RL +198 tok/s"]
  };
  function drawDiff(el) {
    const key = el.dataset.diff, d = SE.diffs[key], from = el.dataset.from;
    let L = d.lines.slice();
    if (from === "f2") L = L.slice(L.map(l => l[0]).lastIndexOf("f"));
    if (from === "n") L = [L[0]].concat(L.slice(L.findIndex(l => l[0] === "n") + 1));
    const row = l => {
      if (l[0] === "f") return `<span class="dl file">${esc(l[1])}</span>`;
      if (l[0] === "n") return `<span class="dl nt">${esc(l[1].replace(/^\.\.\. \[|\] \.\.\.$/g, ""))}</span>`;
      const k = l[0] === "+" ? "add" : l[0] === "-" ? "del" : "";
      return `<span class="dl ${k}" data-s="${l[0] === "-" ? "−" : l[0]}">${hl(l[1]) || " "}</span>`;
    };
    el.innerHTML = `<div class="diff-head"><b>${esc(HEAD[key][0])}</b><span>${esc(HEAD[key][1])}</span></div><div class="diff-body" tabindex="-1"><div>${L.map(row).join("")}</div></div>`;
  }

  /* ---------- render and wire toggles ---------- */
  const draw = svg => { svg.innerHTML = FIG[svg.dataset.fig](svg); };
  document.querySelectorAll("svg[data-fig]").forEach(draw);
  document.querySelectorAll("[data-diff]").forEach(drawDiff);

  const press = (seg, btn) => seg.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
  document.querySelectorAll("[data-panes]").forEach(box => {
    const seg = box.querySelector(".seg");
    seg.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      press(seg, b);
      box.querySelectorAll("[data-pane-id]").forEach(p => { p.hidden = p.dataset.paneId !== b.dataset.pane; });
    });
  });
  const split = document.getElementById("split-seg"), score = document.querySelector('[data-fig="score"]');
  split.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; press(split, b); score.dataset.split = b.dataset.split; draw(score); });

  /* S14: the toggle and the step key drive the same state */
  const dSeg = document.getElementById("dedup-seg"), dWrap = document.getElementById("dedup-wrap");
  const setDedup = m => { dWrap.dataset.mode = m; press(dSeg, dSeg.querySelector(`[data-mode="${m}"]`)); };
  dSeg.addEventListener("click", e => { const b = e.target.closest("button"); if (b) setDedup(b.dataset.mode); });
  document.getElementById("s14").addEventListener("deck:step", e => setDedup(e.detail ? "evolved" : "stock"));
})();

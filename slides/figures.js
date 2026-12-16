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
  /* task names used across the deck; S3 introduces them */
  const NAME = { chat: "Interactive Chat", rl: "RL Rollouts", turn: "Coding Turn", batch: "Coding Batch" };
  const FIG = {};

  /* ---------- S3: four workloads ---------- */
  FIG.tasks = () => {
    const rows = [
      ["Interactive Chat", ["Mooncake trace:", "bursty open-loop user turns"], ["Goodput: share of requests meeting", "first-token (≤ 3 s) and per-token", "(≤ 60 ms) latency targets"], 66.2, 33.8, "Burst queueing and long-prompt head-of-line blocking"],
      ["RL Rollouts", ["GRPO: 256 concurrent requests,", "8 shared-prefix rollouts per prompt"], ["Output throughput (tokens/s)"], 6.7, 93.3, "Continuous dense GPU forward steps and cross-GPU collectives"],
      ["Agentic Coding (Turn Latency)", ["Closed-loop multi-turn", "coding and tool sessions"], ["Mean wait time per turn"], 33.7, 66.3, "Per-turn cache reuse coupled with long-context GPU execution"],
      ["Agentic Coding (Batch Time)", ["Offline evaluation sweep over", "multi-turn coding sessions"], ["Total time to finish all sessions"], 46.3, 53.7, "High-concurrency batching coupled with sustained kernel throughput"]
    ];
    const ox = 452, bx = 812, bw = 644, y0 = 40, rh = 150, big = 'style="font-size:17px"';
    let s = T(0, 20, "Workload and traffic pattern", "h2") + T(ox, 20, "Service objective", "h2") + T(bx, 20, "Where headroom lives", "h2") + R(1200, 7, 14, 14, "f-cb", 3) + T(1222, 20, "Control plane", "b") + R(1346, 7, 14, 14, "f-vm", 3) + T(1368, 20, "Data plane", "b") + P("M0 38H1456", "heavy");
    rows.forEach((r, i) => {
      const y = y0 + i * rh, w = r[3] / 100 * bw;
      s += T(0, y + 55, r[0], "sf") + r[1].map((t, k) => T(0, y + 86 + k * 23, t, "b")).join("");
      s += r[2].map((t, k) => T(ox, y + 81 + (k - (r[2].length - 1) / 2) * 25, t, "b", big)).join("");
      s += G(R(bx, y + 30, w - 1, 50, "f-cb", 3, `${r[0]}, control plane: ${r[3]}% of measured sensitivity`) + R(bx + w + 1, y + 30, bw - w - 1, 50, "f-vm", 3, `${r[0]}, data plane: ${r[4]}% of measured sensitivity`), 'class="gx"');
      s += (w > 60 ? T(bx + 16, y + 62, Math.round(r[3]) + "%", "on", 'style="font-size:21px"') : T(bx + w / 2, y + 61, Math.round(r[3]) + "%", "on mid", 'style="font-size:18px"')) + T(bx + bw - 16, y + 62, Math.round(r[4]) + "%", "on end", 'style="font-size:21px"');
      s += T(bx, y + 110, r[5], "b", big);
      if (i < 3) s += P(`M0 ${y + rh}H1456`, "grid");
    });
    return s;
  };

  /* ---------- S7 ---------- */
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
  /* one real kernel profile (Interactive Chat, 4xMI300A, seed 2, round 1): top 6 of 82 device kernels, 6,664.9 ms of GPU time in total */
  FIG.kprof = () => {
    const rows = [
      ["Cijk_..._MT64x64x128", "hipBLASLt GEMM, small 64×64×128 tile", 10407, 3648, 54.7, "Cijk_Alik_Bljk_..._MT64x64x128_MI16x16x1\nhipBLASLt BF16 GEMM, 64×64×128 macro-tile"],
      ["aiter::cross_device_reduce_1stage", "one-stage AllReduce across the 4 GPUs", 3999, 1269, 19.0],
      ["quickreduce::allreduce_twoshot", "two-shot AllReduce across the 4 GPUs", 774, 414, 6.2],
      ["ck_tile::FmhaBatchPrefillPagedKV", "prefill attention over paged KV", 128, 286, 4.3],
      ["Memcpy HtoD", "host-to-device copy", 22, 179, 2.7],
      ["chunk_gated_delta_rule_fwd", "linear-attention (GDN) prefill", 384, 169, 2.5]
    ];
    const cx = 378, bx = 396, k = 3;
    let s = T(0, 18, "Top device kernels by self time", "s") + T(cx, 18, "calls", "s end") + T(bx, 18, "share of GPU time", "s") + P("M0 32H660", "heavy");
    rows.forEach(([name, role, calls, ms, pct, full], i) => {
      const y = 33 + i * 40, top = i === 0;
      s += T(4, y + 26, i + 1, top ? "h2 c-vm" : "b") + T(28, y + 17, name, "m", `style="font-size:14px${top ? ";font-weight:600" : ""}"`) + T(28, y + 34, role, "x");
      s += T(cx, y + 26, num(calls), top ? "v end" : "b end", 'style="font-size:16px;font-variant-numeric:tabular-nums"');
      s += barH(bx + 1, y + 10, pct * k, 20, top ? "f-vm" : "f-sl o60", `${full || name}\n${num(ms)} ms over ${num(calls)} calls`);
      s += top ? T(660, y + 29, pct.toFixed(1) + "%", "N3 end c-vm") : T(660, y + 26, pct.toFixed(1) + "%", "v end");
      s += P(`M0 ${y + 40}H660`, "grid");
    });
    return s + P(`M${bx} 33V273`, "base") + T(28, 294, "Other 76 kernels combined", "s") + T(660, 294, "10.6%", "v end c-mut");
  };

  /* ---------- S9: one real microbenchmark (RL Rollouts, 4xMI300A, seed 1, round 8); latencies in microseconds ---------- */
  FIG.bench = () => {
    const rows = [["shape_0", "decode, B = 179", .553, [123.2, 98.7, 121.1], "1.25×"], ["shape_1", "decode, B = 179", .285, [121.7, 97.8, 121.7], "1.24×"], ["shape_2", "mixed, B = 182", .103, [568.7, 567.8, 564.6], "1.00×"], ["shape_3", "mixed, B = 183", .058, [569.2, 568.5, 568.5], "1.00×"]];
    const cx = [278, 408, 538], w = 104;
    let s = R(cx[1] - w / 2, 50, w, 212, "zn vm", 6);
    ["1", "", "2"].forEach((n, i) => {
      s += R(cx[i] - w / 2, 2, w, 40, i === 1 ? "f-vm" : "bx vm w", 5);
      s += i === 1 ? T(cx[i], 28, "Candidate", "on mid", 'style="font-size:17px"') : `<text x="${cx[i]}" y="28" class="h2 mid">Base<tspan dy="4" style="font-size:12px">${n}</tspan></text>`;
      s += T(cx[i], 70, i === 1 ? "worktree" : "base_commit", "m mid", 'style="font-size:14px"');
      if (i < 2) s += P(`M${cx[i] + w / 2} 22H${cx[i + 1] - w / 2 - 3}`, "ln vm", 'marker-end="url(#a-vm)"');
    });
    s += T(0, 28, "kernel latency in μs", "s") + T(0, 70, "PYTHONPATH", "m", 'style="font-size:14px"') + T(670, 28, "speedup", "s end");
    rows.forEach(([id, mode, wt, us, x], k) => {
      const y = 78 + k * 46, on = k < 2;
      s += P(`M0 ${y}H670`, "grid") + T(0, y + 20, id, "m", 'font-weight="600"') + T(74, y + 20, mode, "b");
      s += R(0, y + 30, wt * 210, 9, "f-sl", 2, `${id}: ${(wt * 100).toFixed(1)}% of the score`) + T(wt * 210 + 8, y + 40, `weight ${(wt * 100).toFixed(1)}%`, "x");
      us.forEach((v, i) => { s += T(cx[i], y + 30, v.toFixed(1), i === 1 ? "v mid" : "b mid"); });
      s += T(670, y + 32, x, on ? "N3 end c-tl" : "N3 end c-mut");
    });
    return s + P("M0 262H670", "grid") + '<text x="0" y="284" class="b"><tspan class="h2">max |Δ| = 0</tspan> over every output and state tensor, on all four shapes.</text>' + T(0, 306, "The branch edits only the decode kernel, yet the mixed shapes still count.", "b");
  };

  /* ---------- S11: the three mechanisms of Stage 5 (schematics) ---------- */
  FIG.recal = () => {
    const px = [40, 72, 104, 138, 172, 206, 240, 272], dev = [2, -3, 3, -2, 3, -3, 2, -2], old = x => 112 - (x - 20) * .33, now = x => 120 - (x - 20) * .17;
    let s = P("M20 8V140H300", "axis") + T(160, 162, "batch size", "x mid") + T(0, 0, "step latency", "x mid", 'transform="translate(11 74) rotate(-90)"');
    s += P(line([[20, old(20)], [292, old(292)]]), "ln bd dash") + P(line([[20, now(20)], [292, now(292)]]), "ln sk t3") + px.map((x, i) => C(x, now(x) + dev[i], 4, "f-ink dot")).join("");
    return s + T(304, old(292) + 5, "stale model", "h2 c-bd") + T(304, now(292) - 2, "re-fitted model", "h2 c-sk") + T(304, now(292) + 19, "dots: steps measured", "x") + T(304, now(292) + 36, "after the commit", "x");
  };
  FIG.ledger = () => {
    const X0 = [0, 106, 192, 278], rows = [["Queueing", "gain", "not run", "review: unsafe clock", 0], ["Prefill stalls", "gain", "gain", "promoted", 1], ["Cache pool", "gain", "none", "replay: no speedup", 0], ["Eviction", "gain", "not run", "parity: stale cache", 0]];
    let s = ["Bottleneck", "Simulated", "Measured", "Outcome"].map((t, i) => T(X0[i] + (i ? 0 : 8), 16, t, "x")).join("") + P("M0 26H448", "heavy");
    rows.forEach((r, i) => {
      const y = 28 + i * 32;
      if (r[4]) s += R(0, y, 448, 31, "zn tl", 2);
      s += T(8, y + 21, r[0], "b") + T(X0[1], y + 21, r[1], "b c-sk") + T(X0[2], y + 21, r[2], r[2] === "gain" ? "b c-tl" : "b c-mut") + T(X0[3], y + 21, r[3], r[4] ? "h2 c-tl" : "b c-bd") + P(`M0 ${y + 32}H448`, "grid");
    });
    return s + T(448, 170, "illustrative entries", "x end");
  };
  FIG.halt = () => {
    const a = [[20, 128], [56, 104], [92, 80], [128, 56], [164, 50], [200, 46], [236, 44]], b = [[300, 108], [336, 78], [372, 50]];
    let s = R(146, 22, 96, 118, "zn tl", 3) + P("M20 8V140H440", "axis") + T(230, 162, "hardware-verified rounds", "x mid") + T(0, 0, "score", "x mid", 'transform="translate(11 74) rotate(-90)"');
    s += P(stair(a), "ln tl t3") + a.map(p => C(p[0], p[1], 4.5, "f-tl dot")).join("") + T(194, 98, "last P = 3", "b mid") + T(194, 118, "< 1.5σ", "h2 mid");
    s += P("M242 22V140", "ln bd") + T(249, 35, "stop", "h2 c-bd") + P("M286 56V140", "ref") + P(stair(b), "ln cb t3") + b.map(p => C(p[0], p[1], 4.5, "f-cb dot")).join("");
    return s + T(382, 48, "warm", "h2 c-cb") + T(382, 67, "restart", "h2 c-cb") + T(292, 130, "drift", "b");
  };

  /* ---------- B9: Engram, simulated against real ---------- */
  FIG.engram = () => {
    const rows = [
      [NAME.chat, S.traj.chat.engram.sim, null, "2 of 3 runs out of memory at startup, the third is slower"],
      [NAME.rl, S.traj.rl.engram.sim, null, "3 of 3 runs stall"],
      [NAME.turn, S.traj.turn.engram.sim, null, "3 of 3 runs crash on live requests"],
      [NAME.batch, S.traj.batch.engram.sim, S.normOpt.engram.m[3], "runs, but slower: 2,632 s against 2,394 s"]
    ];
    const x = lin(.8, 1.8, 190, 900), y0 = 70, rh = 108;
    let s = G(C(196, 18, 7, "ring pl") + T(212, 24, "Simulated speedup", "b") + C(388, 18, 7.5, "f-vm") + T(404, 24, "Measured on GPUs", "b") + P("M570 11l14 14M584 11l-14 14", "ln bd t3") + T(596, 24, "Fails, counted as 1.0×", "b"));
    [.8, 1, 1.2, 1.4, 1.6, 1.8].forEach(v => { s += P(`M${n1(x(v))} 46V502`, v === 1 ? "base" : "grid") + T(x(v), 528, v.toFixed(1) + "×", "ax mid"); });
    s += T(x(1), 554, "tuned flags", "s mid");
    rows.forEach((r, i) => {
      const y = y0 + i * rh + 30, v = r[2] || 1;
      s += T(0, y + 6, r[0], "h") + P(`M${n1(x(r[1]) - 12)} ${y}H${n1(x(v) + 18)}`, "ln bd", 'marker-end="url(#a-bd)"') + C(x(r[1]), y, 9, "ring pl", `${r[0]}: ${X(r[1])} in simulation`) + T(x(r[1]) + 18, y + 7, X(r[1]), "N3");
      if (r[2]) s += C(x(v), y, 9, "f-vm dot", `${r[0]}: ${X(v)} on GPUs`) + T(x(v) - 16, y + 6, X(v), "v end");
      else s += P(`M${n1(x(v) - 8)} ${y - 8}l16 16M${n1(x(v) + 8)} ${y - 8}l-16 16`, "ln bd t3");
      s += T(x(1) + 14, y + 32, r[3], "b halo");
    });
    return s;
  };

  /* ---------- S18: eight siblings (schematic) ---------- */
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

  /* ---------- S19: the relay on one chat run ---------- */
  FIG.relay = () => {
    const x = r => 50 + r * 86, y = lin(.5, .95, 548, 60), x1 = 868;
    let s = "";
    [.5, .6, .7, .8, .9].forEach(v => { s += P(`M42 ${n1(y(v))}H${x1}`, "grid") + T(34, y(v) + 5, v.toFixed(1), "ax end"); });
    for (let r = 0; r <= 9; r++) s += T(x(r), 578, r || "start", "ax mid");
    s += T((x(0) + x(9)) / 2, 608, "evolution round", "s mid") + T(0, 30, "goodput", "s");
    const dot = (r, v, c, t) => C(x(r), y(v), 8, c + " dot", t);
    s += C(x(0), y(.563), 8, "f-sl dot", "Tuned flags: 0.563") + T(x(0) - 4, y(.563) + 32, "0.563", "v") + T(x(0) - 4, y(.563) + 52, "tuned flags", "s");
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

  /* ---------- S12 ---------- */
  FIG.ladder = () => {
    const g = k => [A[k].geo[0][0], A[k].geo[1][0]];
    const L = [["Tuned flags", "swept", "f-sl", "(Best swept, 1.00×)", "Bayesian sweep"], ["HW-only agent", "sahw", "f-sl", "(SA-HW)", "no simulator"], ["1-round + sim", "sa", "f-sk o60", "(SA+SE)", "one session"], ["Best-of-4", "bo4", "f-tl", "(Bo4+SE, 1-round)", "four sessions"], ["ServeEvolve", "se", "f-cb", "(multi-round)", "with ledger memory"]];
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
    let s = T(0, 16, k ? "Fresh traces the search never saw" : "The traces the search ran on", "s") + T(284, 16, "speedup over tuned flags", "s") + P("M0 30H740", "heavy");
    keys.forEach((t, i) => {
      const y = 38 + i * 84, d = SE.tasks[t], b = A.swept[t][k][0], v = A.se[t][k][0], cut = k === 1 && t === "batch";
      s += T(0, y + 26, NAME[t], "h2") + T(0, y + 50, num(b, d.dp) + " → " + num(v, d.dp), "v") + T(0, y + 70, gain[i] + (cut ? ", one seed at 1.0×" : ""), "x");
      s += barH(285, y + 22, x(ratio[i]) - 285, 24, "f-cb", `${NAME[t]}, ${k ? "held-out" : "optimization"}\nTuned flags ${num(b, d.dp)}, ServeEvolve ${num(v, d.dp)} ± ${num(A.se[t][k][1], d.dp)}\n${X(ratio[i])} mean of per-seed speedups`) + T(x(ratio[i]) + 12, y + 43, X(ratio[i]), "N3");
      if (i < 3) s += P(`M0 ${y + 80}H740`, "grid");
    });
    s += P("M284 38V366", "base");
    return s;
  };

  /* ---------- S13 ---------- */
  FIG.codeflag = () => {
    const f = SE.codeFlag.flag[1], c = SE.codeFlag.code[1], j = SE.codeFlag.joint[1], p = f * c, x = lin(1, 1.62, 0, 600);
    const rows = [["Evolved flags on stock code", f, "f-sl"], ["Evolved code with the tuned flags", c, "f-cb"]];
    let s = P("M0 8V392", "base");
    rows.forEach((r, i) => { const y = 4 + i * 92; s += T(14, y + 22, r[0], "b") + barH(1, y + 34, x(r[1]), 24, r[2], `${r[0]}: ${X(r[1], 3)}`) + T(x(r[1]) + 14, y + 54, X(r[1], 3), "N3"); });
    s += T(14, 210, "If the two gains simply multiplied", "b") + `<rect x="1" y="222" width="${n1(x(p))}" height="24" rx="3" class="bx w dash" style="stroke:var(--mut)"/>` + T(x(p) + 14, 242, X(p, 3), "N3");
    s += T(14, 302, "Evolved code and flags together", "h2") + R(1, 314, x(p) - 2, 24, "f-cb gx", 0, `Joint: ${X(j, 3)}`) + barH(x(p) + 1, 314, x(j) - x(p) - 1, 24, "f-tl", `Beyond the product: ${X(j / p, 3)}`) + T(x(j) + 14, 335, X(j, 3), "N3");
    s += P(`M${n1(x(p))} 250V348`, "ref") + T((x(p) + x(j)) / 2, 368, "extra gain from working together", "b mid");
    return s;
  };
  FIG.commits = () => {
    const rows = [["GEMM and runtime", 37, "f-vm", "matrix kernels, collectives, graph capture"], ["Attention kernels", 16, "f-vm", "linear and standard attention"], ["Scheduling and admission", 10, "f-cb", "deferral, parking, sibling dedup"], ["KV and state cache", 3, "f-cb", "tool-call pinning, lazy state slots"]];
    const x = lin(0, 37, 0, 318);
    let s = "";
    rows.forEach((r, i) => { const y = i * 70; s += T(0, y + 24, r[0], "h2") + T(0, y + 46, r[3], "x") + barH(292, y + 12, x(r[1]), 24, r[2], `${r[0]}: ${r[1]} of 66 commits`) + T(292 + x(r[1]) + 12, y + 33, r[1], "N3") + T(292 + x(r[1]) + (r[1] > 9 ? 50 : 36), y + 32, Math.round(r[1] / .66) + "%", "s"); });
    s += P("M291 2V262", "base") + R(292, 272, 14, 14, "f-vm", 3) + T(314, 284, "data plane", "b") + R(420, 272, 14, 14, "f-cb", 3) + T(442, 284, "control plane", "b");
    return s;
  };

  /* ---------- S14 ---------- */
  FIG.ablate = () => {
    const rows = [
      ["Without diagnosis", "No probes or root-cause report.", "Agents guess where to edit, and chat's", "mixed bottlenecks punish that the most.", 90, 35, "0.594", "4,471"],
      ["Without the ledger", "No memory across rounds.", "RL's gains stack over seven to nine commits,", "so repeating dead ends costs the most.", 26, 67, "0.786", "3,856"],
      ["Without calibration", "A static cost model, not the fitted predictor.", "Batch shapes are misranked,", "which RL is most sensitive to.", 9, 35, "0.836", "4,457"]
    ];
    const bx = 470, x = lin(0, 100, 0, 690);
    let s = R(bx, 4, 14, 14, "f-cb", 3) + T(bx + 22, 17, NAME.chat, "b") + R(bx + 160, 4, 14, 14, "f-vm", 3) + T(bx + 182, 17, NAME.rl, "b") + T(1456, 17, "score without it (full system)", "s end") + P("M0 34H1456", "heavy");
    rows.forEach((r, i) => {
      const y = 48 + i * 188;
      s += T(0, y + 48, r[0], "sf") + T(0, y + 80, r[1], "b") + T(0, y + 108, r[2], "s") + T(0, y + 129, r[3], "s");
      s += barH(bx + 1, y + 32, x(r[4]), 40, "f-cb", `${r[0]}, chat: ${r[4]}% of the gain lost (goodput ${r[6]})`) + T(bx + x(r[4]) + 16, y + 66, r[4] + "%", "N2") + T(1456, y + 58, r[6] + " (0.864)", "v end");
      s += barH(bx + 1, y + 92, x(r[5]), 40, "f-vm", `${r[0]}, RL: ${r[5]}% of the gain lost (${r[7]} tok/s)`) + T(bx + x(r[5]) + 16, y + 126, r[5] + "%", "N2") + T(1456, y + 118, r[7] + " (5,121) tok/s", "v end");
      if (i < 2) s += P(`M0 ${y + 174}H1456`, "grid");
    });
    return s + P(`M${bx} 48V598`, "base");
  };

  /* ---------- S15: one stacked bar with its parts listed below ---------- */
  const stack = (parts, w) => {
    const all = parts.reduce((a, p) => a + p.v, 0), pos = [];
    let at = 0, bar = "", list = "";
    parts.forEach(p => { pos.push(at); at += p.v / all * w; });
    parts.forEach((p, i) => {
      const x0 = pos[i], x1 = i < parts.length - 1 ? pos[i + 1] - 2 : w, y = 62 + i * 46;
      bar += R(Math.min(x0, w - 3), 0, Math.max(3, x1 - x0), 40, p.c, 3, `${p.n}: ${p.k ? p.k + ", " : ""}${p.s}`);
      list += R(0, y, 14, 14, p.c, 3) + T(26, y + 13, p.n, "b", 'style="font-size:17px"') + (p.k ? T(w - 84, y + 15, p.k, "N3 end") + T(w, y + 13, p.s, "s end", 'style="font-size:17px"') : T(w, y + 15, p.s, "N3 end")) + (i < parts.length - 1 ? P(`M0 ${y + 30}H${w}`, "grid") : "");
    });
    return G(bar, 'class="gx"') + list;
  };
  FIG.cost = () => {
    const p = S.pareto.points.find(d => d.label === "P=3"), all = p.cGpu + p.cLlm + p.cCpu, pc = v => v / all * 100;
    return stack([{ n: "On-demand GPUs", v: p.cGpu, k: "$" + Math.round(p.cGpu), s: Math.round(pc(p.cGpu)) + "%", c: "f-vm" }, { n: "LLM tokens", v: p.cLlm, k: "$" + Math.round(p.cLlm), s: Math.round(pc(p.cLlm)) + "%", c: "f-sl" }, { n: "CPU simulation", v: p.cCpu, k: "<$1", s: pc(p.cCpu).toFixed(1) + "%", c: "f-sk" }], 680);
  };
  FIG.gpuh = () => {
    const v = SE.resources[0].parts.map(p => p.v);
    return stack([["Paired replays and online re-calibration", v[0] + v[1], "f-vm"], ["Brief Stage 3 kernel checks", v[2], "f-vm o60"], ["Initial calibration, profiling, and smoke tests", v[3], "f-vm o30"]].map(r => ({ n: r[0], v: r[1], s: r[1].toFixed(1) + "%", c: r[2] })), 680);
  };
  FIG.patience = () => {
    const at = l => S.pareto.points.find(d => d.label === l), x = lin(0, 450, 0, 340), bx = 168;
    let s = T(0, 16, "Stopping rule", "s") + T(bx, 16, "mean spend per run", "s") + T(680, 16, "held-out speedup", "s end") + P("M0 28H680", "heavy");
    [["P = 1", "P=1"], ["P = 2", "P=2"], ["P = 3 (default)", "P=3"], ["24 h, no halt", "24h"]].forEach((r, i) => {
      const d = at(r[1]), y = 32 + i * 49, on = r[1] === "P=3";
      if (on) s += R(0, y, 680, 46, "zn cb", 3);
      s += T(10, y + 29, r[0], on ? "h2" : "b", 'style="font-size:17px"') + barH(bx, y + 12, x(d.usd), 22, on ? "f-cb" : "f-sl", `${r[0]}: $${Math.round(d.usd)}, ${X(d.opt)} optimization, ${X(d.held)} held-out, ${d.pass} runs pass`) + T(bx + x(d.usd) + 12, y + 30, "$" + Math.round(d.usd), "v") + T(668, y + 32, X(d.held), "N3 end");
      if (i < 3) s += P(`M0 ${y + 47.5}H680`, "grid");
    });
    return s;
  };

  /* ---------- S16: the circled numbers match the three steps below the chart ---------- */
  FIG.drift = () => {
    const D = S.slo, U = S.surge, W = 690, yb = 372;
    const panel = (x0, title, sub, vals) => {
      const y = lin(0, .9, yb, 92), bw = 128, gap = (W - 12 - bw) / 3;
      let g = T(x0, 22, title, "h") + T(x0, 47, sub, "b") + P(`M${x0} ${yb}H${x0 + W}`, "base");
      g += P(`M${x0} ${n1(y(.864))}H${x0 + W}`, "ref") + T(x0, y(.864) - 9, "before the change: 0.864", "s");
      vals.forEach((v, i) => {
        const bx = x0 + 6 + i * gap, m = bx + bw / 2, inside = v[0] > .5;
        g += barV(bx, y(v[0]), bw, yb - y(v[0]), v[1], v[5]) + T(m, y(v[0]) + (inside ? 34 : -12), v[0].toFixed(3), i > 1 ? "on mid" : "v mid", 'style="font-size:24px"');
        g += C(m, yb + 24, 12, "f-ink") + T(m, yb + 29.5, Math.min(i + 1, 3), "on mid", 'style="font-size:15px"') + T(m, yb + 58, v[2], "b mid") + T(m, yb + 81, v[3], v[4] ? "h2 mid" : "b mid");
      });
      return g;
    };
    return panel(0, "Latency targets tightened", "first token 3 s to 2 s, per token 60 ms to 30 ms", [
      [D.base.reswept, "f-sl", "tuned flags,", "re-swept", 0, "Best flags after a new sweep: 0.304"], [D.start[0], "f-cb o45", "inherited commits", "$0", 1, "Earlier commits, no new search: 0.615"], [D.p1.score, "f-cb o80", "early stop", "$" + D.p1.usd, 1, `Early stop: ${D.p1.score} after ${D.p1.wall} h`], [D.final[0], "f-cb", "full run", "$" + D.usd, 1, `Full warm restart: ${D.final[0]} after ${D.wall} h`]
    ]) + panel(1456 - W, "Traffic doubles", "2× arrival rate, same latency targets", [
      [U.base.prior, "f-sl", "tuned flags,", "as before", 0, "Earlier tuned flags: 0.013"], [U.start[0], "f-cb o45", "inherited commits", "$0", 1, "Earlier commits, no new search: 0.555"], [U.p1.score, "f-cb o80", "early stop", "$" + U.p1.usd, 1, `Early stop: ${U.p1.score} after ${U.p1.wall} h`], [U.final[0], "f-cb", "full run", "$" + U.usd, 1, `Full warm restart: ${U.final[0]} after ${U.wall} h`]
    ]);
  };

  /* ---------- backup ---------- */
  /* B2: branches still alive after each stage */
  FIG.funnel = () => {
    const ST = [[358, "explored", "103 rounds", "f-sl"], [198, "after Stage 3", "160 screened out", "f-sk"], [131, "after Stage 4a", "67 rejected", "f-sk"], [115, "after Stage 4b", "4 failed, 12 skipped", "f-vm"], [66, "promoted", "49 rejected in replay", "f-tl"]];
    const cw = 297, w = lin(0, 358, 0, 250);
    return ST.map((r, i) => {
      const x = i * cw;
      return R(x, 4, 250, 14, "zn t", 3) + R(x, 4, w(r[0]), 14, r[3] + " gx", 3, `${r[0]} branches left (${(r[0] / 3.58).toFixed(1)}%)`) + T(x, 50, r[0], "N3") + T(x + 56, 40, r[1], "h2") + T(x + 56, 60, r[2], "s") + (i ? P(`M${x - 40} 11H${x - 10}`, "ln", 'marker-end="url(#a-ink)"') : "");
    }).join("");
  };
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
    s += P(`M${n1(x(b.usd - b.usdSd))} ${n1(y(b.score))}H${n1(x(b.usd + b.usdSd))}`, "ln tl") + C(x(b.usd), y(b.score), 9, "f-tl dot", `Best-of-4 (Bo4+SE): ${X(b.score)} for $267 ± $121`) + T(x(b.usd) + 8, y(b.score) - 36, "Best-of-4 (Bo4+SE)", "h2 end") + T(x(b.usd) + 8, y(b.score) - 15, "1.29×, $267", "s end");
    s += C(x(p.sa.usd), y(p.sa.score), 9, "f-sk dot", `1-round (SA+SE): ${X(p.sa.score)} for $78`) + T(x(p.sa.usd), y(p.sa.score) - 40, "1-round (SA+SE)", "h2 mid") + T(x(p.sa.usd), y(p.sa.score) - 19, "1.19×, $78", "s mid");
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
    [["ServeEvolve", B.se, "f-cb"], ["Best-of-4", B.bo4, "f-tl"]].forEach(([n, d, c]) => { const v = val(d, 300); s += C(x(300), y(v), 7, c + " dot", `${n} at $300: ${X(v)}`); });
    s += T(x(300) - 12, y(val(B.se, 300)) - 12, X(val(B.se, 300)) + " at $300", "v end") + T(x(300) + 12, y(val(B.bo4, 300)) + 26, X(val(B.bo4, 300)), "v");
    s += T(x1, y(val(B.se, 449)) + 44, "ServeEvolve", "h2 end halo") + T(x1, y(val(B.bo4, 449)) - 9, "Best-of-4 (Bo4+SE)", "h2 end halo") + T(x1, y(val(B.sa, 449)) + 24, "1-round (SA+SE)", "h2 end halo") + T(x1, y(val(B.sahw, 449)) - 9, "HW-only agent (SA-HW)", "s end halo") + T(x1, y(val(B.engram, 449)) + 22, "Simulator-only (Engram)", "s end halo") + T(x(90), y(.945) + 24, "24 h flag sweep", "s halo");
    return s;
  };
  FIG.gh200 = () => {
    const x = lin(1, 1.4, 320, 700), bx = 850, bw = 420;
    let s = T(320, 18, "speedup over tuned flags", "s") + R(bx, 5, 14, 14, "f-cb", 3) + T(bx + 22, 18, "gain from control plane", "b") + R(bx + 214, 5, 14, 14, "f-vm", 3) + T(bx + 236, 18, "gain from data plane", "b") + T(1456, 18, "GPU node-h", "s end") + P("M0 34H1456", "heavy");
    const why = { rl: [NAME.rl, "Sibling dedup and recurrent", "save points one step earlier"], turn: [NAME.turn, "FlashAttention-3 for prefill,", "no hidden CPU-GPU syncs"] };
    SE.gh200.seeds.forEach((d, i) => {
      const y = 46 + i * 84 + (i > 2 ? 14 : 0), t = SE.tasks[d.task];
      if (d.seed === 0) s += T(0, y + 42, why[d.task][0], "sf") + T(0, y + 76, why[d.task][1], "s") + T(0, y + 97, why[d.task][2], "s");
      s += barH(321, y + 22, Math.max(5, x(d.x) - 320), 24, "f-sl", `${NAME[d.task]} seed ${d.seed}: ${X(d.x)} in ${d.rounds} rounds`) + T(x(d.x) + 14, y + 43, X(d.x), "N3") + T(820, y + 40, num(d.v, t.dp) + " " + t.unit, "b end");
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
    const cases = [["A1", "Unpaced 16K prefill chunks", "Chat"], ["A2", "Recurrent-state pool too small", "RL"], ["A3", "GPU time spread over many kernels", "RL"], ["A4", "Decode time spread over many kernels", "Coding Turn"], ["B1", "Quadratic queue scan", "RL"], ["B2", "Eviction order inverted", "Coding Turn"], ["B3", "Redundant inter-process messaging and detokenizing", "Coding Batch"], ["B4", "Graph capture capped at 4 requests", "Chat"], ["C1", "Saturated, nothing to fix", "Chat"], ["C2", "Saturated, nothing to fix", "Chat"], ["C3", "Saturated, nothing to fix", "Coding"], ["C4", "Saturated, nothing to fix", "Coding"]];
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
    s += note(500, "B3", "Redundant inter-process messaging and detokenizing", ["It finds the right files in 3 of 3 seeds, but twice", "files the fix under the control plane."]);
    s += note(1000, "Why misses are affordable", "Each round still places four bets", ["Picks #2 to #4 supply 61% of promoted commits,", "and the ledger records what failed."]);
    return s;
  };

  /* ---------- code diffs ---------- */
  const KW = "def|return|if|else|elif|not|and|or|is|in|for|while|None|True|False|import|from|as|class|lambda";
  const RX = new RegExp(`(#.*$)|("[^"]*")|\\b(${KW})\\b|\\b(\\d+(?:\\.\\d+)?(?:e-?\\d+)?)\\b`, "g");
  const hl = t => { let o = "", i = 0, m; RX.lastIndex = 0; while ((m = RX.exec(t))) { o += esc(t.slice(i, m.index)); const k = m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : "n"; o += `<span class="tk-${k}">${esc(m[0])}</span>`; i = m.index + m[0].length; } return o + esc(t.slice(i)); };
  const HEAD = {
    infinity: ["Batch-gated streaming loads and stores", "RL +142 tok/s"], pdl: ["One guard condition", "Coding Batch −57.8 s"], nvlink: ["Scale pull blocks, lift the cap", "RL +121 tok/s"], fa3: ["FlashAttention-3 prefill, shifted save points", "Turn −26 s, RL +259 tok/s"],
    lpm: ["From an absolute check to a relative one", "RL +646 tok/s"], parking: ["Chunk parking, excerpt", "0.874 → 0.911"], pacer: ["Page-aware slot lookup", "Coding Batch −170.3 s"], ttl: ["Pin after a tool call, price recomputation", "Coding Turn −6.1 s"], overlap: ["A dedicated communication stream", "Coding Turn −6.2 s"], sync: ["Remove three implicit waits", "RL +198 tok/s"]
  };
  const row = l => {
    if (l[0] === "f") return `<span class="dl file">${esc(l[1])}</span>`;
    if (l[0] === "n") return `<span class="dl nt">${esc(l[1].replace(/^\.\.\. \[|\] \.\.\.$/g, ""))}</span>`;
    const k = l[0] === "+" ? "add" : l[0] === "-" ? "del" : "";
    return `<span class="dl ${k}" data-s="${l[0] === "-" ? "−" : l[0]}">${hl(l[1]) || " "}</span>`;
  };
  function drawDiff(el) {
    const key = el.dataset.diff, d = SE.diffs[key], from = el.dataset.from;
    let L = d.lines.slice();
    if (from === "f2") L = L.slice(L.map(l => l[0]).lastIndexOf("f"));
    if (from === "n") L = [L[0]].concat(L.slice(L.findIndex(l => l[0] === "n") + 1));
    el.innerHTML = `<div class="diff-head"><b>${esc(HEAD[key][0])}</b><span>${esc(HEAD[key][1])}</span></div><div class="diff-body" tabindex="-1"><div>${L.map(row).join("")}</div></div>`;
  }

  /* S9: excerpts of the files from the same run as FIG.bench; names are the real ones, except that the environment variables are shortened */
  const CODE = {
    shapes: [1, "hot_shapes.json", "read-only, from calibration traces", `{ "cumulative_gpu_time_coverage": 0.888129, "shapes": [
  { "shape_id": "shape_0", "forward_mode": "decode", "batch_size": 179,
    "seq_lens": [1, 1, 1, ...], "step_count": 14851, "weight": 0.553195 },
  ...
  { "shape_id": "shape_2", "forward_mode": "mixed", "batch_size": 182,
    "seq_lens": [404, 32, 32, ...], "step_count": 466, "weight": 0.10329 }, ...`],
    bench: [2, "bench_candidate.py", "written by the explorer, excerpt", `from sglang.kernels.ops.attention.fla.chunk import chunk_gated_delta_rule
from sglang.kernels.ops.attention.fla.fused_recurrent import (
    fused_recurrent_gated_delta_rule_packed_decode,
)
shapes = json.loads(Path(os.environ["HOT_SHAPES_FILE"]).read_text())["shapes"]
seed, dump_dir = int(os.environ["BENCH_SEED"]), Path(os.environ["BENCH_DUMP_DIR"])

for s in shapes:
    if is_decode:
        inp = build_decode(B, sgen)
        fn = lambda pool: run_decode(inp, A_log, dt_bias, pool, idx)
    else:
        inp = build_mixed(seq_lens, sgen)
        fn = lambda pool: run_mixed(inp, pool, idx)
    # Validation dump: one step from a fresh, seed-determined pool.
    out = fn(ref_pool)
    torch.save({"out": out.cpu(), "state": ref_pool[idx].cpu()},
               dump_dir / f"{sid}.pt")
    ms = time_fn(fn, timing_pools, scratch)  # four 746 MB pools, 256 MB cache
    per_shape.append({"shape_id": sid, "latency_ms": ms})`]
  };
  function drawCode(el) {
    const [no, file, tag, text] = CODE[el.dataset.code];
    el.innerHTML = `<div class="diff-head"><b><i>${no}</i><code>${esc(file)}</code></b><span>${esc(tag)}</span></div><div class="diff-body" tabindex="-1"><div>${text.split("\n").map(l => row([" ", l])).join("")}</div></div>`;
  }

  /* ---------- render and wire toggles ---------- */
  const draw = svg => { svg.innerHTML = FIG[svg.dataset.fig](svg); };
  document.querySelectorAll("svg[data-fig]").forEach(draw);
  document.querySelectorAll("[data-diff]").forEach(drawDiff);
  document.querySelectorAll("[data-code]").forEach(drawCode);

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

  /* S18: the toggle and the step key drive the same state */
  const dSeg = document.getElementById("dedup-seg"), dWrap = document.getElementById("dedup-wrap");
  const setDedup = m => { dWrap.dataset.mode = m; press(dSeg, dSeg.querySelector(`[data-mode="${m}"]`)); };
  dSeg.addEventListener("click", e => { const b = e.target.closest("button"); if (b) setDedup(b.dataset.mode); });
  dWrap.closest(".slide").addEventListener("deck:step", e => setDedup(e.detail ? "evolved" : "stock"));
})();

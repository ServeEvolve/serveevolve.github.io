/* Data for the ServeEvolve project page.
   Tables are transcribed from the paper. The block between the GEN markers is produced mechanically
   from the paper's figure data and diff listings, so trajectories and code are not retyped by hand. */
const SE = {};

/* up: true when a larger raw value is better; dp: decimals shown for raw values */
SE.tasks = {
  chat:  { name: "Mooncake Chat", short: "Chat",  unit: "goodput", up: true,  dp: 3 },
  rl:    { name: "GRPO RL",       short: "RL",    unit: "tok/s",   up: true,  dp: 0 },
  turn:  { name: "Coding Turn",   short: "Turn",  unit: "s",       up: false, dp: 1 },
  batch: { name: "Coding Batch",  short: "Batch", unit: "s",       up: false, dp: 0 }
};

SE.systems = {
  def:    { name: "Default",        cls: "s-def",    what: "Stock SGLang flags" },
  swept:  { name: "Best swept",     cls: "s-swept",  what: "32-trial Bayesian flag sweep per task; the shared 1.0× baseline" },
  sweep:  { name: "24h Flag Sweep", cls: "s-sweep",  what: "Sequential flag search for 24 h, starting from Default" },
  cont:   { name: "Continuum",      cls: "s-cont",   what: "Human-expert policy: tool-gap cache pinning with program-level FCFS" },
  aut:    { name: "Autellix",       cls: "s-aut",    what: "Human-expert policy: lineage-aware attained-service scheduling" },
  engram: { name: "Engram",         cls: "s-engram", what: "Multi-generation search inside the simulator, no hardware gating" },
  sahw:   { name: "SA-HW",          cls: "s-sahw",   what: "Single agent on GPUs only, no simulator" },
  sa:     { name: "SA+SE",          cls: "s-sa",     what: "Single agent session with ServeEvolve's simulator and verifier" },
  bo4:    { name: "Bo4+SE",         cls: "s-bo4",    what: "Best of four independent single-agent sessions" },
  se:     { name: "ServeEvolve",    cls: "s-se",     what: "Full multi-round loop, default P = 3 stopping" }
};

/* 4×MI300A main benchmark. Each cell is [optimization, held-out]; a value is [mean, SD, mark] or null.
   Marks: d = with-fallback dagger, e = Engram hardware-failure double dagger, s = coding-only star. */
SE.mi300a = {
  groups: [
    { title: "External, swept, simulator-only, and hardware-only baselines", rows: ["def", "swept", "sweep", "cont", "aut", "engram", "sahw"] },
    { title: "Evolution on ServeEvolve's screening and verification stack (+SE)", rows: ["sa", "bo4", "se"] }
  ],
  rows: {
    def:    { chat: [[0.494], [0.462]], rl: [[2752], [2760]], turn: [[235.3], [273.1]], batch: [[2524], [3256]], geo: [[0.877], [0.774]], cost: null },
    swept:  { chat: [[0.563], [0.515]], rl: [[3240], [3237]], turn: [[197.1], [155.7]], batch: [[2394], [2684]], geo: [[1.000], [1.000]], cost: [20.7, 331] },
    sweep:  { chat: [[0.550], [0.486]], rl: [[3585], [3584]], turn: [[211.3], [164.8]], batch: [[2431], [2703]], geo: [[0.998], [0.995]], cost: [21.6, 345] },
    cont:   { chat: null, rl: null, turn: [[195.3], [152.1]], batch: [[2378], [2686]], geo: [[1.008, null, "s"], [1.011, null, "s"]], cost: [1.5, 24] },
    aut:    { chat: null, rl: null, turn: [[198.5], [153.9]], batch: [[2391], [2686]], geo: [[0.997, null, "s"], [1.006, null, "s"]], cost: [0.8, 12] },
    engram: { chat: [[0.557, 0.009, "e"], [0.513, 0.005, "e"]], rl: [[3240, 0, "e"], [3237, 0, "e"]], turn: [[197.1, 0.0, "e"], [155.7, 0.0, "e"]], batch: [[2632, 535], [2882, 393]], geo: [[0.980, null, "e"], [0.984, null, "e"]], cost: [0.7, 208] },
    sahw:   { chat: [[0.635, 0.147], [0.601, 0.180]], rl: [[3283, 36], [3268, 34]], turn: [[201.1, 0.7], [156.8, 0.3]], batch: [[2392, 18], [2687, 7]], geo: [[1.029], [1.040]], cost: [4.0, 69] },
    sa:     { chat: [[0.763, 0.034], [0.753, 0.034]], rl: [[4115, 547], [4076, 556, "d"]], turn: [[188.5, 12.8], [154.6, 1.6, "d"]], batch: [[2185, 161], [2485, 141]], geo: [[1.187], [1.158, null, "d"]], cost: [3.9, 78] },
    bo4:    { chat: [[0.838, 0.053], [0.842, 0.045]], rl: [[4388, 36], [4370, 39, "d"]], turn: [[173.5, 16.7], [133.1, 13.5]], batch: [[2009, 127], [2320, 100]], geo: [[1.289], [1.287, null, "d"]], cost: [10.6, 267] },
    se:     { chat: [[0.864, 0.042], [0.854, 0.050]], rl: [[5121, 151], [5106, 151]], turn: [[175.5, 7.3], [133.0, 5.2]], batch: [[1950, 108], [2413, 247, "d"]], geo: [[1.354], [1.361, null, "d"]], cost: [17.4, 404] }
  },
  /* bold cells in the paper's table: [row, column, split] */
  best: ["se.chat.0", "se.chat.1", "se.rl.0", "se.rl.1", "bo4.turn.0", "se.turn.1", "se.batch.0", "bo4.batch.1", "se.geo.0", "se.geo.1"]
};

/* 4×GH200 cross-vendor transfer (two-run optimization scores). A value is [mean, SD]. */
SE.gh200 = {
  order: ["def", "swept", "cont", "aut", "sa", "se"],
  rows: {
    def:   { rl: [6605],        turn: [101.3],      geo: 0.909, cost: null },
    swept: { rl: [7979],        turn: [101.0],      geo: 1.000, cost: [13.1, 209] },
    cont:  { rl: null,          turn: [101.0],      geo: 1.001, turnOnly: true, cost: [0.6, 9] },
    aut:   { rl: null,          turn: [101.2],      geo: 0.999, turnOnly: true, cost: [0.6, 9] },
    sa:    { rl: [9568, 1198],  turn: [84.3, 14.6], geo: 1.210, cost: [2.4, 59] },
    se:    { rl: [10146, 385],  turn: [84.1, 14.3], geo: 1.247, cost: [9.0, 344] }
  },
  /* all six ServeEvolve runs; ctrl and data are the control-plane and data-plane shares of the gain (%) */
  seeds: [
    { task: "rl",   seed: 0, rounds: 41, v: 9804,  x: 1.23, ctrl: 79,  data: 21,  gpuH: 8.1 },
    { task: "rl",   seed: 1, rounds: 46, v: 10563, x: 1.32, ctrl: 95,  data: 5,   gpuH: 6.2 },
    { task: "rl",   seed: 2, rounds: 37, v: 10072, x: 1.26, ctrl: 100, data: 0,   gpuH: 6.7 },
    { task: "turn", seed: 0, rounds: 33, v: 100.5, x: 1.01, ctrl: 100, data: 0,   gpuH: 6.2 },
    { task: "turn", seed: 1, rounds: 24, v: 76.7,  x: 1.32, ctrl: 2,   data: 98,  gpuH: 14.5 },
    { task: "turn", seed: 2, rounds: 15, v: 75.0,  x: 1.35, ctrl: 0,   data: 100, gpuH: 12.6 }
  ]
};

/* Code-versus-flag decomposition over Best swept, 12 MI300A runs */
SE.codeFlag = {
  cols: ["Mooncake Chat", "GRPO RL", "Coding Turn", "Coding Batch", "Geomean"],
  flag:  [0.982, 1.196, 0.984, 1.014, 1.041],
  code:  [1.546, 1.183, 1.162, 1.180, 1.258],
  joint: [1.561, 1.578, 1.173, 1.231, 1.374]
};

/* Share of each task's verified MI300A gain by the layer of the commits that produced it (%) */
SE.layers = [
  { name: "Mooncake Chat", ctrl: 20.5, cross: 0,    data: 79.5 },
  { name: "GRPO RL",       ctrl: 33.7, cross: 0,    data: 66.3 },
  { name: "Coding Turn",   ctrl: 9.0,  cross: 0,    data: 91.0 },
  { name: "Coding Batch",  ctrl: 8.6,  cross: 11.7, data: 79.7 }
];

/* Outcome of all 358 explored branches (12 MI300A runs, 103 rounds); every branch has exactly one outcome */
SE.funnel = [
  { cls: "c-pre",  n: 160, name: "Screened out during exploration",
    d: "68 exit with no beneficial edit after local probing. 44 fall below the 1.01× bounded mini-replay threshold. 32 rank outside their round's top two screened candidates (14 CPU-simulated, 18 GPU-screened). 8 show a non-positive simulated gain, 5 fail mini-replay execution, 2 miss the microbenchmark speedup guard, and 1 leaves its declared target modules untouched." },
  { cls: "c-rev",  n: 67,  name: "Static AST check, diff review, and smoke test",
    d: "The reviewer agent, which has no shell access, vetoes 65 diffs at zero GPU cost: undeclared flag changes, drift from the stated hypothesis, races across chiplets, and clock divergence across tensor-parallel ranks. Static AST analysis blocks 1 dynamic environment-variable read. 1 candidate is killed for running out of memory during GPU smoke startup." },
  { cls: "c-skip", n: 12,  name: "Skipped for budget or merge conflict",
    d: "The wall-clock reservation guard skips 11 queued candidates near the 24 h cutoff. 1 sibling branch conflicts with an earlier winner from the same round." },
  { cls: "c-par",  n: 4,   name: "Stopped by semantic parity or boot checks",
    d: "Cold-cache parity aborts 2 RMSNorm fusion edits within 1.1 to 3.7 s, before any replay. 2 candidates fail engine readiness or the cache flush after probing." },
  { cls: "c-r1",   n: 39,  name: "Paired replay: aborted after one run",
    d: "The first full replay scores below +1.0σ of the task's replay noise, so the second run is never spent. This is 79.6% of the 49 candidates rejected after completing a full replay." },
  { cls: "c-r2",   n: 10,  name: "Paired replay: stalled, or failed the second run",
    d: "6 hit persistent multi-second stalls (3 on the first run, 3 on the second after first-run gains of +2.4σ to +7.3σ). 4 fail the second run: 2 reverse to a loss and 2 fall below the +1.5σ two-run mean." },
  { cls: "c-prom", n: 66,  name: "Promoted to live serving",
    d: "Verified on two full replays. By planner rank: 26 from the top-ranked branch, 19 from #2, 15 from #3, and 6 from #4." }
];

/* Mean per-run resource split, 12 MI300A runs taken to 24 h (%) */
SE.resources = [
  { title: "Active GPU time", total: "17.7 node-h", parts: [
    { cls: "c-ver",   v: 48.9, name: "Paired replay verification" },
    { cls: "c-recal", v: 14.9, name: "Online re-calibration" },
    { cls: "c-kern",  v: 28.0, name: "Kernel microbenchmarks and mini-replays" },
    { cls: "c-misc",  v: 8.2,  name: "Initial calibration, smoke tests, profiling" } ] },
  { title: "Loop wall-clock time", total: "22.4 h, excluding initial calibration", parts: [
    { cls: "c-ver",   v: 38.9, name: "Hardware verification" },
    { cls: "c-recal", v: 12.4, name: "Re-calibration" },
    { cls: "c-expl",  v: 36.9, name: "K = 4 exploration" },
    { cls: "c-misc",  v: 11.8, name: "Diagnosis, planning, review" } ] },
  { title: "Incremental spend", total: "$413 at 24 h", parts: [
    { cls: "c-gpu", v: 68.5, name: "On-demand GPUs" },
    { cls: "c-llm", v: 31.3, name: "LLM API tokens" },
    { cls: "c-cpu", v: 0.24, name: "CPU simulation ($0.98 per run)" } ] }
];

/* Fleet payback at default P = 3. hGpu: active GPU node-hours of search; hAll: all spend converted to
   node-hours at $16 per node-hour; d1Gpu and d1All: break-even serving hours for a single node. */
SE.fleet = {
  rl:    { name: "GRPO RL",      s: 1.580, hGpu: 17.42, hAll: 27.02, usd: 432.3, d1Gpu: 30.02, d1All: 46.56 },
  batch: { name: "Coding Batch", s: 1.228, hGpu: 18.74, hAll: 25.87, usd: 413.9, d1Gpu: 82.18, d1All: 113.43 }
};

/*@GEN-BEGIN@*/
SE.series = {"traj":{"chat":{"se":{"x":[0.0,1.0,2.0,3.0,3.4,3.6,4.2,5.2,6.2,6.4,6.9,7.9,8.8,9.8,10.0,10.5,11.5,12.3,12.4,13.4,13.6,14.6,15.6,15.8,16.8,17.8,18.8,19.3,19.4,20.4,21.4,21.6,22.6,23.14],"m":[1.0,1.0,1.0,1.0,1.1204,1.2422,1.3544,1.3544,1.3544,1.4003,1.413,1.413,1.4412,1.4412,1.4515,1.4592,1.4592,1.4676,1.4766,1.4766,1.484,1.484,1.484,1.4961,1.4961,1.4961,1.4961,1.499,1.5342,1.5342,1.5342,1.5553,1.5553,1.5613],"sd":[0.0,0.0,0.0,0.0,0.2086,0.2097,0.0154,0.0154,0.0154,0.0898,0.084,0.084,0.0546,0.0546,0.0722,0.0647,0.0647,0.0588,0.0496,0.0496,0.0624,0.0624,0.0624,0.0549,0.0549,0.0549,0.0549,0.0541,0.0359,0.0359,0.0359,0.0622,0.0622,0.0533],"stop":[21.88,1.5613],"n5":[23.14,1.5361]},"sa":{"x":4.07,"xsd":0.69,"m":1.3551,"sd":0.0601},"sweep":{"x":[0.0,0.58,1.11,1.64,22.26],"m":[0.8787,0.8869,0.9233,0.974,0.974],"n5":[22.26,0.9766]},"def":0.8787,"bo4":{"x":[0.0,7.8,8.4,10.0,11.11],"m":[1.0,1.169,1.4299,1.4906,1.4899],"sd":0.095},"engram":{"x":[0.0,6.49],"m":[1.0,0.9904],"sd":0.0166,"sim":1.7517},"sahw":{"x":[0.0,5.73],"m":[1.0,1.1283],"sd":0.2606}},"rl":{"se":{"x":[0.0,1.0,2.0,3.0,4.0,5.0,6.0,6.1,7.0,8.0,9.0,9.5,10.5,11.5,11.6,12.3,13.1,14.1,14.6,15.6,15.7,16.7,17.7,17.8,18.8,19.0,19.1,20.1,20.8,21.8,22.2,23.2,23.551],"m":[1.0,1.0,1.0,1.0,1.0435,1.0435,1.0435,1.1149,1.1664,1.1664,1.1664,1.2905,1.2905,1.2905,1.3697,1.4,1.4342,1.4342,1.4379,1.4409,1.4613,1.4613,1.4613,1.4682,1.4682,1.4828,1.509,1.509,1.5436,1.5624,1.5666,1.5666,1.584],"sd":[0.0,0.0,0.0,0.0,0.0754,0.0754,0.0754,0.108,0.1483,0.1483,0.1483,0.0696,0.0696,0.0696,0.0745,0.0507,0.0318,0.0318,0.0353,0.0376,0.0023,0.0023,0.0023,0.0096,0.0096,0.0224,0.0309,0.0309,0.0381,0.0209,0.0149,0.0149,0.0445],"stop":[23.55,1.584],"n5":[23.55,1.5803]},"sa":{"x":4.64,"xsd":2.07,"m":1.27,"sd":0.1688},"sweep":{"x":[0.0,0.53,1.01,1.49,1.96,2.42,5.17,12.48,14.23,15.45,16.32,16.73,17.56,18.82,19.99,20.38,21.93,22.33],"m":[0.8492,0.8623,0.8675,0.868,0.8838,0.9118,0.9631,1.0023,1.0302,1.0354,1.0375,1.0434,1.0547,1.0554,1.0604,1.0913,1.1214,1.1214],"n5":[22.33,1.1065]},"def":0.8492,"bo4":{"x":[0.0,4.3,5.0,6.5,7.08],"m":[1.0,1.2408,1.3541,1.3557,1.3542],"sd":0.0112},"engram":{"x":[0.0,10.1],"m":[1.0,1.0],"sd":0.0,"sim":1.5253},"sahw":{"x":[0.0,1.0],"m":[1.0,1.0133],"sd":0.0111}},"turn":{"se":{"x":[0.0,1.0,2.0,3.0,4.0,5.0,6.0,7.0,7.2,8.2,9.2,10.0,10.4,11.4,12.4,13.4,14.4,15.4,15.7,16.7,17.7,18.5,19.5,20.5,21.5,22.5,22.783],"m":[1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0607,1.0607,1.0607,1.0827,1.0959,1.0959,1.0959,1.0959,1.0959,1.0959,1.1274,1.1274,1.1274,1.1962,1.1962,1.1962,1.1962,1.1962,1.2131],"sd":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.1051,0.1051,0.1051,0.0921,0.0757,0.0757,0.0757,0.0757,0.0757,0.0757,0.0767,0.0767,0.0767,0.0445,0.0445,0.0445,0.0445,0.0445,0.0733],"stop":[22.78,1.2131],"n5":[22.78,1.1247]},"sa":{"x":4.88,"xsd":2.12,"m":1.0489,"sd":0.0731},"sweep":{"x":[0.0,1.65,6.38,12.17,19.95,20.74],"m":[0.8376,0.8793,0.8869,0.9159,0.9181,0.9181],"n5":[20.74,0.9328]},"def":0.8376,"bo4":{"x":[0.0,7.2,9.4,12.1,15.2,18.24],"m":[1.0,1.0034,1.0135,1.0599,1.1543,1.1434],"sd":0.1118},"engram":{"x":[0.0,19.48],"m":[1.0,1.0],"sd":0.0,"sim":1.3063},"sahw":{"x":[0.0,2.44],"m":[1.0,0.9803],"sd":0.0033}},"batch":{"se":{"x":[0.0,1.0,2.0,3.0,3.4,4.4,4.9,5.9,6.9,7.8,8.4,9.4,10.4,11.4,12.4,12.8,13.8,13.9,14.9,15.9,16.9,17.9,18.9,19.9,20.8,21.1,22.1,22.85],"m":[1.0,1.0,1.0,1.0,1.0134,1.0134,1.0644,1.0644,1.0644,1.0828,1.121,1.121,1.121,1.121,1.121,1.1466,1.1466,1.1938,1.1938,1.1938,1.1938,1.2088,1.2088,1.2088,1.2277,1.2339,1.2339,1.2376],"sd":[0.0,0.0,0.0,0.0,0.0233,0.0233,0.0792,0.0792,0.0792,0.0772,0.0292,0.0292,0.0292,0.0292,0.0292,0.0727,0.0727,0.0328,0.0328,0.0328,0.0328,0.0468,0.0468,0.0468,0.0445,0.0524,0.0524,0.0537],"stop":[22.85,1.2376],"n5":[22.85,1.2305]},"sa":{"x":5.59,"xsd":0.91,"m":1.0999,"sd":0.0837},"sweep":{"x":[0.0,1.64,7.15,11.91,21.03],"m":[0.9484,0.9583,0.9693,0.998,0.998],"n5":[21.03,0.985]},"def":0.9484,"bo4":{"x":[0.0,8.9,11.5,12.5,15.78],"m":[1.0,1.0262,1.1322,1.1972,1.195],"sd":0.0731},"engram":{"x":[0.0,22.97],"m":[1.0,0.9326],"sd":0.1706,"sim":1.2053},"sahw":{"x":[0.0,7.53],"m":[1.0,1.0009],"sd":0.0075}}},"budget":{"se":{"x":[0.0,56.2,59.4,60.1,61.8,80.9,84.1,107.8,109.0,116.5,118.6,130.4,134.2,149.2,153.2,164.0,164.9,172.8,185.0,185.4,194.9,198.0,214.4,224.8,228.7,232.7,235.4,241.6,241.9,255.0,276.1,277.7,278.7,279.0,284.1,327.4,330.2,337.5,339.6,343.5,344.2,353.9,356.4,361.5,379.6,387.1,395.9,399.3,399.3,411.0,414.9,421.6,437.8,450.0],"m":[1.0,1.0288,1.0323,1.0592,1.0706,1.094,1.1075,1.1168,1.1354,1.1522,1.1653,1.1679,1.1729,1.1831,1.185,1.2134,1.2195,1.2216,1.2232,1.2295,1.2333,1.2405,1.2422,1.2438,1.2518,1.2537,1.2716,1.2783,1.2848,1.2918,1.301,1.3036,1.3043,1.3089,1.3097,1.3113,1.3308,1.332,1.335,1.3356,1.3416,1.3493,1.3526,1.3579,1.3656,1.3703,1.372,1.3768,1.3778,1.3819,1.383,1.3843,1.3881,1.3881],"sd":[0.0,0.0463,0.0437,0.0499,0.0603,0.0194,0.0416,0.0395,0.0522,0.0671,0.0841,0.0881,0.0892,0.0734,0.0759,0.0383,0.0345,0.032,0.0349,0.0332,0.0275,0.0391,0.0423,0.0405,0.0387,0.0389,0.0159,0.011,0.006,0.0166,0.0123,0.0158,0.0159,0.0228,0.0217,0.0242,0.0215,0.023,0.0244,0.0248,0.015,0.0026,0.0084,0.0089,0.0045,0.0076,0.0083,0.0009,0.0025,0.0066,0.0065,0.0044,0.0041,0.0041],"stop":[404.3,1.3778],"n5":[412.6,1.3538]},"sa":{"x":[0.0,47.6,48.6,49.9,52.0,58.8,65.4,66.6,82.8,83.4,107.8,122.8,149.1],"m":[1.0,1.0065,1.0055,1.0319,1.0608,1.0836,1.1133,1.1158,1.1187,1.1362,1.1678,1.1745,1.187],"mean":[77.9,1.187]},"sweep":{"x":[0.0,8.5,9.3,16.2,17.8,23.9,26.2,26.3,26.4,31.4,38.8,82.7,102.1,114.4,190.6,194.8,199.6,227.7,247.2,261.1,267.7,280.9,301.2,319.2,319.7,326.1,350.8,357.2],"m":[0.8774,0.8808,0.8829,0.8842,0.8931,0.8933,0.8956,0.9076,0.9187,0.9229,0.9301,0.9429,0.9449,0.9476,0.9546,0.9623,0.9719,0.9786,0.9798,0.9804,0.9817,0.9844,0.9845,0.9851,0.9863,0.9934,1.0002,1.0002],"n5":[345.4,0.9982]},"cap":450.0,"bo4":{"x":[0.0,83.2,84.4,88.6,119.4,158.5,192.9,194.2,202.1,225.6,227.1,236.4,240.6,283.2,291.7,297.1,335.0,354.2,450.0],"m":[1.0,1.0288,1.0554,1.0787,1.0791,1.08,1.1039,1.1067,1.1472,1.1839,1.1922,1.1963,1.2015,1.2202,1.2306,1.2444,1.2516,1.2654,1.2654],"n5":1.2886,"meanUsd":267.4,"maxUsd":511.7},"engram":{"x":[0.0,73.3,241.6,259.0,433.3],"m":[1.0,0.9976,0.975,0.9795,0.9803],"n5":0.9803,"meanUsd":207.9,"maxUsd":433.3,"sim":1.4321},"sahw":{"x":[0.0,14.1,14.5,16.9,18.3,18.7,28.6,33.6,36.0,37.2,43.4,238.0,334.4],"m":[1.0,1.0007,1.0015,1.0019,1.004,1.004,1.0018,1.0003,0.9984,0.9967,0.9953,1.0296,1.0291],"n5":1.0291,"meanUsd":69.5,"maxUsd":334.4}},"normOpt":{"se":{"m":[1.5361,1.5803,1.1247,1.2305],"sd":[0.0739,0.0466,0.0476,0.0663]},"sa":{"m":[1.3551,1.27,1.0489,1.0999],"sd":[0.0601,0.1688,0.0731,0.0837]},"sweep":{"m":[0.9766,1.1065,0.9328,0.985]},"def":{"m":[0.8787,0.8492,0.8376,0.9484]},"bo4":{"m":[1.4899,1.3542,1.1434,1.195],"sd":[0.095,0.0112,0.1118,0.0731]},"engram":{"m":[0.9904,1.0,1.0,0.9326],"sd":[0.0166,0.0,0.0,0.1706]},"sahw":{"m":[1.1283,1.0133,0.9803,1.0009],"sd":[0.2606,0.0111,0.0033,0.0075]}},"normHeldSe":{"m":[1.6585,1.5775,1.1724,1.1198],"sd":[0.0964,0.0467,0.047,0.111]},"pareto":{"points":[{"label":"P=1","wall":11.36,"usd":209.1,"opt":1.1942,"held":1.2188,"pass":"12/12","gain":54.9,"gpuH":8.83,"cGpu":141.3,"cCpu":0.5,"cLlm":67.3,"savedUsd":49.3,"savedWall":50.8},{"label":"P=2","wall":21.01,"usd":374.2,"opt":1.3372,"held":1.3675,"pass":"12/12","gain":95.3,"gpuH":16.06,"cGpu":257.0,"cCpu":0.89,"cLlm":116.3,"savedUsd":9.3,"savedWall":9.0},{"label":"P=3","wall":22.77,"usd":404.3,"opt":1.3538,"held":1.3614,"pass":"11/12","gain":100.0,"gpuH":17.42,"cGpu":278.7,"cCpu":0.97,"cLlm":124.6,"savedUsd":2.0,"savedWall":1.4},{"label":"P=4","wall":22.88,"usd":407.0,"opt":1.3538,"held":1.3614,"pass":"11/12","gain":100.0,"gpuH":17.5,"cGpu":280.0,"cCpu":0.98,"cLlm":126.0,"savedUsd":1.3,"savedWall":0.9},{"label":"24h","wall":23.08,"usd":412.6,"opt":1.3538,"held":1.3614,"pass":"11/12","gain":100.0,"gpuH":17.66,"cGpu":282.6,"cCpu":0.98,"cLlm":129.0,"savedUsd":0.0,"savedWall":0.0}],"sa":{"wall":4.8,"usd":77.9,"score":1.187},"bo4":{"wall":11.35,"wallSd":3.73,"usd":267.4,"usdSd":121.1,"score":1.2886}},"load":{"scales":[0.7,0.85,1.0,1.15,1.3],"trigger":1.15,"se":{"g":[1.3482,1.3433,1.3158,1.2314,1.1955],"sd":[0.0115,0.0084,0.0109,0.0044,0.0065],"same":[1.1427,1.1929,1.3158,1.654,2.6043],"per":{"chat":{"raw":[0.889,0.868,0.837,0.82,0.758],"sd":[0.004,0.003,0.007,0.002,0.003]},"turn":{"raw":[109.342,121.536,125.787,143.286,147.24],"sd":[2.752,1.395,1.428,0.999,0.374]},"batch":{"raw":[2692.607,2390.327,2370.394,2485.902,2445.045],"sd":[1.266,34.255,48.422,19.593,38.464]}}},"swept":{"g":[1.1798,1.126,1.0,0.7445,0.459],"sd":[0.0042,0.0026,0.004,0.0068,0.0087],"same":[1.0,1.0,1.0,1.0,1.0],"per":{"chat":{"raw":[0.721,0.644,0.515,0.239,0.068],"sd":[0.005,0.004,0.004,0.004,0.003]},"turn":{"raw":[129.32,142.254,155.724,173.159,197.737],"sd":[1.091,0.27,1.549,1.989,6.542]},"batch":{"raw":[2754.282,2574.223,2684.106,2713.327,2875.92],"sd":[2.637,9.389,2.101,48.772,3.282]}}},"def":{"g":[1.123,1.0152,0.7279,0.3665,0.2755],"sd":[0.0021,0.0035,0.0437,0.0025,0.0084],"same":[0.9519,0.9015,0.7279,0.4923,0.6001],"per":{"chat":{"raw":[0.672,0.579,0.462,0.205,0.087],"sd":[0.002,0.003,0.015,0.004,0.008]},"turn":{"raw":[139.502,162.653,273.129,654.135,668.631],"sd":[0.713,1.466,48.37,3.901,8.018]},"batch":{"raw":[2759.305,2760.288,3554.871,5176.511,5058.112],"sd":[1.002,1.885,30.75,29.92,3.012]}}}},"slo":{"x":[0.0,0.25,0.5,0.75,1.0,1.25,1.5,1.75,2.0,2.25,2.5,2.75,3.0,3.25,3.5,3.75,3.906,4.0,4.25,4.5,4.75,5.0,5.032,5.25,5.5,5.75,6.0,6.25,6.5,6.57,6.75,7.0,7.007,7.25,7.5,7.75,8.0,8.25,8.5,8.75,8.854,9.0,9.25,9.5,9.75,9.987,10.0,10.25,10.5,10.75,10.889,11.0,11.25,11.307,11.5,11.75,12.0,12.25,12.5,12.75,13.0,13.25,13.5,13.75,14.0,14.25,14.5,14.75,15.0,15.25,15.5,15.75,16.0,16.25,16.5,16.603,16.75,17.0,17.133,17.25,17.5,17.75,18.0,18.25,18.5,18.75,19.0,19.25,19.442,19.5,19.75,20.0,20.25,20.5,20.75,20.866,21.0,21.25,21.5,21.581,21.75,22.0,22.25,22.5,22.75,23.0,23.25,23.5,23.75,24.0],"m":[0.6145,0.6145,0.6145,0.6145,0.6145,0.6145,0.6145,0.6145,0.6145,0.6145,0.6145,0.6145,0.6145,0.6145,0.6145,0.6145,0.6763,0.6763,0.6763,0.6763,0.6763,0.6763,0.7075,0.7075,0.7075,0.7075,0.7075,0.7075,0.7075,0.716,0.716,0.716,0.7228,0.7228,0.7228,0.7228,0.7228,0.7228,0.7228,0.7228,0.7295,0.7295,0.7295,0.7295,0.7295,0.7383,0.7383,0.7383,0.7383,0.7383,0.7445,0.7445,0.7445,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.762,0.7671,0.7671,0.7671,0.7711,0.7711,0.7711,0.7711,0.7711,0.7711,0.7711,0.7711,0.7711,0.7711,0.7742,0.7742,0.7742,0.7742,0.7742,0.7742,0.7742,0.777,0.777,0.777,0.777,0.7815,0.7815,0.7815,0.7815,0.7815,0.7815,0.7815,0.7815,0.7815,0.7815,0.7815],"sd":[0.023,0.023,0.023,0.023,0.023,0.023,0.023,0.023,0.023,0.023,0.023,0.023,0.023,0.023,0.023,0.023,0.0881,0.0881,0.0881,0.0881,0.0881,0.0881,0.0841,0.0841,0.0841,0.0841,0.0841,0.0841,0.0841,0.0701,0.0701,0.0701,0.0733,0.0733,0.0733,0.0733,0.0733,0.0733,0.0733,0.0733,0.0812,0.0812,0.0812,0.0812,0.0812,0.0861,0.0861,0.0861,0.0861,0.0861,0.0929,0.0929,0.0929,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0635,0.0552,0.0552,0.0552,0.0607,0.0607,0.0607,0.0607,0.0607,0.0607,0.0607,0.0607,0.0607,0.0607,0.0651,0.0651,0.0651,0.0651,0.0651,0.0651,0.0651,0.0656,0.0656,0.0656,0.0656,0.0585,0.0585,0.0585,0.0585,0.0585,0.0585,0.0585,0.0585,0.0585,0.0585,0.0585],"start":[0.615,0.023],"final":[0.784,0.056],"pre":0.864,"wall":23.0,"usd":383.0,"base":{"reswept":0.304,"prior":0.319,"def":0.29},"p1":{"wall":5.8,"usd":92.0,"score":0.714,"gain":86.0,"saved":76.0}},"surge":{"x":[0.0,0.25,0.5,0.75,1.0,1.25,1.5,1.75,2.0,2.25,2.5,2.75,3.0,3.023,3.25,3.5,3.75,4.0,4.25,4.5,4.602,4.75,5.0,5.25,5.5,5.544,5.75,6.0,6.25,6.5,6.642,6.75,7.0,7.119,7.25,7.5,7.75,8.0,8.13,8.25,8.5,8.75,8.953,9.0,9.25,9.5,9.75,10.0,10.25,10.5,10.75,10.773,11.0,11.25,11.5,11.75,12.0,12.232,12.25,12.5,12.75,12.819,13.0,13.25,13.5,13.75,14.0,14.25,14.5,14.75,14.758,15.0,15.25,15.5,15.75,16.0,16.25,16.5,16.646,16.75,17.0,17.25,17.5,17.75,18.0,18.25,18.5,18.75,19.0,19.25,19.5,19.75,20.0,20.25,20.5,20.75,21.0,21.027,21.25,21.5,21.75,22.0,22.25,22.5,22.75,23.0,23.25,23.5,23.75,24.0],"m":[0.5545,0.5545,0.5545,0.5545,0.5545,0.5545,0.5545,0.5545,0.5545,0.5545,0.5545,0.5545,0.5545,0.6172,0.6172,0.6172,0.6172,0.6172,0.6172,0.6172,0.7481,0.7481,0.7481,0.7481,0.7481,0.7589,0.7589,0.7589,0.7589,0.7589,0.7785,0.7785,0.7785,0.7885,0.7885,0.7885,0.7885,0.7885,0.7937,0.7937,0.7937,0.7937,0.7962,0.7962,0.7962,0.7962,0.7962,0.7962,0.7962,0.7962,0.7962,0.8084,0.8084,0.8084,0.8084,0.8084,0.8084,0.8111,0.8111,0.8111,0.8111,0.8304,0.8304,0.8304,0.8304,0.8304,0.8304,0.8304,0.8304,0.8304,0.8356,0.8356,0.8356,0.8356,0.8356,0.8356,0.8356,0.8356,0.8393,0.8393,0.8393,0.8393,0.8393,0.8393,0.8393,0.8393,0.8393,0.8393,0.8393,0.8393,0.8393,0.8393,0.8393,0.8393,0.8393,0.8393,0.8393,0.8428,0.8428,0.8428,0.8428,0.8428,0.8428,0.8428,0.8428,0.8428,0.8428,0.8428,0.8428,0.8428],"sd":[0.1928,0.1928,0.1928,0.1928,0.1928,0.1928,0.1928,0.1928,0.1928,0.1928,0.1928,0.1928,0.1928,0.2361,0.2361,0.2361,0.2361,0.2361,0.2361,0.2361,0.027,0.027,0.027,0.027,0.027,0.028,0.028,0.028,0.028,0.028,0.0556,0.0556,0.0556,0.0564,0.0564,0.0564,0.0564,0.0564,0.0479,0.0479,0.0479,0.0479,0.0487,0.0487,0.0487,0.0487,0.0487,0.0487,0.0487,0.0487,0.0487,0.0573,0.0573,0.0573,0.0573,0.0573,0.0573,0.0594,0.0594,0.0594,0.0594,0.026,0.026,0.026,0.026,0.026,0.026,0.026,0.026,0.026,0.017,0.017,0.017,0.017,0.017,0.017,0.017,0.017,0.021,0.021,0.021,0.021,0.021,0.021,0.021,0.021,0.021,0.021,0.021,0.021,0.021,0.021,0.021,0.021,0.021,0.021,0.021,0.0151,0.0151,0.0151,0.0151,0.0151,0.0151,0.0151,0.0151,0.0151,0.0151,0.0151,0.0151,0.0151],"start":[0.555,0.193],"final":[0.843,0.013],"pre":0.864,"wall":23.4,"usd":443.0,"base":{"prior":0.013,"def":0.0},"p1":{"wall":8.1,"usd":148.0,"score":0.803,"gain":95.0,"saved":67.0}},"transfer":{"labels":["Chat","RL","Turn","Batch"],"rows":[[1.6585,0.7821,1.3043,1.1636],[0.1771,1.5775,null,null],[1.2789,0.4177,1.1724,1.1196],[1.4035,0.8343,1.2276,1.1198]],"batchNoFallback":1.1797}};
SE.diffs = {
 "infinity": {
  "title": "AMD MI300A (gfx942): Infinity Cache streaming",
  "tag": "MI300A RL: +142 tok/s",
  "lines": [
   [
    "f",
    "kernels/ops/attention/fla/fused_recurrent.py"
   ],
   [
    "-",
    "b_h = tl.load(p_h0, mask=mask_h, other=0).to(tl.float32)"
   ],
   [
    "+",
    "b_h = tl.load("
   ],
   [
    "+",
    "    p_h0, mask=mask_h, other=0, cache_modifier=STATE_LOAD_CACHE_MODIFIER"
   ],
   [
    "+",
    ").to(tl.float32)"
   ],
   [
    "n",
    "... [recurrent Gated DeltaNet decode update] ..."
   ],
   [
    "-",
    "tl.store(p_ht, b_h.to(p_ht.dtype.element_ty), mask=mask_h)"
   ],
   [
    "+",
    "tl.store("
   ],
   [
    "+",
    "    p_ht, b_h.to(p_ht.dtype.element_ty), mask=mask_h,"
   ],
   [
    "+",
    "    cache_modifier=STATE_STORE_CACHE_MODIFIER,"
   ],
   [
    "+",
    ")"
   ],
   [
    "n",
    "... [host launcher policy: B=179 drops 121 μs → 98 μs] ..."
   ],
   [
    "+",
    "_GFX942_STATE_LOAD_CACHE_MODIFIER = \".cg\""
   ],
   [
    "+",
    "_GFX942_STATE_STORE_CACHE_MODIFIER = \".cs\""
   ],
   [
    "+",
    "_GFX942_STATE_STORE_MIN_BATCH = 128"
   ]
  ]
 },
 "pdl": {
  "title": "AMD MI300A (gfx942): Hopper PDL launch-guard fix",
  "tag": "MI300A Coding Batch: −57.8 s",
  "lines": [
   [
    "f",
    "kernels/ops/attention/fused_qk_rmsnorm_rope_gate.py"
   ],
   [
    " ",
    "def _pdl_supported() -> bool:"
   ],
   [
    "-",
    "    if not torch.cuda.is_available():"
   ],
   [
    "+",
    "    if not torch.cuda.is_available() or torch.version.hip is not None:"
   ],
   [
    "+",
    "        # ROCm reports gfx9xx as major 9; gdc_launch_dependents is NVIDIA-only."
   ],
   [
    " ",
    "        return False"
   ]
  ]
 },
 "nvlink": {
  "title": "NVIDIA GH200 (SM90): NVLink pull-plane uncap",
  "tag": "GH200 RL: +121 tok/s",
  "lines": [
   [
    "f",
    "srt/distributed/.../configs/custom_all_reduce_v2.py"
   ],
   [
    " ",
    "    num_push_blocks=num_sm,"
   ],
   [
    "-",
    "    num_pull_blocks=64,"
   ],
   [
    "+",
    "    num_pull_blocks=num_sm if world_size == 4 else 64,"
   ],
   [
    "f",
    "srt/distributed/device_communicators/custom_all_reduce_v2.py"
   ],
   [
    " ",
    "if max_pull_size is None:"
   ],
   [
    "-",
    "    max_pull_size = min(base_config.max_pull_bytes, max_size)"
   ],
   [
    "+",
    "    pull_cap = max_size"
   ],
   [
    "+",
    "    if (self.world_size == 4"
   ],
   [
    "+",
    "            and torch.cuda.get_device_capability(device)[0] == 9):"
   ],
   [
    "+",
    "        pull_cap = max(max_size, base_config.eager.max_pull_bytes)"
   ],
   [
    "+",
    "    max_pull_size = min(base_config.max_pull_bytes, pull_cap)"
   ]
  ]
 },
 "fa3": {
  "title": "NVIDIA GH200 (SM90): FA3 & Mamba grid shift",
  "tag": "Turn: −26 s; RL: +259 tok/s",
  "lines": [
   [
    "f",
    "srt/layers/attention/flashinfer_backend.py"
   ],
   [
    "n",
    "... [inside _select_extend_paged_backend: Hopper WGMMA/TMA; CUDA graphs stay on FA2] ..."
   ],
   [
    "+",
    "if (not torch.cuda.is_available()"
   ],
   [
    "+",
    "        or torch.cuda.get_device_capability()[0] != 9):"
   ],
   [
    "+",
    "    return self.prefill_backend"
   ],
   [
    "n",
    "... [16-bit causal/no-mask guard] ..."
   ],
   [
    "+",
    "return \"fa3\""
   ],
   [
    "f",
    "srt/managers/schedule_batch.py"
   ],
   [
    "+",
    "if (mask and mamba_track_seqlen_aligned == seq_end"
   ],
   [
    "+",
    "        and seq_end == len(req.origin_input_ids)"
   ],
   [
    "+",
    "        and mamba_track_seqlen_aligned - checkpoint_grid > prefix_len):"
   ],
   [
    "+",
    "    mamba_track_seqlen_aligned -= checkpoint_grid"
   ]
  ]
 },
 "parking": {
  "title": "Work-conserving chunk parking",
  "tag": "Chat: 0.874 → 0.911 goodput",
  "lines": [
   [
    "f",
    "srt/managers/scheduler.py"
   ],
   [
    "+",
    "def _is_ttft_doomed(self, req: Req, sticky: bool = False) -> bool:"
   ],
   [
    "+",
    "    if getattr(req, \"_ttft_doomed\", False):"
   ],
   [
    "+",
    "        return True"
   ],
   [
    "+",
    "    arrival = getattr(req, \"_vc_arrival_ms\", None)"
   ],
   [
    "+",
    "    if arrival is None:"
   ],
   [
    "+",
    "        return False"
   ],
   [
    "+",
    "    waited = self._vclock_ms - arrival"
   ],
   [
    "+",
    "    if waited + self._remaining_prefill_cost(req) > TTFT_DOOM_MS:"
   ],
   [
    "+",
    "        if sticky:"
   ],
   [
    "+",
    "            req._ttft_doomed = True"
   ],
   [
    "+",
    "        return True"
   ],
   [
    "+",
    "    return False"
   ],
   [
    "n",
    "... [yield single chunk lane only when a TTFT-feasible waiter exists] ..."
   ],
   [
    "+",
    "def _maybe_park_chunked_req(self) -> None:"
   ],
   [
    "+",
    "    req = self.chunked_req"
   ],
   [
    "+",
    "    if (req is None or not self._can_park(req)"
   ],
   [
    "+",
    "            or self._first_ttft_feasible_waiter() is None):"
   ],
   [
    "+",
    "        return"
   ],
   [
    "+",
    "    self._parked_chunked_req = req"
   ],
   [
    "+",
    "    self.chunked_req = None"
   ]
  ]
 },
 "lpm": {
  "title": "Relative tail gate unlocking prefix-match (lpm) dedup",
  "tag": "MI300A RL: +646 tok/s",
  "lines": [
   [
    "f",
    "srt/managers/schedule_policy.py"
   ],
   [
    "+",
    "IN_BATCH_PREFIX_CACHING_REL_TAIL_THRESHOLD = 256"
   ],
   [
    "n",
    "... [inside in-batch waiting-queue prefix check] ..."
   ],
   [
    "-",
    "if r.prefix_len <= IN_BATCH_PREFIX_CACHING_CHECK_THRESHOLD:"
   ],
   [
    "+",
    "if (len(prefix_ids) - r.prefix_len"
   ],
   [
    "+",
    "        >= IN_BATCH_PREFIX_CACHING_REL_TAIL_THRESHOLD):"
   ],
   [
    " ",
    "    match_result = self.waiting_queue_radix_tree.match_prefix("
   ],
   [
    "n",
    "Coupled launch flags: schedule_policy \"fcfs\" → \"lpm\", chunked_prefill_size 2048 → 4096"
   ]
  ]
 },
 "ttl": {
  "title": "Tool-call TTL & Mamba eviction pricing",
  "tag": "Coding Turn: −6.1 s",
  "lines": [
   [
    "f",
    "srt/mem_cache/common.py"
   ],
   [
    "+",
    "TOOL_TAIL_HOT_TTL_S = 30.0"
   ],
   [
    "n",
    "... [inside _stamp_tool_tail upon request completion] ..."
   ],
   [
    "+",
    "if _ended_in_tool_call(getattr(req, \"after_finish\", None)):"
   ],
   [
    "+",
    "    clock = globals().get(\"scheduler_clock\")"
   ],
   [
    "+",
    "    now = clock() if callable(clock) else time.monotonic()"
   ],
   [
    "+",
    "    node.hot_until = now + TOOL_TAIL_HOT_TTL_S"
   ],
   [
    "f",
    "srt/mem_cache/evict_policy.py"
   ],
   [
    "+",
    "hot_until = getattr(node, \"hot_until\", 0.0)"
   ],
   [
    "+",
    "if hot_until and hot_until > scheduler_now():"
   ],
   [
    "+",
    "    return (1, node.last_access_time)"
   ],
   [
    "n",
    "... [recompute cost to nearest surviving Mamba state ancestor] ..."
   ],
   [
    "-",
    "cached_without_this_node = node._tlru_cached_prefix_len - len(node.key)"
   ],
   [
    "+",
    "holds_state = self.state_holder_fn"
   ],
   [
    "+",
    "if holds_state is not None and holds_state(node):"
   ],
   [
    "+",
    "    anc = node.parent"
   ],
   [
    "+",
    "    while (anc is not None and anc.parent is not None"
   ],
   [
    "+",
    "            and not holds_state(anc)):"
   ],
   [
    "+",
    "        anc = anc.parent"
   ],
   [
    "+",
    "    cached_without_this_node = ("
   ],
   [
    "+",
    "        anc._tlru_cached_prefix_len if anc is not None else 0"
   ],
   [
    "+",
    "    )"
   ],
   [
    "+",
    "else:"
   ],
   [
    "+",
    "    cached_without_this_node = node._tlru_cached_prefix_len - len(node.key)"
   ]
  ]
 },
 "overlap": {
  "title": "Comm-stream AllReduce + FFN overlap",
  "tag": "Coding Turn: −6.2 s",
  "lines": [
   [
    "f",
    "srt/models/qwen3_5.py"
   ],
   [
    "+",
    "_PIPE_MIN_TOKENS = 12288"
   ],
   [
    "+",
    "_PIPE_NUM_SLICES = 2"
   ],
   [
    "+",
    "_PIPE_ROW_ALIGN = 256"
   ],
   [
    "+",
    "_pipe_comm_streams = {}"
   ],
   [
    "+",
    "def _pipe_comm_stream(device) -> torch.cuda.Stream:"
   ],
   [
    "+",
    "    key = (device.index if device.index is not None"
   ],
   [
    "+",
    "            else torch.cuda.current_device())"
   ],
   [
    "+",
    "    stream = _pipe_comm_streams.get(key)"
   ],
   [
    "+",
    "    if stream is None:"
   ],
   [
    "+",
    "        # Default priority on purpose: a high-priority stream here deadlocked"
   ],
   [
    "+",
    "        # the engine's forward stream on ROCm (the comm stream waits on compute"
   ],
   [
    "+",
    "        # events while compute waits on its all-reduces)."
   ],
   [
    "+",
    "        stream = torch.cuda.Stream(device=device)"
   ],
   [
    "+",
    "        _pipe_comm_streams[key] = stream"
   ],
   [
    "+",
    "    return stream"
   ]
  ]
 },
 "pacer": {
  "title": "Quadratic context pacer & Page-16 Split-KV",
  "tag": "Chat & Coding Batch",
  "lines": [
   [
    "f",
    "srt/managers/scheduler.py",
    "Chat: 0.815 → 0.874 after online re-calibration"
   ],
   [
    "+",
    "PREFILL_BASE_MS = 8.0"
   ],
   [
    "+",
    "PREFILL_MS_PER_TOKEN = 0.056"
   ],
   [
    "+",
    "PREFILL_CTX_MS_PER_TOKEN2 = 4.4e-7"
   ],
   [
    "+",
    "def _modelled_prefill_cost(extend_tokens: int, prefix_len: int) -> float:"
   ],
   [
    "+",
    "    return (PREFILL_MS_PER_TOKEN * extend_tokens"
   ],
   [
    "+",
    "        + PREFILL_CTX_MS_PER_TOKEN2"
   ],
   [
    "+",
    "        * (extend_tokens * (prefix_len + extend_tokens / 2.0)))"
   ],
   [
    "f",
    "kernels/ops/attention/paged_decode_splitkv.py",
    "Coding Batch: −170 s"
   ],
   [
    "+",
    "@triton.jit"
   ],
   [
    "+",
    "def _tile_slots(idx_base, pos, nmask, PAGE: tl.constexpr):"
   ],
   [
    "+",
    "    if PAGE > 1:"
   ],
   [
    "+",
    "        first = tl.load(idx_base + (pos // PAGE) * PAGE, mask=nmask, other=0)"
   ],
   [
    "+",
    "        slot = (first // PAGE).to(tl.int64) * PAGE + (pos % PAGE)"
   ],
   [
    "+",
    "    else:"
   ],
   [
    "+",
    "        slot = tl.load(idx_base + pos, mask=nmask, other=0).to(tl.int64)"
   ],
   [
    "+",
    "    return slot"
   ]
  ]
 },
 "sync": {
  "title": "Removing mid-forward stream syncs",
  "tag": "MI300A RL: +198 tok/s",
  "lines": [
   [
    "f",
    "kernels/ops/attention/fla/index.py"
   ],
   [
    "+",
    "# new_zeros, not new_tensor([0]): the latter is a pageable H2D copy that"
   ],
   [
    "+",
    "# synchronizes the stream (host stalls mid-forward, device then starves)."
   ],
   [
    " ",
    "return torch.cat("
   ],
   [
    "-",
    "    [cu_seqlens.new_tensor([0]), triton.cdiv(prepare_lens(cu_seqlens), chunk_size)]"
   ],
   [
    "+",
    "    [cu_seqlens.new_zeros(1), triton.cdiv(prepare_lens(cu_seqlens), chunk_size)]"
   ],
   [
    " ",
    ").cumsum(-1)"
   ],
   [
    "f",
    "srt/layers/attention/hybrid_linear_attn_backend.py"
   ],
   [
    "-",
    "return indices.clamp(0, query_start_loc[-1] - 1)"
   ],
   [
    "+",
    "# Tensor upper bound: clamp(int, 0-dim tensor) binds the Scalar overload,"
   ],
   [
    "+",
    "# which .item()s the bound and stalls the host on the forward stream."
   ],
   [
    "+",
    "return torch.minimum(indices.clamp_(min=0), query_start_loc[-1] - 1)"
   ],
   [
    "f",
    "srt/managers/schedule_batch.py"
   ],
   [
    "-",
    "if buf[1 - next_idx].item() == -1:"
   ],
   [
    "+",
    "if req.kv.mamba_ping_pong_empty[1 - next_idx]:"
   ]
  ]
 }
};
/*@GEN-END@*/

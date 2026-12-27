/** Xarita va issiqlik jadvali uchun rang guruhlari. */
export interface Colors {
  of: (v: number) => { fill: string; ink: string };
  legend: { color: string; label: string }[];
}

const SEQ = (i: number) => ({ fill: `var(--seq-${i})`, ink: `var(--seq-ink-${i})` });
const NEG = (i: number) => ({ fill: `var(--neg-${i})`, ink: `var(--neg-ink-${i})` });
const at = (sorted: number[], q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]!;

/**
 * Musbat qiymatlar — bitta rang, 5 ta teng guruh. Kamayish ham bo‘lsa — ikki rang: noldan past va yuqori.
 * `clear` — o‘sish ma’nosidagi ko‘rsatkich (ishora muhim).
 */
export function colorScale(values: number[], signed: boolean, short: (v: number) => string): Colors {
  const sorted = [...values].sort((a, b) => a - b);
  const [lo, hi] = [sorted[0] ?? 0, sorted.at(-1) ?? 0];
  if (signed && lo < 0) {
    const m = at([...values].map(Math.abs).sort((a, b) => a - b), 0.85) || 1;
    const steps = [
      { up: -m, c: NEG(3), label: `< ${short(-m)}` }, { up: -m / 2, c: NEG(2), label: `${short(-m)} … ${short(-m / 2)}` }, { up: 0, c: NEG(1), label: `${short(-m / 2)} … 0` },
      { up: m / 2, c: SEQ(1), label: `0 … ${short(m / 2)}` }, { up: m, c: SEQ(3), label: `${short(m / 2)} … ${short(m)}` }, { up: Infinity, c: SEQ(5), label: `> ${short(m)}` },
    ];
    const used = steps.filter((s, i) => values.some((v) => v < s.up && v >= (steps[i - 1]?.up ?? -Infinity)));
    return { of: (v) => steps.find((s) => v < s.up)!.c, legend: used.map((s) => ({ color: s.c.fill, label: s.label })) };
  }
  // bir xil qiymatlar ko‘p bo‘lsa (masalan, nollar), guruhlar soni kamayadi
  const cuts = [0.2, 0.4, 0.6, 0.8].map((q) => at(sorted, q)).filter((v, i, a) => v > lo && v !== a[i - 1]);
  const n = cuts.length;
  const color = (i: number) => SEQ(n ? 1 + Math.round((i / n) * 4) : 3);
  const edges = [lo, ...cuts, hi];
  return {
    of: (v) => color(cuts.filter((c) => v >= c).length),
    legend: Array.from({ length: n + 1 }, (_, i) => ({ color: color(i).fill, label: edges[i] === edges[i + 1] ? short(edges[i]!) : `${short(edges[i]!)} – ${short(edges[i + 1]!)}` })),
  };
}

/** Davlatlar bir-biridan minglab marta farq qiladi, shuning uchun chegaralar 3 barobardan o‘sadi. */
export function worldScale(max: number, brief: (v: number) => string): Colors {
  const nice = (v: number) => {
    const p = 10 ** Math.floor(Math.log10(v));
    return ([1, 2, 5, 10].find((m) => m * p >= v * 0.99) ?? 10) * p;
  };
  const cuts = [300, 100, 30, 8].map((k) => nice(max / k));
  return {
    of: (v) => SEQ(1 + cuts.filter((c) => v >= c).length),
    legend: [...cuts.map((c, i) => ({ color: SEQ(i + 1).fill, label: i ? `${brief(cuts[i - 1]!)} – ${brief(c)}` : `< ${brief(c)}` })), { color: SEQ(5).fill, label: `> ${brief(cuts[3]!)}` }],
  };
}

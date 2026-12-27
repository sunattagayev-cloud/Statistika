import { COUNTRY, IDS, REGION_CODES } from '../../src/data/ids.ts';
import type { Dataset } from '../../src/data/types.ts';

/** Hududlar yig‘indisi respublika jamiga teng bo‘lishi shart bo‘lgan jadvallar. */
const ADDITIVE = new Set<number>([IDS.population, IDS.births, IDS.deaths, IDS.unemployed, IDS.labourForce]);

/** Yangi nusxani tekshiradi. Matn qaytsa, nusxa rad etiladi va saytda eski ma’lumot qoladi. */
export function rejectReason(next: Dataset, prev: Dataset | null): string | null {
  if (!next.rows.length || !next.periods.length) return 'jadval bo‘sh keldi';
  if (!next.title.uz) return 'jadval nomi yo‘q';
  if (prev) {
    if (next.rows.length < prev.rows.length * 0.7) return `qatorlar keskin kamaygan: ${prev.rows.length} → ${next.rows.length}`;
    if (next.periods.length < prev.periods.length * 0.7) return `davrlar keskin kamaygan: ${prev.periods.length} → ${next.periods.length}`;
  }
  if (ADDITIVE.has(next.id)) {
    const total = next.rows.find((r) => r.c === COUNTRY);
    const parts = REGION_CODES.map((c) => next.rows.find((r) => r.c === c));
    if (!total || parts.some((p) => !p)) return 'respublika yoki hudud qatori yetishmaydi';
    for (let j = 0; j < next.periods.length; j++) {
      const t = total.v[j];
      const values = parts.map((p) => p!.v[j]);
      if (t == null || values.some((x) => x == null)) continue;
      const sum = values.reduce<number>((a, x) => a + x!, 0);
      if (Math.abs(sum / t - 1) > 0.005) return `${next.periods[j]}: hududlar yig‘indisi (${sum}) respublika jamiga (${t}) mos emas`;
    }
  }
  return null;
}

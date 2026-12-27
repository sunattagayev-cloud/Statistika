/** Jadvalni CSV qilib yuklab beradi (Excel uchun BOM bilan, UTF-8). */
export function downloadCsv(name: string, rows: (string | number | null)[][]) {
  const cell = (x: string | number | null) => {
    const s = x === null ? '' : String(x);
    return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  const blob = new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

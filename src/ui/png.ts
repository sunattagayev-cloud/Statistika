const PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linejoin', 'opacity', 'font-family', 'font-size', 'font-weight', 'text-anchor', 'paint-order', 'stop-color', 'stop-opacity'];

/** Kartadagi SVG grafikni sarlavha, izoh va manba bilan PNG qilib saqlaydi. */
export async function downloadPng(card: HTMLElement, name: string, title: string, sub: string, source: string) {
  const svg = card.querySelector<SVGSVGElement>('.plot svg');
  if (!svg) return;
  const { width: w, height: h } = svg.getBoundingClientRect();
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const from = [svg, ...svg.querySelectorAll<SVGElement>('*')];
  [copy, ...copy.querySelectorAll<SVGElement>('*')].forEach((el, i) => {
    const css = getComputedStyle(from[i]!);
    el.setAttribute('style', PROPS.map((p) => `${p}:${css.getPropertyValue(p)}`).join(';'));
  });
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', String(w));
  copy.setAttribute('height', String(h));
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await img.decode();

  const root = getComputedStyle(document.documentElement);
  const token = (k: string) => root.getPropertyValue(k).trim();
  const legend = [...card.querySelectorAll<HTMLElement>('.legend > *, .chips > .chip')].map((el) => ({ text: el.textContent!.trim(), color: getComputedStyle(el.querySelector('i')!).backgroundColor }));
  const PAD = 24;
  const scale = 2;
  const canvas = document.createElement('canvas');
  const c = canvas.getContext('2d')!;
  const font = (size: number, weight = 400) => { c.font = `${weight} ${size}px "Inter Variable", sans-serif`; };
  // izoh qatorlarga bo‘linadi
  font(12.5);
  const rows: (typeof legend)[] = [[]];
  let x = 0;
  for (const item of legend) {
    const len = c.measureText(item.text).width + 34;
    if (x + len > w && x) { rows.push([]); x = 0; }
    rows.at(-1)!.push(item);
    x += len;
  }
  const top = PAD + 24 + (sub ? 20 : 0) + (legend.length ? rows.length * 20 + 6 : 0) + 8;
  canvas.width = (w + PAD * 2) * scale;
  canvas.height = (top + h + 38 + PAD / 2) * scale;
  c.scale(scale, scale);
  c.fillStyle = token('--panel');
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = token('--ink');
  font(17, 600);
  c.fillText(title, PAD, PAD + 14, w);
  c.fillStyle = token('--ink-2');
  font(12.5);
  if (sub) c.fillText(sub, PAD, PAD + 36, w);
  rows.forEach((row, i) => {
    let lx = PAD;
    const ly = PAD + (sub ? 58 : 38) + i * 20;
    for (const item of row) {
      c.fillStyle = item.color;
      c.fillRect(lx, ly - 9, 10, 10);
      c.fillStyle = token('--ink-2');
      c.fillText(item.text, lx + 16, ly);
      lx += c.measureText(item.text).width + 34;
    }
  });
  c.drawImage(img, PAD, top, w, h);
  font(11.5);
  c.fillText(source, PAD, top + h + 26, w);
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name}.png`;
    a.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
}

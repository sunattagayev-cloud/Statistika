export class HttpError extends Error {
  status: number;
  constructor(status: number, url: string) {
    super(`HTTP ${status}: ${url}`);
    this.status = status;
  }
}

const UA = 'statistika-updater (+https://github.com/sunattagayev-cloud/Statistika)';
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Matnni yuklaydi; vaqtinchalik xatoda kutib, qayta urinadi. 4xx (429 dan tashqari) qayta urinilmaydi. */
export async function fetchText(url: string, tries = 4): Promise<string> {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(60_000) });
      if (!r.ok) throw new HttpError(r.status, url);
      return await r.text();
    } catch (e) {
      const permanent = e instanceof HttpError && e.status < 500 && e.status !== 429;
      if (permanent || i >= tries) throw e;
      await wait(1000 * 2 ** i);
    }
  }
}

/** `n` tadan parallel bajaradi, serverga ortiqcha yuk bermaslik uchun. */
export async function pool<T>(items: T[], n: number, fn: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  const worker = async () => {
    while (next < items.length) await fn(items[next++]!);
  };
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, worker));
}

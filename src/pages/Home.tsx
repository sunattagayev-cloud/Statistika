import { useApp } from '../app-context.ts';
import { COUNTRY, IDS } from '../data/ids.ts';
import { series, yearOnYear } from '../data/indicators.ts';
import { useDatasets, useHeadlines } from '../data/load.ts';
import { useSettings } from '../settings/store.ts';
import { TOPIC_ICONS } from '../topics/icons.ts';
import { SCREENS, screenBySlug } from '../topics/screens.ts';
import { Delta, Value } from '../ui/Brief.tsx';
import { KpiCard } from '../ui/KpiCard.tsx';
import { Spark } from '../ui/Spark.tsx';
import { WidgetCard } from '../viz/Custom.tsx';
import { DatasetCard } from './DatasetPage.tsx';

/** Bosh sahifadagi asosiy ko‘rsatkichlar: mavzu ekranlaridan olinadi. */
const KPIS = ([['milliy-hisoblar', 1857], ['narxlar', 1286], ['milliy-hisoblar', 660], ['mehnat-bozori', 522], ['demografiya', 246], ['mehnat-bozori', 1875], ['investitsiyalar', 1561], ['tashqi-iqtisodiy-faoliyat', 2407]] as const)
  .map(([slug, id]) => screenBySlug.get(slug)!.kpis.find((k) => k.id === id)!);
const SUMMARY = { gdp: IDS.gdpQuarterly, cpi: IDS.cpiMonthly, pop: IDS.population };

export function Home() {
  const { t, l, href } = useApp();
  const { stars } = useSettings();
  const headlines = useHeadlines();
  return (
    <>
      <div className="hero">
        <h1>{t('title')}</h1>
        <Summary />
      </div>
      <div className="kpis">{KPIS.map((k) => <KpiCard key={k.id} kpi={k} />)}</div>
      {stars.length > 0 && (
        <section>
          <h2>{t('starred')}</h2>
          <div className="grid">{stars.map((s) => <Starred key={s} id={s} />)}</div>
        </section>
      )}
      <div className="grid"><WidgetCard widget={screenBySlug.get('milliy-hisoblar')!.widgets[0]!} /></div>
      <section>
        <h2>{t('twenty_topics')}</h2>
        <p className="sub">{t('topics_sub')}</p>
        <div className="tiles">
          {SCREENS.map((s, i) => {
            const Icon = TOPIC_ICONS[s.slug]!;
            const b = headlines.status === 'ok' ? headlines.data[s.slug] : undefined;
            return (
              <a key={s.slug} className="card topic" href={href({ page: 'mavzu', id: s.slug })} style={{ '--i': i } as React.CSSProperties}>
                <span className="topic-icon"><Icon size={20} strokeWidth={1.8} /></span>
                <h3>{l(s.name)}</h3>
                {b ? <><p className="sub">{l(b.title)}</p><p className="brief-value"><Value b={b} /><Delta b={b} /></p><Spark values={b.trend} /></> : <div className="skeleton short" />}
              </a>
            );
          })}
        </div>
      </section>
    </>
  );
}

/** Saralangan karta: "mavzu/karta nomi" yoki "jadval/500". Nomi o‘zgargan karta ko‘rsatilmaydi. */
function Starred({ id }: { id: string }) {
  const [slug = '', ...rest] = id.split('/');
  const name = rest.join('/');
  if (slug === 'jadval') return <DatasetCard id={Number(name)} />;
  const widget = screenBySlug.get(slug)?.widgets.find((w) => w.title.uz === name);
  return widget ? <WidgetCard widget={widget} star={id} /> : null;
}

/** Sarlavha ostidagi jumla: eng so‘nggi raqamlar, ma’lumotdan to‘ldiriladi. */
function Summary() {
  const { t, f } = useApp();
  const loaded = useDatasets(SUMMARY);
  if (loaded.status !== 'ok') return <p className="lead" />;
  const gdp = series(loaded.data.gdp, COUNTRY, -100).at(-1)!;
  const cpi = yearOnYear(series(loaded.data.cpi, '1')).at(-1)!;
  const pop = series(loaded.data.pop, COUNTRY).at(-1)!;
  return (
    <p className="lead">
      {t('summary', {
        gdp: f.spct(gdp.value), gdpPeriod: f.yearToDate(gdp.period), cpi: f.pct(cpi.value), cpiPeriod: f.period(cpi.period),
        pop: `${f.num(pop.value / 1000, 2)}\u00a0${t('mln')}`, popPeriod: f.firstJanuary(pop.period),
      })}
    </p>
  );
}

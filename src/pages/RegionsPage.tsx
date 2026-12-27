import { useApp } from '../app-context.ts';
import { COUNTRY, REGION_CODES } from '../data/ids.ts';
import { useRegionBriefs } from '../data/load.ts';
import type { RegionBrief } from '../data/types.ts';
import { TOPIC_ICONS } from '../topics/icons.ts';
import { SCREENS, screenBySlug } from '../topics/screens.ts';
import { Value } from '../ui/Brief.tsx';
import { Message } from '../ui/Message.tsx';
import type { Spec } from '../viz/spec.ts';
import { SpecCard } from '../viz/VizCard.tsx';

const FALLBACK = '1726';
const key = (b: Pick<RegionBrief, 'topic' | 'index'>) => `${b.topic}.${b.index}`;

/** Hududlar: istalgan ko‘rsatkich xaritasi va tanlangan hududning barcha ko‘rsatkichlardagi o‘rni. */
export function RegionsPage() {
  const { t, l, go, route, regionName } = useApp();
  const briefs = useRegionBriefs();
  if (briefs.status !== 'ok') return <Message status={briefs.status} />;
  const all = briefs.data;
  const spec = (b: RegionBrief) => screenBySlug.get(b.topic)!.widgets[b.index] as Spec;
  const now = all.find((b) => key(b) === route.query.get('ind')) ?? all[0]!;
  const region = route.region === COUNTRY ? FALLBACK : route.region;
  const topics = SCREENS.map((s) => ({ s, items: all.filter((b) => b.topic === s.slug) })).filter((x) => x.items.length);

  return (
    <>
      <div className="hero"><h1>{t('nav_hududlar')}</h1></div>
      <div className="controls">
        <label htmlFor="ind">{t('indicator')}</label>
        <select id="ind" value={key(now)} onChange={(e) => go({ query: { ind: e.target.value } })}>
          {topics.map(({ s, items }) => <optgroup key={s.slug} label={l(s.name)}>{items.map((b) => <option key={key(b)} value={key(b)}>{l(spec(b).title)}</option>)}</optgroup>)}
        </select>
      </div>
      <div className="grid"><SpecCard key={key(now)} spec={{ ...spec(now), view: 'map' }} star={`${now.topic}/${spec(now).title.uz}`} wide /></div>
      <section>
        <h2>{t('profile', { region: regionName(region) })}</h2>
        <p className="sub">{t('profile_sub')}</p>
        <div className="controls">
          <label htmlFor="who">{t('profile_pick')}</label>
          <select id="who" value={region} onChange={(e) => go({ query: { region: e.target.value } })}>{REGION_CODES.map((c) => <option key={c} value={c}>{regionName(c)}</option>)}</select>
        </div>
        <div className="grid">
          {topics.map(({ s, items }) => {
            const Icon = TOPIC_ICONS[s.slug]!;
            return (
              <article key={s.slug} className="card">
                <h3 className="with-icon"><Icon size={17} strokeWidth={1.8} />{l(s.name)}</h3>
                <div className="profile">
                  {items.map((b) => (
                    <button type="button" key={key(b)} aria-pressed={b === now} onClick={() => { go({ query: { ind: key(b) } }); scrollTo({ top: 0, behavior: 'smooth' }); }}>
                      <span>{l(spec(b).title)}</span>
                      <Strip b={b} region={region} />
                      {region in b.values ? <Value b={{ ...b, value: b.values[region]! }} max={18} /> : <span className="value-unit">—</span>}
                      <Rank b={b} region={region} />
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}

function Rank({ b, region }: { b: RegionBrief; region: string }) {
  const { t } = useApp();
  const sorted = Object.values(b.values).sort((x, y) => y - x);
  const i = region in b.values ? sorted.indexOf(b.values[region]!) + 1 : 0;
  return <span className="rank-no" title={t('rank')}>{i ? <><b>{i}</b>/{sorted.length}</> : '—'}</span>;
}

/** 14 hudud bitta chiziqda: tanlangani ajralib turadi. */
function Strip({ b, region }: { b: RegionBrief; region: string }) {
  const vs = Object.values(b.values);
  const [lo, hi] = [Math.min(...vs), Math.max(...vs)];
  const at = (v: number) => `${((v - lo) / (hi - lo || 1)) * 100}%`;
  return (
    <span className="strip" aria-hidden="true">
      {Object.entries(b.values).map(([c, v]) => c !== region && <i key={c} style={{ left: at(v) }} />)}
      {region in b.values && <i className="me" style={{ left: at(b.values[region]!) }} />}
    </span>
  );
}

import type { ReactNode } from 'react';
import { useApp } from '../app-context.ts';

interface Props {
  title: ReactNode;
  sub?: ReactNode;
  legend?: ReactNode;
  note?: ReactNode;
  /** Manba jadvallar: karta ostida jadval sahifasiga havola bo‘ladi. */
  sources?: readonly number[];
  wide?: boolean;
  actions?: ReactNode;
  children: ReactNode;
}

export function Card({ title, sub, legend, note, sources, wide, actions, children }: Props) {
  const { t, href } = useApp();
  return (
    <article className={`card${wide ? ' wide' : ''}`}>
      <div className="card-head">
        <h2>{title}</h2>
        {actions}
      </div>
      {sub && <p className="sub">{sub}</p>}
      {legend}
      <div className="card-body">{children}</div>
      {note && <p className="note">{note}</p>}
      {sources && (
        <p className="src">
          {t('source')}: stat.uz,{' '}
          {sources.map((id, i) => (
            <span key={id}>{i > 0 && ', '}<a href={href({ page: 'jadval', id: String(id) })}>{id}</a></span>
          ))}
        </p>
      )}
    </article>
  );
}

export function Message({ status }: { status: 'loading' | 'error' }) {
  const { t } = useApp();
  return <p className="msg" role={status === 'error' ? 'alert' : 'status'}>{t(status)}</p>;
}

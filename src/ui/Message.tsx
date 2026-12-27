import { useApp } from '../app-context.ts';

export function Message({ status }: { status: 'loading' | 'error' }) {
  const { t } = useApp();
  if (status === 'loading') return <div className="skeleton" role="status" aria-label={t('loading')} />;
  return <p className="msg" role="alert">{t('error')}</p>;
}

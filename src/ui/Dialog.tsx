import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { useApp } from '../app-context.ts';

/** Tizim oynasi (dialog): Esc bilan yopiladi, fokus ichida qoladi. */
export function Dialog({ title, onClose, className, children }: { title: string; onClose: () => void; className: string; children: ReactNode }) {
  const { t } = useApp();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (!el.open) el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={ref} className={className} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="dialog-in">
        <div className="dialog-head">
          <h2>{title}</h2>
          <button type="button" className="icon" onClick={onClose} aria-label={t('close')} title={t('close')}><X size={18} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

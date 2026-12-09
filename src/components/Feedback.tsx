import {
  createContext, useCallback, useContext, useMemo, useRef, useState,
  type CSSProperties, type HTMLAttributes, type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../cx';
import { Icon, type IconName } from './Icon';

/* ---------------- Alert ---------------- */

export type AlertTone = 'success' | 'info' | 'warning' | 'danger';

const ALERT_ICON: Record<AlertTone, IconName> = { success: 'checkc', info: 'info', warning: 'alert', danger: 'xc' };

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: AlertTone;
  title?: ReactNode;
  /** Troca o ícone padrão do tom. */
  icon?: IconName;
  /** Mostra o botão de fechar e chama esta função ao clicar. */
  onClose?: () => void;
}

/** Alerta (`.alert .a-{tone}`). Erro e aviso usam `role="alert"`; os demais, `role="status"`. */
export function Alert({ tone = 'info', title, icon, onClose, className, children, ...rest }: AlertProps) {
  return (
    <div
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      className={cx('alert', `a-${tone}`, className)}
      {...rest}
    >
      <Icon name={icon ?? ALERT_ICON[tone]} />
      <div>{title && <b>{title}</b>}{children}</div>
      {onClose && (
        <button type="button" className="x" aria-label="Fechar" onClick={onClose}><Icon name="x" /></button>
      )}
    </div>
  );
}

/* ---------------- Badge e Chip ---------------- */

export type BadgeTone = 'success' | 'info' | 'warning' | 'danger' | 'accent' | 'yellow' | 'neutral' | 'gold';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  /** Sem o ponto à esquerda. */
  noDot?: boolean;
  icon?: IconName;
}

/** Selo de status (`.badge .b-{tone}`). A cor nunca comunica sozinha: sempre com texto. */
export function Badge({ tone = 'neutral', noDot, icon, className, children, ...rest }: BadgeProps) {
  return (
    <span className={cx('badge', tone === 'gold' ? 'badge-gold' : `b-${tone}`, (noDot || icon) && 'nodot', className)} {...rest}>
      {icon && <Icon name={icon} style={{ fontSize: 12 }} />}
      {children}
    </span>
  );
}

export interface ChipProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'onChange'> {
  selected?: boolean;
  onChange?: (selected: boolean) => void;
}

/** Filtro alternável (`.chip`). */
export function Chip({ selected, onChange, className, children, onClick, ...rest }: ChipProps) {
  return (
    <button
      type="button"
      className={cx('chip', selected && 'on', className)}
      aria-pressed={!!selected}
      onClick={(e) => { onClick?.(e); onChange?.(!selected); }}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ---------------- Progress ---------------- */

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** 0 a 100. */
  value: number;
  tone?: 'blue' | 'accent' | 'success';
  size?: 'md' | 'lg';
  /** Nome acessível, ex.: "Compra do mês". */
  label: string;
}

/** Barra de progresso (`.progress`). */
export function Progress({ value, tone = 'blue', size = 'md', label, className, style, ...rest }: ProgressProps) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v)}
      className={cx('progress', tone === 'accent' && 'acc', tone === 'success' && 'ok', size === 'lg' && 'lg', className)}
      style={{ ...style, '--w': `${v}%` } as CSSProperties}
      {...rest}
    >
      <i />
    </div>
  );
}

/* ---------------- Toast ---------------- */

export type ToastTone = 'success' | 'danger' | 'info' | 'warning';

const TOAST_DOT: Record<ToastTone, { bg: string; icon: IconName }> = {
  success: { bg: 'var(--success-500)', icon: 'check' },
  danger: { bg: 'var(--danger-500)', icon: 'x' },
  info: { bg: 'var(--blue-300)', icon: 'info' },
  warning: { bg: 'var(--warning-500)', icon: 'alert' },
};

export interface ToastProps {
  tone?: ToastTone;
  children: ReactNode;
  /** Ação opcional, ex.: "Desfazer". */
  action?: { label: string; onClick: () => void };
  className?: string;
}

/** Aviso rápido (`.toast`). Para exibir em pilha, use `ToastProvider` e `useToast`. */
export function Toast({ tone = 'success', children, action, className }: ToastProps) {
  const d = TOAST_DOT[tone];
  return (
    <div className={cx('toast', className)}>
      <span className="dot" style={{ background: d.bg }}><Icon name={d.icon} /></span>
      {children}
      {action && <button type="button" className="btn btn-ghost btn-sm" onClick={action.onClick}>{action.label}</button>}
    </div>
  );
}

interface ToastItem extends Omit<ToastProps, 'className'> { id: number }
export interface ShowToast extends Omit<ToastProps, 'className'> {
  /** Milissegundos até sumir. Padrão 4000; 0 = fica até a ação. */
  duration?: number;
}

const ToastCtx = createContext<((t: ShowToast) => void) | null>(null);

/** Pilha de toasts no canto inferior direito. Envolva a aplicação uma vez. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const remove = useCallback((id: number) => setItems((l) => l.filter((t) => t.id !== id)), []);
  const show = useCallback((t: ShowToast) => {
    const id = ++seq.current;
    const { duration = 4000, action, ...rest } = t;
    setItems((l) => [...l, {
      ...rest, id,
      action: action && { label: action.label, onClick: () => { action.onClick(); remove(id); } },
    }]);
    if (duration > 0) setTimeout(() => remove(id), duration);
  }, [remove]);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {createPortal(
        <div className="mk-toasts" role="status" aria-live="polite">
          {items.map(({ id, ...t }) => <Toast key={id} {...t} />)}
        </div>,
        document.body,
      )}
    </ToastCtx.Provider>
  );
}

/** Retorna `toast({ children, tone, action, duration })`. Exige `ToastProvider`. */
export function useToast() {
  const show = useContext(ToastCtx);
  if (!show) throw new Error('useToast precisa de <ToastProvider>.');
  return useMemo(() => show, [show]);
}

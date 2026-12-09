import {
  cloneElement, isValidElement, useEffect, useId, useRef, useState,
  type CSSProperties, type ReactElement, type ReactNode, type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../cx';
import { Icon, type IconName } from './Icon';

/* ---------------- Modal ---------------- */

export type ModalTone = 'danger' | 'warning' | 'success' | 'info';
const ILL: Record<ModalTone, { bg: string; fg: string; icon: IconName }> = {
  danger: { bg: 'var(--danger-100)', fg: 'var(--danger-800)', icon: 'alert' },
  warning: { bg: 'var(--warning-100)', fg: 'var(--warning-800)', icon: 'alert' },
  success: { bg: 'var(--success-100)', fg: 'var(--success-800)', icon: 'checkc' },
  info: { bg: 'var(--info-100)', fg: 'var(--info-800)', icon: 'info' },
};

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  /** Ilustração no topo (ícone em quadrado colorido). */
  tone?: ModalTone;
  icon?: IconName;
  /** Botões do rodapé, alinhados à direita. */
  actions?: ReactNode;
  children?: ReactNode;
  /** Fecha ao clicar fora. Padrão true. */
  closeOnBackdrop?: boolean;
  style?: CSSProperties;
}

const FOCUSABLE = 'button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Comportamento comum de sobreposição: trava o scroll da página, foca o primeiro
 * controle, prende o Tab dentro de `box`, fecha com Esc e devolve o foco a quem abriu.
 * Usado por `Modal` e pelo painel lateral da grade de dados.
 */
export function useDialogFocus(open: boolean, box: RefObject<HTMLElement>, onClose: () => void) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const first = box.current?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? box.current)?.focus();

    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current(); return; }
      if (e.key !== 'Tab' || !box.current) return;
      const els = Array.from(box.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (els.length === 0) { e.preventDefault(); return; }
      const a = els[0], z = els[els.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [open, box]);
}

/**
 * Diálogo modal (`.modal-bg` + `.modal`). Renderiza em portal, trava o scroll,
 * prende o foco dentro, fecha com Esc e devolve o foco a quem abriu.
 * No celular vira folha inferior.
 */
export function Modal({
  open, onClose, title, description, tone, icon, actions, children, closeOnBackdrop = true, style,
}: ModalProps) {
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  useDialogFocus(open, box, onClose);

  if (!open) return null;
  const ill = tone ? ILL[tone] : undefined;
  return createPortal(
    <div
      className="modal-bg mk-overlay"
      onMouseDown={(e) => { if (closeOnBackdrop && e.target === e.currentTarget) onClose(); }}
    >
      <div
        ref={box}
        className="modal"
        role={tone === 'danger' || tone === 'warning' ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-labelledby={`${id}-t`}
        aria-describedby={description ? `${id}-d` : undefined}
        tabIndex={-1}
        style={style}
      >
        {ill && (
          <div className="ill" style={{ background: ill.bg, color: ill.fg }}><Icon name={icon ?? ill.icon} /></div>
        )}
        <b className="t-h2" id={`${id}-t`}>{title}</b>
        {description && <p className="t-small mk-modal-desc" id={`${id}-d`}>{description}</p>}
        {children}
        {actions && <div className="mk-modal-actions">{actions}</div>}
      </div>
    </div>,
    document.body,
  );
}

/* ---------------- Tooltip ---------------- */

export interface TooltipProps {
  /** Texto curto, uma linha. */
  content: string;
  /** Um único elemento focável (botão, link). Recebe `aria-describedby`. */
  children: ReactElement;
  className?: string;
}

/** Dica no hover e no foco (`.tip`). Esc esconde. */
export function Tooltip({ content, children, className }: TooltipProps) {
  const id = useId();
  const [hidden, setHidden] = useState(false);
  const child = isValidElement<Record<string, unknown>>(children)
    ? cloneElement(children, { 'aria-describedby': id })
    : children;
  return (
    <span
      className={cx('tip', className)}
      onKeyDown={(e) => { if (e.key === 'Escape') setHidden(true); }}
      onMouseLeave={() => setHidden(false)}
      onBlur={() => setHidden(false)}
    >
      <span role="tooltip" id={id} style={hidden ? { opacity: 0, visibility: 'hidden' } : undefined}>{content}</span>
      {child}
    </span>
  );
}

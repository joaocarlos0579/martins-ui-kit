import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../../cx';
import { Icon, type IconName } from '../Icon';
import { useDialogFocus } from '../Overlay';

/* ---------------- Popover ancorado ---------------- */

export interface PopoverProps {
  anchor: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Alinha pela borda esquerda (`start`) ou direita (`end`) do gatilho. */
  align?: 'start' | 'end';
  role?: string;
  label?: string;
  className?: string;
  /** Foca o primeiro controle ao abrir. Padrão true. */
  autoFocus?: boolean;
}

/**
 * Camada flutuante presa a um gatilho (posição fixa, escapa da rolagem da grade).
 * Fecha com Esc (devolvendo o foco ao gatilho) e com clique fora.
 */
export function Popover({ anchor, open, onClose, children, align = 'start', role, label, className, autoFocus = true }: PopoverProps) {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useLayoutEffect(() => {
    if (!open || !anchor) return;
    function place() {
      const a = anchor!.getBoundingClientRect();
      const el = box.current;
      const w = el?.offsetWidth ?? 240, h = el?.offsetHeight ?? 200;
      let left = align === 'end' ? a.right - w : a.left;
      left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
      let top = a.bottom + 6;
      if (top + h > window.innerHeight - 8 && a.top - h - 6 > 8) top = a.top - h - 6;
      setPos({ top, left });
    }
    place();
    const ro = new ResizeObserver(place);
    if (box.current) ro.observe(box.current);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => { ro.disconnect(); window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true); };
  }, [open, anchor, align]);

  useEffect(() => {
    if (!open) return;
    let timer = 0;
    if (autoFocus) {
      // O painel já foi posicionado no layout effect; tenta de novo se ainda não existir.
      let tries = 0;
      const focusFirst = () => {
        const el = box.current;
        if (!el) { if (++tries < 10) timer = window.setTimeout(focusFirst, 16); return; }
        if (el.contains(document.activeElement)) return;
        const first = el.querySelector<HTMLElement>('button:not([disabled]),input,select,[tabindex="0"]');
        (first ?? el).focus({ preventScroll: true });
      };
      timer = window.setTimeout(focusFirst, 0);
    }
    function onDown(e: MouseEvent) {
      const t = e.target as Node;
      if (box.current?.contains(t) || anchor?.contains(t)) return;
      closeRef.current();
    }
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current(); anchor?.focus(); }
    }
    document.addEventListener('mousedown', onDown);
    // Na janela, em captura: o Esc fecha o popover antes de chegar a um Modal por baixo dele.
    window.addEventListener('keydown', onKey, true);
    return () => { clearTimeout(timer); document.removeEventListener('mousedown', onDown); window.removeEventListener('keydown', onKey, true); };
  }, [open, anchor, autoFocus]);

  if (!open || !anchor) return null;
  return createPortal(
    <div
      ref={box}
      className={cx('dg-pop', className)}
      role={role}
      aria-label={label}
      tabIndex={-1}
      style={{ '--pop-top': `${pos?.top ?? -9999}px`, '--pop-left': `${pos?.left ?? -9999}px` } as CSSProperties}
    >
      {children}
    </div>,
    document.body,
  );
}

/* ---------------- Menu ---------------- */

export interface MenuItem {
  key: string;
  label: string;
  icon?: IconName;
  destructive?: boolean;
  disabled?: boolean;
  dividerBefore?: boolean;
}

export interface MenuProps extends Omit<PopoverProps, 'children' | 'role'> {
  items: MenuItem[];
  onSelect: (key: string) => void;
}

/** Menu de ações em popover: setas, Home/End, Enter. */
export function Menu({ items, onSelect, onClose, ...rest }: MenuProps) {
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const btns = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not([disabled])'));
    const i = btns.indexOf(document.activeElement as HTMLButtonElement);
    let n: number | undefined;
    if (e.key === 'ArrowDown') n = (i + 1) % btns.length;
    else if (e.key === 'ArrowUp') n = (i - 1 + btns.length) % btns.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = btns.length - 1;
    if (n === undefined) return;
    e.preventDefault();
    btns[n]?.focus();
  }
  return (
    <Popover {...rest} onClose={onClose} role="menu" className="dg-menu">
      <div onKeyDown={onKey}>
        {items.map((it) => (
          <div key={it.key}>
            {it.dividerBefore && <hr className="dg-menu__divider" />}
            <button
              type="button"
              role="menuitem"
              className={cx('dg-menu__item', it.destructive && 'is-danger')}
              disabled={it.disabled}
              onClick={() => { onClose(); onSelect(it.key); }}
            >
              {it.icon && <Icon name={it.icon} />}{it.label}
            </button>
          </div>
        ))}
      </div>
    </Popover>
  );
}

/* ---------------- Painel lateral ---------------- */

export interface SidePanelProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** Largura do painel. Padrão 440px. */
  width?: number;
}

/** Painel que desliza da direita (detalhe do registro, configuração de colunas). No celular ocupa a tela. */
export function SidePanel({ open, onClose, title, children, footer, width = 440 }: SidePanelProps) {
  const box = useRef<HTMLDivElement>(null);
  useDialogFocus(open, box, onClose);
  if (!open) return null;
  return createPortal(
    <div className="dg-panel-bg" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} className="dg-panel" role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined} tabIndex={-1} style={{ '--panel-w': typeof width === 'number' ? `${width}px` : width } as CSSProperties}>
        <header className="dg-panel__hd">
          <b className="t-h3">{title}</b>
          <button type="button" className="btn btn-ghost btn-sm btn-icon" aria-label="Fechar" title="Fechar" onClick={onClose}>
            <Icon name="x" />
          </button>
        </header>
        <div className="dg-panel__body">{children}</div>
        {footer && <footer className="dg-panel__ft">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

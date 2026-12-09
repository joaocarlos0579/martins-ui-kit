import { useId, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../cx';
import { Button, type ButtonSize, type ButtonVariant } from './Button';
import { Menu, type MenuItem } from './DataGrid/Popover';
import { Icon, type IconName } from './Icon';
import { useDialogFocus } from './Overlay';

/* ---------------- Drawer ---------------- */

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** Lado de onde o painel entra. Padrão `right`. */
  side?: 'left' | 'right' | 'bottom';
  /** Largura (esquerda/direita) ou altura (baixo). Padrão 420px / 50vh. */
  size?: number | string;
  /** Fecha ao clicar fora. Padrão true. */
  closeOnBackdrop?: boolean;
}

/**
 * Gaveta: painel que entra pela esquerda, direita ou de baixo, sobre a página.
 * Prende o foco, fecha com Esc e devolve o foco. No celular, esquerda e direita ocupam a largura toda.
 */
export function Drawer({ open, onClose, title, children, footer, side = 'right', size, closeOnBackdrop = true }: DrawerProps) {
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  useDialogFocus(open, box, onClose);
  if (!open) return null;
  return createPortal(
    <div className={`mk-drawer-bg is-${side}`} onMouseDown={(e) => { if (closeOnBackdrop && e.target === e.currentTarget) onClose(); }}>
      <div
        ref={box}
        className={`mk-drawer is-${side}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-t`}
        tabIndex={-1}
        style={size !== undefined ? { '--drawer-size': typeof size === 'number' ? `${size}px` : size } as CSSProperties : undefined}
      >
        <header className="mk-drawer-hd">
          <b className="t-h3" id={`${id}-t`}>{title}</b>
          <button type="button" className="btn btn-ghost btn-sm btn-icon" aria-label="Fechar" title="Fechar" onClick={onClose}><Icon name="x" /></button>
        </header>
        <div className="mk-drawer-body">{children}</div>
        {footer && <footer className="mk-drawer-ft">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

/* ---------------- Dropdown ---------------- */

export interface DropdownProps {
  /** Texto do botão. Sem ele, o botão mostra só o ícone (exige `aria-label`). */
  label?: ReactNode;
  'aria-label'?: string;
  items: MenuItem[];
  onSelect: (key: string) => void;
  icon?: IconName;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Alinha o menu pela esquerda (`start`) ou direita (`end`) do botão. */
  align?: 'start' | 'end';
  disabled?: boolean;
  className?: string;
}

/** Botão que abre um menu de ações (setas, Home/End, Enter, Esc). Itens podem ter ícone, divisória e ser destrutivos. */
export function Dropdown({ label, items, onSelect, icon, variant = 'secondary', size = 'md', align = 'start', disabled, className, ...rest }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button
        ref={btn}
        variant={variant}
        size={size}
        icon={icon ?? (label ? undefined : 'more')}
        iconRight={label ? (open ? 'chevu' : 'chevd') : undefined}
        iconOnly={!label}
        aria-label={rest['aria-label']}
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={disabled}
        className={cx(className)}
        onClick={() => setOpen((o) => !o)}
      >
        {label}
      </Button>
      <Menu anchor={btn.current} open={open} onClose={() => setOpen(false)} align={align} items={items} onSelect={onSelect} />
    </>
  );
}

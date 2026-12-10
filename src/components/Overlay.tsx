import {
  cloneElement, createContext, isValidElement, useCallback, useContext, useEffect, useId, useRef, useState,
  type CSSProperties, type ReactElement, type ReactNode, type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../cx';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

/* ---------------- Modal ---------------- */

export type ModalTone = 'danger' | 'warning' | 'success' | 'info';
const ILL_ICON: Record<ModalTone, IconName> = { danger: 'alert', warning: 'alert', success: 'checkc', info: 'info' };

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
  /** Classe extra no `.modal`, para variações (ex.: largura maior). */
  className?: string;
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
  open, onClose, title, description, tone, icon, actions, children, closeOnBackdrop = true, className, style,
}: ModalProps) {
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  useDialogFocus(open, box, onClose);

  if (!open) return null;
  return createPortal(
    <div
      className="modal-bg mk-overlay"
      onMouseDown={(e) => { if (closeOnBackdrop && e.target === e.currentTarget) onClose(); }}
    >
      <div
        ref={box}
        className={cx('modal', className)}
        role={tone === 'danger' || tone === 'warning' ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-labelledby={`${id}-t`}
        aria-describedby={description ? `${id}-d` : undefined}
        tabIndex={-1}
        style={style}
      >
        {tone && (
          <div className={`ill ill-${tone}`}><Icon name={icon ?? ILL_ICON[tone]} /></div>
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
      <span role="tooltip" id={id} className={hidden ? 'is-hidden' : undefined}>{content}</span>
      {child}
    </span>
  );
}

/* ---------------- Confirmação ---------------- */

export interface ConfirmOptions {
  title: ReactNode;
  description?: ReactNode;
  /** `danger` deixa o botão de confirmar vermelho. */
  tone?: ModalTone;
  icon?: IconName;
  /** Padrão "Confirmar". */
  confirmLabel?: ReactNode;
  /** Padrão "Cancelar". */
  cancelLabel?: ReactNode;
}

type Confirm = (opts: ConfirmOptions) => Promise<boolean>;
const ConfirmCtx = createContext<Confirm | null>(null);

/** Habilita `useConfirm` nos componentes de dentro. Envolva a aplicação uma vez. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<(ConfirmOptions & { resolve: (ok: boolean) => void }) | null>(null);
  const pending = useRef<typeof current>(null);
  const confirm = useCallback<Confirm>((opts) => new Promise<boolean>((resolve) => {
    pending.current?.resolve(false); // um pedido novo cancela o anterior
    pending.current = { ...opts, resolve };
    setCurrent(pending.current);
  }), []);
  // Se o provider sair da tela com uma pergunta aberta, quem esperava recebe `false`.
  useEffect(() => () => pending.current?.resolve(false), []);
  function answer(ok: boolean) {
    pending.current?.resolve(ok);
    pending.current = null;
    setCurrent(null);
  }
  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      <Modal
        open={current !== null}
        onClose={() => answer(false)}
        title={current?.title}
        description={current?.description}
        tone={current?.tone}
        icon={current?.icon}
        className="mk-confirm"
        actions={(
          <>
            <Button variant="secondary" onClick={() => answer(false)}>{current?.cancelLabel ?? 'Cancelar'}</Button>
            <Button variant={current?.tone === 'danger' ? 'danger' : 'primary'} onClick={() => answer(true)}>{current?.confirmLabel ?? 'Confirmar'}</Button>
          </>
        )}
      />
    </ConfirmCtx.Provider>
  );
}

/**
 * Retorna `confirm(opções)`, que abre um diálogo e resolve `true` (confirmou) ou `false`
 * (cancelou, Esc ou clique fora). O foco começa em Cancelar. Exige `ConfirmProvider`.
 *
 *     if (await confirm({ title: 'Excluir o pedido?', tone: 'danger', confirmLabel: 'Excluir' })) excluir();
 */
export function useConfirm() {
  const confirm = useContext(ConfirmCtx);
  if (!confirm) throw new Error('useConfirm precisa de <ConfirmProvider>.');
  return confirm;
}

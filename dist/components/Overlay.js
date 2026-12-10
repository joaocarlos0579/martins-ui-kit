import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { cloneElement, createContext, isValidElement, useCallback, useContext, useEffect, useId, useRef, useState, } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../cx';
import { Button } from './Button';
import { Icon } from './Icon';
const ILL_ICON = { danger: 'alert', warning: 'alert', success: 'checkc', info: 'info' };
const FOCUSABLE = 'button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
/**
 * Comportamento comum de sobreposição: trava o scroll da página, foca o primeiro
 * controle, prende o Tab dentro de `box`, fecha com Esc e devolve o foco a quem abriu.
 * Usado por `Modal` e pelo painel lateral da grade de dados.
 */
export function useDialogFocus(open, box, onClose) {
    const closeRef = useRef(onClose);
    closeRef.current = onClose;
    useEffect(() => {
        if (!open)
            return;
        const prev = document.activeElement;
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const first = box.current?.querySelector(FOCUSABLE);
        (first ?? box.current)?.focus();
        function onKey(e) {
            if (e.key === 'Escape') {
                e.stopPropagation();
                closeRef.current();
                return;
            }
            if (e.key !== 'Tab' || !box.current)
                return;
            const els = Array.from(box.current.querySelectorAll(FOCUSABLE)).filter((el) => el.offsetParent !== null);
            if (els.length === 0) {
                e.preventDefault();
                return;
            }
            const a = els[0], z = els[els.length - 1];
            if (e.shiftKey && document.activeElement === a) {
                e.preventDefault();
                z.focus();
            }
            else if (!e.shiftKey && document.activeElement === z) {
                e.preventDefault();
                a.focus();
            }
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
export function Modal({ open, onClose, title, description, tone, icon, actions, children, closeOnBackdrop = true, className, style, }) {
    const box = useRef(null);
    const id = useId();
    useDialogFocus(open, box, onClose);
    if (!open)
        return null;
    return createPortal(_jsx("div", { className: "modal-bg mk-overlay", onMouseDown: (e) => { if (closeOnBackdrop && e.target === e.currentTarget)
            onClose(); }, children: _jsxs("div", { ref: box, className: cx('modal', className), role: tone === 'danger' || tone === 'warning' ? 'alertdialog' : 'dialog', "aria-modal": "true", "aria-labelledby": `${id}-t`, "aria-describedby": description ? `${id}-d` : undefined, tabIndex: -1, style: style, children: [tone && (_jsx("div", { className: `ill ill-${tone}`, children: _jsx(Icon, { name: icon ?? ILL_ICON[tone] }) })), _jsx("b", { className: "t-h2", id: `${id}-t`, children: title }), description && _jsx("p", { className: "t-small mk-modal-desc", id: `${id}-d`, children: description }), children, actions && _jsx("div", { className: "mk-modal-actions", children: actions })] }) }), document.body);
}
/** Dica no hover e no foco (`.tip`). Esc esconde. */
export function Tooltip({ content, children, className }) {
    const id = useId();
    const [hidden, setHidden] = useState(false);
    const child = isValidElement(children)
        ? cloneElement(children, { 'aria-describedby': id })
        : children;
    return (_jsxs("span", { className: cx('tip', className), onKeyDown: (e) => { if (e.key === 'Escape')
            setHidden(true); }, onMouseLeave: () => setHidden(false), onBlur: () => setHidden(false), children: [_jsx("span", { role: "tooltip", id: id, className: hidden ? 'is-hidden' : undefined, children: content }), child] }));
}
const ConfirmCtx = createContext(null);
/** Habilita `useConfirm` nos componentes de dentro. Envolva a aplicação uma vez. */
export function ConfirmProvider({ children }) {
    const [current, setCurrent] = useState(null);
    const pending = useRef(null);
    const confirm = useCallback((opts) => new Promise((resolve) => {
        pending.current?.resolve(false); // um pedido novo cancela o anterior
        pending.current = { ...opts, resolve };
        setCurrent(pending.current);
    }), []);
    // Se o provider sair da tela com uma pergunta aberta, quem esperava recebe `false`.
    useEffect(() => () => pending.current?.resolve(false), []);
    function answer(ok) {
        pending.current?.resolve(ok);
        pending.current = null;
        setCurrent(null);
    }
    return (_jsxs(ConfirmCtx.Provider, { value: confirm, children: [children, _jsx(Modal, { open: current !== null, onClose: () => answer(false), title: current?.title, description: current?.description, tone: current?.tone, icon: current?.icon, className: "mk-confirm", actions: (_jsxs(_Fragment, { children: [_jsx(Button, { variant: "secondary", onClick: () => answer(false), children: current?.cancelLabel ?? 'Cancelar' }), _jsx(Button, { variant: current?.tone === 'danger' ? 'danger' : 'primary', onClick: () => answer(true), children: current?.confirmLabel ?? 'Confirmar' })] })) })] }));
}
/**
 * Retorna `confirm(opções)`, que abre um diálogo e resolve `true` (confirmou) ou `false`
 * (cancelou, Esc ou clique fora). O foco começa em Cancelar. Exige `ConfirmProvider`.
 *
 *     if (await confirm({ title: 'Excluir o pedido?', tone: 'danger', confirmLabel: 'Excluir' })) excluir();
 */
export function useConfirm() {
    const confirm = useContext(ConfirmCtx);
    if (!confirm)
        throw new Error('useConfirm precisa de <ConfirmProvider>.');
    return confirm;
}

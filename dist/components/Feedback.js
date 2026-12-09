import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useMemo, useRef, useState, } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../cx';
import { Icon } from './Icon';
const ALERT_ICON = { success: 'checkc', info: 'info', warning: 'alert', danger: 'xc' };
/** Alerta (`.alert .a-{tone}`). Erro e aviso usam `role="alert"`; os demais, `role="status"`. */
export function Alert({ tone = 'info', title, icon, onClose, className, children, ...rest }) {
    return (_jsxs("div", { role: tone === 'danger' || tone === 'warning' ? 'alert' : 'status', className: cx('alert', `a-${tone}`, className), ...rest, children: [_jsx(Icon, { name: icon ?? ALERT_ICON[tone] }), _jsxs("div", { children: [title && _jsx("b", { children: title }), children] }), onClose && (_jsx("button", { type: "button", className: "x", "aria-label": "Fechar", onClick: onClose, children: _jsx(Icon, { name: "x" }) }))] }));
}
/** Selo de status (`.badge .b-{tone}`). A cor nunca comunica sozinha: sempre com texto. */
export function Badge({ tone = 'neutral', noDot, icon, className, children, ...rest }) {
    return (_jsxs("span", { className: cx('badge', tone === 'gold' ? 'badge-gold' : `b-${tone}`, (noDot || icon) && 'nodot', className), ...rest, children: [icon && _jsx(Icon, { name: icon }), children] }));
}
/** Filtro alternável (`.chip`). */
export function Chip({ selected, onChange, className, children, onClick, ...rest }) {
    return (_jsx("button", { type: "button", className: cx('chip', selected && 'on', className), "aria-pressed": !!selected, onClick: (e) => { onClick?.(e); onChange?.(!selected); }, ...rest, children: children }));
}
/** Barra de progresso (`.progress`). */
export function Progress({ value, tone = 'blue', size = 'md', label, className, style, ...rest }) {
    const v = Math.max(0, Math.min(100, value));
    return (_jsx("div", { role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(v), className: cx('progress', tone === 'accent' && 'acc', tone === 'success' && 'ok', size === 'lg' && 'lg', className), style: { ...style, '--w': `${v}%` }, ...rest, children: _jsx("i", {}) }));
}
const TOAST_ICON = { success: 'check', danger: 'x', info: 'info', warning: 'alert' };
/** Aviso rápido (`.toast`). Para exibir em pilha, use `ToastProvider` e `useToast`. */
export function Toast({ tone = 'success', children, action, className }) {
    return (_jsxs("div", { className: cx('toast', `t-${tone}`, className), children: [_jsx("span", { className: "dot", children: _jsx(Icon, { name: TOAST_ICON[tone] }) }), children, action && _jsx("button", { type: "button", className: "btn btn-ghost btn-sm", onClick: action.onClick, children: action.label })] }));
}
const ToastCtx = createContext(null);
/** Pilha de toasts no canto inferior direito. Envolva a aplicação uma vez. */
export function ToastProvider({ children }) {
    const [items, setItems] = useState([]);
    const seq = useRef(0);
    const remove = useCallback((id) => setItems((l) => l.filter((t) => t.id !== id)), []);
    const show = useCallback((t) => {
        const id = ++seq.current;
        const { duration = 4000, action, ...rest } = t;
        setItems((l) => [...l, {
                ...rest, id,
                action: action && { label: action.label, onClick: () => { action.onClick(); remove(id); } },
            }]);
        if (duration > 0)
            setTimeout(() => remove(id), duration);
    }, [remove]);
    return (_jsxs(ToastCtx.Provider, { value: show, children: [children, createPortal(_jsx("div", { className: "mk-toasts", role: "status", "aria-live": "polite", children: items.map(({ id, ...t }) => _jsx(Toast, { ...t }, id)) }), document.body)] }));
}
/** Retorna `toast({ children, tone, action, duration })`. Exige `ToastProvider`. */
export function useToast() {
    const show = useContext(ToastCtx);
    if (!show)
        throw new Error('useToast precisa de <ToastProvider>.');
    return useMemo(() => show, [show]);
}

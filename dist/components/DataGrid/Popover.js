import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../../cx';
import { Icon } from '../Icon';
import { useDialogFocus } from '../Overlay';
/**
 * Camada flutuante presa a um gatilho (posição fixa, escapa da rolagem da grade).
 * Fecha com Esc (devolvendo o foco ao gatilho) e com clique fora.
 */
export function Popover({ anchor, open, onClose, children, align = 'start', role, label, className, autoFocus = true }) {
    const box = useRef(null);
    const [pos, setPos] = useState(null);
    const closeRef = useRef(onClose);
    closeRef.current = onClose;
    useLayoutEffect(() => {
        if (!open || !anchor)
            return;
        function place() {
            const a = anchor.getBoundingClientRect();
            const el = box.current;
            const w = el?.offsetWidth ?? 240, h = el?.offsetHeight ?? 200;
            let left = align === 'end' ? a.right - w : a.left;
            left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
            let top = a.bottom + 6;
            if (top + h > window.innerHeight - 8 && a.top - h - 6 > 8)
                top = a.top - h - 6;
            setPos({ top, left });
        }
        place();
        const ro = new ResizeObserver(place);
        if (box.current)
            ro.observe(box.current);
        window.addEventListener('resize', place);
        window.addEventListener('scroll', place, true);
        return () => { ro.disconnect(); window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true); };
    }, [open, anchor, align]);
    useEffect(() => {
        if (!open)
            return;
        let timer = 0;
        if (autoFocus) {
            // O painel já foi posicionado no layout effect; tenta de novo se ainda não existir.
            let tries = 0;
            const focusFirst = () => {
                const el = box.current;
                if (!el) {
                    if (++tries < 10)
                        timer = window.setTimeout(focusFirst, 16);
                    return;
                }
                if (el.contains(document.activeElement))
                    return;
                const first = el.querySelector('button:not([disabled]),input,select,[tabindex="0"]');
                (first ?? el).focus({ preventScroll: true });
            };
            timer = window.setTimeout(focusFirst, 0);
        }
        function onDown(e) {
            const t = e.target;
            if (box.current?.contains(t) || anchor?.contains(t))
                return;
            closeRef.current();
        }
        function onKey(e) {
            if (e.key === 'Escape') {
                e.stopPropagation();
                closeRef.current();
                anchor?.focus();
            }
        }
        document.addEventListener('mousedown', onDown);
        // Na janela, em captura: o Esc fecha o popover antes de chegar a um Modal por baixo dele.
        window.addEventListener('keydown', onKey, true);
        return () => { clearTimeout(timer); document.removeEventListener('mousedown', onDown); window.removeEventListener('keydown', onKey, true); };
    }, [open, anchor, autoFocus]);
    if (!open || !anchor)
        return null;
    return createPortal(_jsx("div", { ref: box, className: cx('dg-pop', className), role: role, "aria-label": label, tabIndex: -1, style: { '--pop-top': `${pos?.top ?? -9999}px`, '--pop-left': `${pos?.left ?? -9999}px` }, children: children }), document.body);
}
/** Menu de ações em popover: setas, Home/End, Enter. */
export function Menu({ items, onSelect, onClose, ...rest }) {
    function onKey(e) {
        const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])'));
        const i = btns.indexOf(document.activeElement);
        let n;
        if (e.key === 'ArrowDown')
            n = (i + 1) % btns.length;
        else if (e.key === 'ArrowUp')
            n = (i - 1 + btns.length) % btns.length;
        else if (e.key === 'Home')
            n = 0;
        else if (e.key === 'End')
            n = btns.length - 1;
        if (n === undefined)
            return;
        e.preventDefault();
        btns[n]?.focus();
    }
    return (_jsx(Popover, { ...rest, onClose: onClose, role: "menu", className: "dg-menu", children: _jsx("div", { onKeyDown: onKey, children: items.map((it) => (_jsxs("div", { children: [it.dividerBefore && _jsx("hr", { className: "dg-menu__divider" }), _jsxs("button", { type: "button", role: "menuitem", className: cx('dg-menu__item', it.destructive && 'is-danger'), disabled: it.disabled, onClick: () => { onClose(); onSelect(it.key); }, children: [it.icon && _jsx(Icon, { name: it.icon }), it.label] })] }, it.key))) }) }));
}
/** Painel que desliza da direita (detalhe do registro, configuração de colunas). No celular ocupa a tela. */
export function SidePanel({ open, onClose, title, children, footer, width = 440 }) {
    const box = useRef(null);
    useDialogFocus(open, box, onClose);
    if (!open)
        return null;
    return createPortal(_jsx("div", { className: "dg-panel-bg", onMouseDown: (e) => { if (e.target === e.currentTarget)
            onClose(); }, children: _jsxs("div", { ref: box, className: "dg-panel", role: "dialog", "aria-modal": "true", "aria-label": typeof title === 'string' ? title : undefined, tabIndex: -1, style: { '--panel-w': typeof width === 'number' ? `${width}px` : width }, children: [_jsxs("header", { className: "dg-panel__hd", children: [_jsx("b", { className: "t-h3", children: title }), _jsx("button", { type: "button", className: "btn btn-ghost btn-sm btn-icon", "aria-label": "Fechar", title: "Fechar", onClick: onClose, children: _jsx(Icon, { name: "x" }) })] }), _jsx("div", { className: "dg-panel__body", children: children }), footer && _jsx("footer", { className: "dg-panel__ft", children: footer })] }) }), document.body);
}

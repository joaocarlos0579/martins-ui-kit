import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../cx';
import { Button } from './Button';
import { Menu } from './DataGrid/Popover';
import { Icon } from './Icon';
import { useDialogFocus } from './Overlay';
/**
 * Gaveta: painel que entra pela esquerda, direita ou de baixo, sobre a página.
 * Prende o foco, fecha com Esc e devolve o foco. No celular, esquerda e direita ocupam a largura toda.
 */
export function Drawer({ open, onClose, title, children, footer, side = 'right', size, closeOnBackdrop = true }) {
    const box = useRef(null);
    const id = useId();
    useDialogFocus(open, box, onClose);
    if (!open)
        return null;
    return createPortal(_jsx("div", { className: `mk-drawer-bg is-${side}`, onMouseDown: (e) => { if (closeOnBackdrop && e.target === e.currentTarget)
            onClose(); }, children: _jsxs("div", { ref: box, className: `mk-drawer is-${side}`, role: "dialog", "aria-modal": "true", "aria-labelledby": `${id}-t`, tabIndex: -1, style: size !== undefined ? { '--drawer-size': typeof size === 'number' ? `${size}px` : size } : undefined, children: [_jsxs("header", { className: "mk-drawer-hd", children: [_jsx("b", { className: "t-h3", id: `${id}-t`, children: title }), _jsx("button", { type: "button", className: "btn btn-ghost btn-sm btn-icon", "aria-label": "Fechar", title: "Fechar", onClick: onClose, children: _jsx(Icon, { name: "x" }) })] }), _jsx("div", { className: "mk-drawer-body", children: children }), footer && _jsx("footer", { className: "mk-drawer-ft", children: footer })] }) }), document.body);
}
/** Botão que abre um menu de ações (setas, Home/End, Enter, Esc). Itens podem ter ícone, divisória e ser destrutivos. */
export function Dropdown({ label, items, onSelect, icon, variant = 'secondary', size = 'md', align = 'start', disabled, className, ...rest }) {
    const [open, setOpen] = useState(false);
    const btn = useRef(null);
    return (_jsxs(_Fragment, { children: [_jsx(Button, { ref: btn, variant: variant, size: size, icon: icon ?? (label ? undefined : 'more'), iconRight: label ? (open ? 'chevu' : 'chevd') : undefined, iconOnly: !label, "aria-label": rest['aria-label'], "aria-haspopup": "menu", "aria-expanded": open, disabled: disabled, className: cx(className), onClick: () => setOpen((o) => !o), children: label }), _jsx(Menu, { anchor: btn.current, open: open, onClose: () => setOpen(false), align: align, items: items, onSelect: onSelect })] }));
}

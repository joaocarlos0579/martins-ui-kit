import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Fragment, useRef } from 'react';
import { cx } from '../cx';
import { Icon } from './Icon';
/** Abas com marcador laranja (`.tabs`). Setas esquerda/direita, Home e End trocam de aba. */
export function Tabs({ value, onChange, items, label, idPrefix = 'tab', className }) {
    const refs = useRef([]);
    const enabled = items.map((it, i) => (it.disabled ? -1 : i)).filter((i) => i >= 0);
    function onKey(e, i) {
        const pos = enabled.indexOf(i);
        let next;
        if (e.key === 'ArrowRight')
            next = enabled[(pos + 1) % enabled.length];
        else if (e.key === 'ArrowLeft')
            next = enabled[(pos - 1 + enabled.length) % enabled.length];
        else if (e.key === 'Home')
            next = enabled[0];
        else if (e.key === 'End')
            next = enabled[enabled.length - 1];
        if (next === undefined)
            return;
        e.preventDefault();
        refs.current[next]?.focus();
        onChange(items[next].value);
    }
    return (_jsx("div", { className: cx('tabs', className), role: "tablist", "aria-label": label, children: items.map((it, i) => {
            const on = it.value === value;
            return (_jsx("button", { ref: (el) => { refs.current[i] = el; }, type: "button", role: "tab", id: `${idPrefix}-${it.value}`, "aria-selected": on, "aria-controls": `${idPrefix}-panel-${it.value}`, tabIndex: on ? 0 : -1, disabled: it.disabled, onClick: () => onChange(it.value), onKeyDown: (e) => onKey(e, i), children: it.label }, it.value));
        }) }));
}
/** Trilha de navegação (`.crumbs`). O último item é a página atual. */
export function Breadcrumbs({ items, className }) {
    return (_jsx("nav", { className: cx('crumbs', className), "aria-label": "Trilha de navega\u00E7\u00E3o", children: _jsx("ol", { children: items.map((it, i) => {
                const last = i === items.length - 1;
                return (_jsxs("li", { children: [last ? (_jsx("b", { "aria-current": "page", children: it.label })) : it.href || it.onClick ? (_jsx("a", { href: it.href ?? '#', onClick: it.onClick && ((e) => { e.preventDefault(); it.onClick(); }), children: it.label })) : (_jsx("span", { children: it.label })), !last && _jsx(Icon, { name: "chevr" })] }, i));
            }) }) }));
}
/* ---------------- Pagination ---------------- */
/** Páginas visíveis com reticências: 1 … 4 5 6 … 12. */
export function pageRange(page, total, siblings = 1) {
    const first = Math.max(2, page - siblings);
    const last = Math.min(total - 1, page + siblings);
    const out = [1];
    if (first > 2)
        out.push('gap');
    for (let p = first; p <= last; p++)
        out.push(p);
    if (last < total - 1)
        out.push('gap');
    if (total > 1)
        out.push(total);
    return out;
}
/** Paginação (`.pager`). */
export function Pagination({ page, total, onChange, siblings = 1, className }) {
    return (_jsxs("nav", { className: cx('pager', className), "aria-label": "Pagina\u00E7\u00E3o", children: [_jsx("button", { type: "button", "aria-label": "P\u00E1gina anterior", disabled: page <= 1, onClick: () => onChange(page - 1), children: _jsx(Icon, { name: "chevl" }) }), pageRange(page, total, siblings).map((p, i) => (_jsx(Fragment, { children: p === 'gap' ? (_jsx("span", { className: "mk-gap", "aria-hidden": true, children: "\u2026" })) : (_jsx("button", { type: "button", "aria-label": `Página ${p}`, "aria-current": p === page ? 'page' : undefined, onClick: () => onChange(p), children: p })) }, p === 'gap' ? `g${i}` : p))), _jsx("button", { type: "button", "aria-label": "Pr\u00F3xima p\u00E1gina", disabled: page >= total, onClick: () => onChange(page + 1), children: _jsx(Icon, { name: "chevr" }) })] }));
}

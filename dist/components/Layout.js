import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId } from 'react';
import { cx } from '../cx';
import { Icon } from './Icon';
import { useControlled } from './controlled';
/** Grupo de campos (`<fieldset>` + `<legend>`). `disabled` desabilita todos os campos de dentro. */
export function Fieldset({ legend, description, className, children, ...rest }) {
    return (_jsxs("fieldset", { className: cx('mk-fieldset', className), ...rest, children: [_jsx("legend", { children: legend }), description && _jsx("p", { className: "t-small mk-fieldset-desc", children: description }), _jsx("div", { className: "mk-fieldset-body", children: children })] }));
}
/** Sanfona: cabeçalhos que abrem e fecham o conteúdo. Setas, Home e End andam entre os cabeçalhos. */
export function Accordion({ items, multiple, value, defaultValue = [], onChange, className }) {
    const id = useId();
    const [open, setOpen] = useControlled(value, defaultValue, onChange);
    function toggle(k) {
        const isOpen = open.includes(k);
        setOpen(isOpen ? open.filter((x) => x !== k) : multiple ? [...open, k] : [k]);
    }
    function onKey(e) {
        const btns = Array.from(e.currentTarget.querySelectorAll('.mk-acc-hd:not(:disabled)'));
        const i = btns.indexOf(document.activeElement);
        if (i < 0)
            return;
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
        btns[n].focus();
    }
    return (_jsx("div", { className: cx('mk-acc', className), onKeyDown: onKey, children: items.map((it) => {
            const on = open.includes(it.key);
            return (_jsxs("div", { className: cx('mk-acc-item', on && 'is-open'), children: [_jsx("h3", { className: "mk-acc-h", children: _jsxs("button", { type: "button", className: "mk-acc-hd", id: `${id}-${it.key}-h`, "aria-expanded": on, "aria-controls": `${id}-${it.key}-p`, disabled: it.disabled, onClick: () => toggle(it.key), children: [it.icon && _jsx(Icon, { name: it.icon }), _jsx("span", { children: it.title }), _jsx(Icon, { name: "chevd", className: "mk-acc-chev" })] }) }), _jsx("div", { id: `${id}-${it.key}-p`, role: "region", "aria-labelledby": `${id}-${it.key}-h`, className: "mk-acc-panel", hidden: !on, children: it.content })] }, it.key));
        }) }));
}
/** Linha divisória (`<hr>`), com texto opcional no meio ou na vertical. */
export function Divider({ label, vertical, className, ...rest }) {
    if (vertical)
        return _jsx("div", { role: "separator", "aria-orientation": "vertical", className: cx('mk-divider-v', className), ...rest });
    if (!label)
        return _jsx("hr", { className: cx('mk-divider', className) });
    return _jsx("div", { role: "separator", className: cx('mk-divider-l', className), ...rest, children: _jsx("span", { children: label }) });
}
/** Tecla de atalho (`<kbd>`). Para combinações, passe `keys`: `['Ctrl', 'K']`. */
export function Kbd({ children, keys }) {
    if (keys)
        return _jsx("span", { className: "mk-kbds", children: keys.map((k, i) => _jsxs("span", { children: [i > 0 && _jsx("span", { "aria-hidden": true, children: "+" }), _jsx("kbd", { className: "mk-kbd", children: k })] }, k)) });
    return _jsx("kbd", { className: "mk-kbd", children: children });
}
/** Item de `List`. */
export function ListItem({ title, description, icon, leading, trailing, onClick, selected, disabled, className, ...rest }) {
    const body = (_jsxs(_Fragment, { children: [leading ?? (icon && _jsx("span", { className: "mk-list-ico", children: _jsx(Icon, { name: icon }) })), _jsxs("span", { className: "mk-list-txt", children: [_jsx("b", { children: title }), description && _jsx("span", { className: "t-small", children: description })] }), trailing && _jsx("span", { className: "mk-list-end", children: trailing })] }));
    return (_jsx("li", { className: cx('mk-list-item', selected && 'is-sel', className), ...rest, children: onClick
            ? _jsx("button", { type: "button", className: "mk-list-row", "aria-current": selected || undefined, disabled: disabled, onClick: onClick, children: body })
            : _jsx("div", { className: "mk-list-row", children: body }) }));
}
/** Lista de itens com ícone, título, descrição e conteúdo à direita (`<ul>`). */
export function List({ bordered, divided = true, className, children, ...rest }) {
    return _jsx("ul", { className: cx('mk-list', bordered && 'is-bordered', divided && 'is-divided', className), ...rest, children: children });
}
/** Estado vazio: ícone, título, explicação e o próximo passo. */
export function EmptyState({ icon = 'inbox', title, description, actions, className, compact }) {
    return (_jsxs("div", { className: cx('mk-empty', compact && 'is-compact', className), children: [_jsx("span", { className: "mk-empty-ico", children: _jsx(Icon, { name: icon }) }), _jsx("b", { className: "t-h3", children: title }), description && _jsx("p", { className: "t-small", children: description }), actions && _jsx("div", { className: "mk-empty-actions", children: actions })] }));
}
/** Linha do tempo vertical (histórico, rastreio, auditoria), do mais antigo ao mais recente ou ao contrário. */
export function Timeline({ items, className }) {
    return (_jsx("ol", { className: cx('mk-tl', className), children: items.map((it) => (_jsxs("li", { className: `mk-tl-item tone-${it.tone ?? 'info'}`, children: [_jsx("span", { className: "mk-tl-dot", children: it.icon ? _jsx(Icon, { name: it.icon }) : _jsx("i", {}) }), _jsxs("div", { className: "mk-tl-body", children: [_jsxs("div", { className: "mk-tl-hd", children: [_jsx("b", { children: it.title }), it.time && _jsx("span", { className: "t-small", children: it.time })] }), it.description && _jsx("div", { className: "t-small", children: it.description })] })] }, it.key))) }));
}
/** Etapas de um processo (assistente, checkout, cadastro em partes). */
export function Stepper({ steps, current, orientation = 'horizontal', onStepClick, className }) {
    return (_jsx("ol", { className: cx('mk-steps', orientation === 'vertical' && 'is-vertical', className), children: steps.map((s, i) => {
            const state = s.error ? 'error' : i < current ? 'done' : i === current ? 'current' : 'todo';
            const clickable = onStepClick && i < current;
            const marker = state === 'done' ? _jsx(Icon, { name: "check" }) : state === 'error' ? _jsx(Icon, { name: "x" }) : i + 1;
            const inner = (_jsxs(_Fragment, { children: [_jsx("span", { className: "mk-step-n", children: marker }), _jsxs("span", { className: "mk-step-txt", children: [_jsx("b", { children: s.label }), (s.description || s.optional) && _jsx("span", { className: "t-small", children: s.description ?? 'Opcional' })] })] }));
            return (_jsxs("li", { className: `mk-step is-${state}`, "aria-current": state === 'current' ? 'step' : undefined, children: [clickable
                        ? _jsx("button", { type: "button", className: "mk-step-in", onClick: () => onStepClick(i), children: inner })
                        : _jsx("div", { className: "mk-step-in", children: inner }), _jsx("span", { className: "mk-sr", children: state === 'done' ? 'concluída' : state === 'error' ? 'com erro' : state === 'current' ? 'atual' : 'pendente' })] }, s.key));
        }) }));
}

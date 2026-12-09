import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from 'react';
import { cx } from '../cx';
import { Icon } from './Icon';
import { useControlled } from './controlled';
/** Indicador de carregamento circular (`role="status"`). */
export function Spinner({ size = 'md', label = 'Carregando', showLabel, tone = 'blue', className }) {
    return (_jsxs("span", { role: "status", className: cx('mk-spinner', `is-${size}`, `tone-${tone}`, className), children: [_jsx("span", { className: "mk-spinner-c", "aria-hidden": true }), showLabel ? _jsx("span", { className: "mk-spinner-l", children: label }) : _jsx("span", { className: "mk-sr", children: label })] }));
}
const css = (v) => (typeof v === 'number' ? `${v}px` : v);
/** Medidas vão por variável (`--skel-w`, `--skel-h`); o CSS do kit decide o padrão de cada variante. */
function dims(w, h) {
    return { ...(w !== undefined && { '--skel-w': css(w) }), ...(h !== undefined && { '--skel-h': css(h) }) };
}
/** Bloco de espera no formato do conteúdo que vai chegar. Decorativo: anuncie o carregamento em outro lugar. */
export function Skeleton({ variant = 'text', width, height, lines = 1, className, style }) {
    if (variant === 'text' && lines > 1) {
        return (_jsx("span", { className: cx('mk-skel-lines', width !== undefined && 'has-w', className), style: { ...dims(width), ...style }, "aria-hidden": true, children: Array.from({ length: lines }, (_, i) => _jsx("span", { className: "mk-skel is-text" }, i)) }));
    }
    return (_jsx("span", { "aria-hidden": true, className: cx('mk-skel', `is-${variant}`, width !== undefined && 'has-w', variant !== 'circle' && height !== undefined && 'has-h', className), style: { ...dims(width, variant === 'circle' ? width : height), ...style } }));
}
/**
 * Medidor de uma grandeza dentro de uma faixa conhecida (`<meter>`): espaço em disco, ocupação, nota.
 * A cor muda conforme a faixa: verde no bom, amarelo no médio, vermelho no ruim.
 * Para andamento de uma tarefa, use `Progress`.
 */
export function Meter({ value, min = 0, max = 100, low, high, optimum = 'high', label, valueText, className }) {
    const id = useId();
    const v = Math.max(min, Math.min(max, value));
    const pct = ((v - min) / (max - min)) * 100;
    const zone = low !== undefined && v < low ? 'low' : high !== undefined && v > high ? 'high' : 'mid';
    const tone = zone === optimum ? 'ok' : (optimum === 'mid' || zone === 'mid') ? 'warn' : 'bad';
    return (_jsxs("div", { className: cx('mk-meter', `tone-${low === undefined && high === undefined ? 'neutral' : tone}`, className), children: [_jsxs("div", { className: "mk-meter-hd", children: [_jsx("span", { id: id, children: label }), _jsx("b", { children: valueText ?? `${Math.round(pct)}%` })] }), _jsx("div", { className: "mk-meter-bar", role: "meter", "aria-labelledby": id, "aria-valuemin": min, "aria-valuemax": max, "aria-valuenow": v, "aria-valuetext": valueText, children: _jsx("i", { style: { '--pct': `${pct}%` } }) })] }));
}
/** Avaliação por estrelas. Editável: grupo de opções com setas, e clicar na nota atual zera. */
export function Rating({ value, defaultValue = 0, onChange, max = 5, readOnly, label = 'Avaliação', size = 'md', className }) {
    const [v, setV] = useControlled(value, defaultValue, onChange);
    const [hover, setHover] = useState(null);
    const shown = hover ?? v;
    if (readOnly) {
        const txt = `${String(v).replace('.', ',')} de ${max}`;
        return (_jsx("span", { className: cx('mk-rating is-ro', `is-${size}`, className), role: "img", "aria-label": `${label}: ${txt}`, children: Array.from({ length: max }, (_, i) => {
                const fill = Math.max(0, Math.min(1, v - i));
                return (_jsxs("span", { className: "mk-star", children: [_jsx(Icon, { name: "star" }), _jsx("span", { className: "mk-star-fill", style: { '--fill': `${fill * 100}%` }, children: _jsx(Icon, { name: "star", filled: true }) })] }, i));
            }) }));
    }
    function onKey(e) {
        let n;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp')
            n = Math.min(max, v + 1);
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown')
            n = Math.max(0, v - 1);
        else if (e.key === 'Home')
            n = 0;
        else if (e.key === 'End')
            n = max;
        if (n === undefined)
            return;
        e.preventDefault();
        setV(n);
        e.currentTarget.querySelector(`[data-n="${Math.max(1, n)}"]`)?.focus();
    }
    return (_jsx("div", { className: cx('mk-rating', `is-${size}`, className), role: "radiogroup", "aria-label": label, onKeyDown: onKey, onMouseLeave: () => setHover(null), children: Array.from({ length: max }, (_, i) => {
            const n = i + 1;
            const on = n <= shown;
            return (_jsx("button", { type: "button", role: "radio", "data-n": n, "aria-checked": n === v, "aria-label": `${n} de ${max}`, tabIndex: n === Math.max(1, v) ? 0 : -1, className: cx('mk-star', on && 'on'), onMouseEnter: () => setHover(n), onClick: () => setV(n === v ? 0 : n), children: _jsx(Icon, { name: "star", filled: on }) }, n));
        }) }));
}

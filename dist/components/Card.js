import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cx } from '../cx';
import { Icon } from './Icon';
/** Superfície branca com raio de 16px (`.card`). */
export function Card({ soft, title, extra, className, children, ...rest }) {
    return (_jsxs("div", { className: cx('card', soft && 'soft', className), ...rest, children: [(title || extra) && (_jsxs("div", { className: "card-hd", children: [typeof title === 'string' ? _jsx("b", { className: "t-h3", children: title }) : title, extra] })), children] }));
}
const TONE_CLASS = {
    blue: 'ico-blue', accent: 'ico-acc', yellow: 'ico-yellow', success: 'ico-ok', warning: 'ico-warn',
};
/** Indicador numérico (`.stat`): ícone, valor, rótulo e variação. Use dentro de `Card`. */
export function Stat({ label, value, icon, tone = 'blue', delta, trend }) {
    const dir = trend ?? (delta?.trim().startsWith('-') ? 'down' : 'up');
    return (_jsxs("div", { className: "stat", children: [icon && _jsx("div", { className: cx('ico', TONE_CLASS[tone]), children: _jsx(Icon, { name: icon }) }), _jsx("span", { className: "val", children: value }), _jsx("span", { className: "lbl", children: label }), delta && _jsx("span", { children: _jsx("span", { className: cx('delta', dir === 'up' ? 'up' : 'dn'), children: delta }) })] }));
}
function initials(name) {
    const p = name.trim().split(/\s+/);
    return ((p[0]?.[0] ?? '') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}
/** Avatar circular com iniciais (`.avatar`). */
export function Avatar({ name, text, tone = 'blue', size, className, style, ...rest }) {
    return (_jsx("div", { className: cx('avatar', tone === 'accent' && 'acc', tone === 'strong' && 'strong', tone === 'soft' && 'soft', !!size && 'is-sized', className), role: "img", "aria-label": name, title: name, style: size ? { '--avatar-size': `${size}px`, ...style } : style, ...rest, children: text ?? initials(name) }));
}
/** Avatares sobrepostos (`.avatar-grp`). */
export function AvatarGroup({ names, max = 3 }) {
    const tones = ['blue', 'accent', 'strong'];
    const rest = names.length - max;
    return (_jsxs("div", { className: "avatar-grp", children: [names.slice(0, max).map((n, i) => _jsx(Avatar, { name: n, tone: tones[i % tones.length] }, n + i)), rest > 0 && _jsx(Avatar, { name: `Mais ${rest}`, text: `+${rest}`, tone: "soft" })] }));
}
/** Gráfico de barras simples (`.bars`). Para gráficos com eixo e legenda, use uma biblioteca de gráficos. */
export function Bars({ data, highlight, unit = '', height }) {
    const max = Math.max(...data.map((d) => d.value), 1);
    const hi = highlight ?? data.findIndex((d) => d.value === max);
    return (_jsx("div", { className: "bars", role: "list", style: height ? { '--bars-h': `${height}px` } : undefined, children: data.map((d, i) => (_jsx("i", { role: "listitem", className: cx(i === hi && 'hi'), style: { '--h': `${(d.value / max) * 100}%` }, title: `${d.label}: ${d.value} ${unit}`.trim(), "aria-label": `${d.label}: ${d.value} ${unit}`.trim() }, d.label))) }));
}

import { jsx as _jsx } from "react/jsx-runtime";
import { cx } from '../cx';
/** Controle segmentado (`.segmented`): escolha única entre poucas opções. */
export function Segmented({ value, onChange, options, label, className }) {
    return (_jsx("div", { className: cx('segmented', className), role: "group", "aria-label": label, children: options.map((o) => (_jsx("button", { type: "button", className: cx(o.value === value && 'on'), "aria-pressed": o.value === value, onClick: () => onChange(o.value), children: o.label }, o.value))) }));
}

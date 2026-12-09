import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useEffect, useRef } from 'react';
import { cx } from '../cx';
/** Caixa de seleção (`.check`). */
export const Checkbox = forwardRef(function Checkbox({ label, indeterminate, className, ...rest }, ref) {
    const inner = useRef(null);
    useEffect(() => { if (inner.current)
        inner.current.indeterminate = !!indeterminate; }, [indeterminate]);
    return (_jsxs("label", { className: cx('check', className), children: [_jsx("input", { type: "checkbox", ref: (el) => { inner.current = el; if (typeof ref === 'function')
                    ref(el);
                else if (ref)
                    ref.current = el; }, ...rest }), label] }));
});
/** Botão de opção (`.radio`). Agrupe vários com o mesmo `name`, ou use `RadioGroup`. */
export const Radio = forwardRef(function Radio({ label, className, ...rest }, ref) {
    return (_jsxs("label", { className: cx('radio', className), children: [_jsx("input", { type: "radio", ref: ref, ...rest }), label] }));
});
/** Grupo de opções controlado. */
export function RadioGroup({ name, value, onChange, options, label, direction = 'row', className }) {
    return (_jsx("div", { role: "radiogroup", "aria-label": label, className: cx('mk-radio-group', `is-${direction}`, className), children: options.map((o) => (_jsx(Radio, { name: name, value: o.value, label: o.label, disabled: o.disabled, checked: value === undefined ? undefined : value === o.value, onChange: () => onChange?.(o.value) }, o.value))) }));
}
/** Interruptor liga/desliga (`.switch`). Laranja quando ligado. */
export const Switch = forwardRef(function Switch({ label, className, ...rest }, ref) {
    const sw = (_jsx("span", { className: cx('switch', className), children: _jsx("input", { type: "checkbox", role: "switch", ref: ref, "aria-label": label ? undefined : rest['aria-label'], ...rest }) }));
    return label ? _jsxs("label", { className: "mk-switch-label", children: [sw, label] }) : sw;
});

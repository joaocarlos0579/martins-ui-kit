import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId, } from 'react';
import { cx } from '../cx';
import { Icon } from './Icon';
export function FieldShell({ id, label, hint, error, success, className, children }) {
    const msg = error ?? success ?? hint;
    return (_jsxs("div", { className: cx('field', className), children: [label && _jsx("label", { htmlFor: id, children: label }), children, msg && (_jsx("span", { id: `${id}-hint`, className: cx('hint', error ? 'err' : success ? 'ok' : undefined), role: error ? 'alert' : undefined, children: msg }))] }));
}
/** Campo de texto (`.field` + `.input`) com rótulo, dica e estado de erro/sucesso. */
export const Input = forwardRef(function Input({ label, hint, error, success, icon, id, className, fieldClassName, ...rest }, ref) {
    const auto = useId();
    const fid = id ?? auto;
    const input = (_jsx("input", { ref: ref, id: fid, className: cx('input', error ? 'is-error' : success ? 'is-ok' : undefined, className), "aria-invalid": error ? true : undefined, "aria-describedby": error || success || hint ? `${fid}-hint` : undefined, ...rest }));
    return (_jsx(FieldShell, { id: fid, label: label, hint: hint, error: error, success: success, className: fieldClassName, children: icon ? _jsxs("div", { className: "input-wrap", children: [_jsx(Icon, { name: icon }), input] }) : input }));
});
/** Lista de seleção nativa (`.select`). */
export const Select = forwardRef(function Select({ label, hint, error, success, options, placeholder, id, className, fieldClassName, children, ...rest }, ref) {
    const auto = useId();
    const fid = id ?? auto;
    return (_jsx(FieldShell, { id: fid, label: label, hint: hint, error: error, success: success, className: fieldClassName, children: _jsxs("select", { ref: ref, id: fid, className: cx('select', className), "aria-invalid": error ? true : undefined, "aria-describedby": error || success || hint ? `${fid}-hint` : undefined, ...rest, children: [placeholder && _jsx("option", { value: "", children: placeholder }), options?.map((o) => _jsx("option", { value: o.value, disabled: o.disabled, children: o.label }, o.value)), children] }) }));
});
/** Texto longo (`.textarea`). */
export const Textarea = forwardRef(function Textarea({ label, hint, error, success, id, className, fieldClassName, ...rest }, ref) {
    const auto = useId();
    const fid = id ?? auto;
    return (_jsx(FieldShell, { id: fid, label: label, hint: hint, error: error, success: success, className: fieldClassName, children: _jsx("textarea", { ref: ref, id: fid, className: cx('textarea', className), "aria-invalid": error ? true : undefined, "aria-describedby": error || success || hint ? `${fid}-hint` : undefined, ...rest }) }));
});

import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../cx';
import { Icon } from './Icon';
/** Botão do kit (`.btn .btn-{variant} .btn-{size}`). Laranja (`accent`) só para a ação principal da tela. */
export const Button = forwardRef(function Button({ variant = 'primary', size = 'md', label, icon, iconRight, iconOnly, block, loading, disabled, type = 'button', className, children, ...rest }, ref) {
    if (iconOnly && !rest['aria-label']) {
        console.warn('[Button] iconOnly exige aria-label.');
    }
    return (_jsxs("button", { ref: ref, type: type, className: cx('btn', `btn-${variant}`, size !== 'md' && `btn-${size}`, iconOnly && 'btn-icon', block && 'btn-block', className), disabled: disabled || loading, "aria-busy": loading || undefined, title: iconOnly ? rest['aria-label'] : undefined, ...rest, children: [loading ? _jsx("span", { className: "spin", "aria-hidden": true }) : icon && _jsx(Icon, { name: icon }), !iconOnly && (label ?? children), !iconOnly && !loading && iconRight && _jsx(Icon, { name: iconRight })] }));
});

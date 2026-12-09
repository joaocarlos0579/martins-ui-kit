import { jsx as _jsx } from "react/jsx-runtime";
import { ICON_PATHS } from '../icon-paths';
import { cx } from '../cx';
/** Ícone SVG inline (não depende do sprite de kit.js). Tamanho 1.25em, cor = currentColor. */
export function Icon({ name, filled, title, className, ...rest }) {
    return (_jsx("svg", { viewBox: "0 0 24 24", className: cx('i', filled && 'fill', className), role: title ? 'img' : undefined, "aria-hidden": title ? undefined : true, "aria-label": title, focusable: "false", ...rest, dangerouslySetInnerHTML: { __html: (title ? `<title>${title}</title>` : '') + ICON_PATHS[name] } }));
}

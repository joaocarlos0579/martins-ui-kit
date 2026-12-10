import { jsx as _jsx } from "react/jsx-runtime";
import { cx } from '../cx';
const size = (v) => (typeof v === 'number' ? `${v}px` : v);
/** Junta as variáveis de dado definidas, para o `style`. */
function vars(v, style) {
    const out = {};
    for (const [k, x] of Object.entries(v))
        if (x !== undefined)
            out[k] = typeof x === 'number' && k !== '--grid-cols' ? size(x) : String(x);
    return Object.keys(out).length || style ? { ...style, ...out } : undefined;
}
/** Pilha flexível: itens em coluna ou em linha, com espaço uniforme entre eles. */
export function Stack({ as: Tag = 'div', direction = 'column', gap, align, justify, wrap, className, style, ...rest }) {
    return (_jsx(Tag, { className: cx('mk-stack', direction === 'row' && 'is-row', align && `is-align-${align}`, justify && `is-justify-${justify}`, wrap && 'is-wrap', className), style: vars({ '--stack-gap': gap }, style), ...rest }));
}
/** Grade de colunas iguais: fixa (`columns`) ou automática (`minItemWidth`). */
export function Grid({ as: Tag = 'div', columns, minItemWidth, gap, responsive = true, className, style, ...rest }) {
    const auto = minItemWidth !== undefined;
    return (_jsx(Tag, { className: cx('mk-grid', auto && 'is-auto', !auto && !responsive && 'is-fixed', className), style: vars({ '--grid-cols': auto ? undefined : columns, '--grid-min': minItemWidth, '--grid-gap': gap }, style), ...rest }));
}
/** Centraliza o conteúdo com largura máxima e margem lateral (16px no celular, 24px no resto). */
export function Container({ as: Tag = 'div', size: s = 'lg', className, ...rest }) {
    return _jsx(Tag, { className: cx('mk-container', `is-${s}`, className), ...rest });
}

import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useMemo, useRef, useState } from 'react';
import { cx } from '../cx';
import { Popover } from './DataGrid/Popover';
import { FieldShell } from './Field';
import { Icon } from './Icon';
import { useControlled } from './controlled';
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
/**
 * Lista com busca (autocompletar). Digitar filtra (sem diferenciar acentos), setas navegam, Enter escolhe,
 * Esc fecha. Com `multiple`, as escolhas viram etiquetas no campo e a lista continua aberta.
 * Substitui o `<select multiple>` e o `<datalist>` nativos.
 */
export function Combobox(props) {
    const { label, hint, error, success, fieldClassName, options, placeholder = 'Selecione ou digite', disabled, id, emptyText = 'Nada encontrado.', creatable } = props;
    const auto = useId();
    const fid = id ?? auto;
    const listId = `${fid}-list`;
    const multi = props.multiple === true;
    const [single, setSingle] = useControlled(multi ? undefined : props.value, multi ? null : props.defaultValue ?? null, multi ? undefined : props.onChange);
    const [many, setMany] = useControlled(multi ? props.value : undefined, multi ? props.defaultValue ?? [] : [], multi ? props.onChange : undefined);
    const [extra, setExtra] = useState([]);
    const all = useMemo(() => [...options, ...extra], [options, extra]);
    const labelOf = (v) => all.find((o) => o.value === v)?.label ?? v;
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState(null);
    const [active, setActive] = useState(0);
    const wrap = useRef(null);
    const input = useRef(null);
    const text = query ?? (multi ? '' : single ? labelOf(single) : '');
    const filtered = useMemo(() => {
        const q = norm(query ?? '');
        return q ? all.filter((o) => norm(o.label).includes(q)) : all;
    }, [all, query]);
    const canCreate = creatable && query?.trim() && !all.some((o) => norm(o.label) === norm(query.trim()));
    function choose(o) {
        if (o.disabled)
            return;
        if (multi) {
            setMany(many.includes(o.value) ? many.filter((v) => v !== o.value) : [...many, o.value]);
            setQuery(null);
            input.current?.focus();
        }
        else {
            setSingle(o.value);
            setQuery(null);
            setOpen(false);
        }
    }
    function create() {
        const t = query.trim();
        const o = { value: t, label: t };
        setExtra((x) => [...x, o]);
        choose(o);
    }
    function onKey(e) {
        const n = filtered.length;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!open)
                setOpen(true);
            else
                setActive((a) => Math.min(n - 1, a + 1));
        }
        else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(0, a - 1));
        }
        else if (e.key === 'Home' && open) {
            e.preventDefault();
            setActive(0);
        }
        else if (e.key === 'End' && open) {
            e.preventDefault();
            setActive(n - 1);
        }
        else if (e.key === 'Enter') {
            if (open && filtered[active]) {
                e.preventDefault();
                choose(filtered[active]);
            }
            else if (canCreate) {
                e.preventDefault();
                create();
            }
        }
        else if (e.key === 'Backspace' && multi && !query && many.length)
            setMany(many.slice(0, -1));
        else if (e.key === 'Tab')
            setOpen(false);
    }
    const activeId = open && filtered[active] ? `${fid}-o-${active}` : undefined;
    return (_jsxs(FieldShell, { id: fid, label: label, hint: hint, error: error, success: success, className: fieldClassName, children: [_jsxs("div", { ref: wrap, className: cx('mk-combo input', multi && 'mk-tags', !!error && 'is-error', disabled && 'is-disabled', open && 'is-open'), onMouseDown: (e) => { if (e.target === e.currentTarget) {
                    e.preventDefault();
                    input.current?.focus();
                    setOpen(true);
                } }, children: [multi && many.map((v) => (_jsxs("span", { className: "mk-tag", children: [labelOf(v), _jsx("button", { type: "button", "aria-label": `Remover ${labelOf(v)}`, disabled: disabled, onClick: () => setMany(many.filter((x) => x !== v)), children: _jsx(Icon, { name: "x" }) })] }, v))), _jsx("input", { ref: input, id: fid, role: "combobox", "aria-expanded": open, "aria-controls": listId, "aria-autocomplete": "list", "aria-activedescendant": activeId, "aria-invalid": error ? true : undefined, "aria-describedby": error || success || hint ? `${fid}-hint` : undefined, autoComplete: "off", disabled: disabled, placeholder: multi && many.length ? '' : placeholder, value: text, onChange: (e) => { setQuery(e.target.value); setActive(0); setOpen(true); if (!multi && !e.target.value)
                            setSingle(null); }, onClick: () => setOpen(true), onKeyDown: onKey, onBlur: () => { if (!multi)
                            setQuery(null); } }), _jsx("button", { type: "button", className: "mk-combo-btn", tabIndex: -1, "aria-label": open ? 'Fechar lista' : 'Abrir lista', disabled: disabled, onMouseDown: (e) => e.preventDefault(), onClick: () => { setOpen((o) => !o); input.current?.focus(); }, children: _jsx(Icon, { name: open ? 'chevu' : 'chevd' }) })] }), _jsx(Popover, { anchor: wrap.current, open: open, onClose: () => { setOpen(false); setQuery(null); }, autoFocus: false, className: "mk-combo-pop", children: _jsxs("ul", { id: listId, role: "listbox", "aria-multiselectable": multi || undefined, "aria-label": typeof label === 'string' ? label : undefined, className: "mk-combo-list", style: wrap.current ? { '--anchor-w': `${wrap.current.offsetWidth}px` } : undefined, children: [filtered.map((o, i) => {
                            const sel = multi ? many.includes(o.value) : single === o.value;
                            return (_jsxs("li", { id: `${fid}-o-${i}`, role: "option", "aria-selected": sel, "aria-disabled": o.disabled || undefined, className: cx(i === active && 'is-active', sel && 'is-sel', o.disabled && 'is-disabled'), onMouseDown: (e) => e.preventDefault(), onMouseEnter: () => setActive(i), onClick: () => choose(o), children: [multi && _jsx("span", { className: cx('mk-combo-check', sel && 'on'), "aria-hidden": true, children: sel && _jsx(Icon, { name: "check" }) }), _jsx("span", { children: o.label }), !multi && sel && _jsx(Icon, { name: "check", className: "mk-combo-tick" })] }, o.value));
                        }), filtered.length === 0 && !canCreate && _jsx("li", { className: "mk-combo-empty", role: "presentation", children: emptyText }), canCreate && (_jsxs("li", { role: "option", "aria-selected": false, className: "mk-combo-new", onMouseDown: (e) => e.preventDefault(), onClick: create, children: [_jsx(Icon, { name: "plus" }), "Criar \"", query.trim(), "\""] }))] }) })] }));
}

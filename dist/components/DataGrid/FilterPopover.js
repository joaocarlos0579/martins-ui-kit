import { jsxs as _jsxs, jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { colName, colType, DATE_OPS, displayText, NUMBER_OPS, normalize } from './logic';
import { Popover } from '../Popover';
/** Filtro por coluna: lista de valores (texto/situação) ou operador (número/data). */
export function FilterPopover({ column, rows, current, anchor, onApply, onClose }) {
    const t = colType(column);
    const name = colName(column);
    return (_jsxs(Popover, { anchor: anchor, open: true, onClose: onClose, role: "dialog", label: `Filtrar ${name}`, className: "dg-filter", children: [_jsxs("div", { className: "dg-filter__hd", children: ["Filtrar: ", name] }), t === 'number' ? (_jsx(NumberFilter, { current: current?.kind === 'number' ? current : undefined, onApply: onApply, onClose: onClose })) : t === 'date' ? (_jsx(DateFilter, { current: current?.kind === 'date' ? current : undefined, onApply: onApply, onClose: onClose })) : (_jsx(ValuesFilter, { column: column, rows: rows, current: current?.kind === 'values' ? current.values : undefined, onApply: onApply, onClose: onClose }))] }));
}
function Footer({ onClose, onClear, ok, okDisabled }) {
    return (_jsxs("div", { className: "dg-filter__ft", children: [onClear && _jsx("button", { type: "button", className: "btn btn-ghost btn-sm", onClick: onClear, children: "Limpar" }), _jsx("span", { className: "mk-spacer" }), _jsx("button", { type: "button", className: "btn btn-ghost btn-sm", onClick: onClose, children: "Cancelar" }), _jsx("button", { type: "button", className: "btn btn-primary btn-sm", disabled: okDisabled, onClick: ok, children: "OK" })] }));
}
function ValuesFilter({ column, rows, current, onApply, onClose }) {
    const options = useMemo(() => {
        const m = new Map();
        rows.forEach((r) => { const v = displayText(column, r); m.set(v, (m.get(v) ?? 0) + 1); });
        return [...m.entries()].sort((a, b) => (a[0] === '' ? 1 : b[0] === '' ? -1 : a[0].localeCompare(b[0], 'pt-BR', { numeric: true })));
    }, [column, rows]);
    const [sel, setSel] = useState(() => new Set(current ?? options.map((o) => o[0])));
    const [q, setQ] = useState('');
    const shown = options.filter(([v]) => normalize(v || '(vazio)').includes(normalize(q)));
    const allOn = shown.length > 0 && shown.every(([v]) => sel.has(v));
    const someOn = shown.some(([v]) => sel.has(v));
    function toggleAll() {
        const n = new Set(sel);
        shown.forEach(([v]) => (allOn ? n.delete(v) : n.add(v)));
        setSel(n);
    }
    function ok() {
        // Tudo marcado = sem filtro.
        if (options.every(([v]) => sel.has(v)))
            onApply(undefined);
        else
            onApply({ kind: 'values', values: [...sel] });
        onClose();
    }
    return (_jsxs(_Fragment, { children: [options.length > 8 && (_jsx("input", { className: "input dg-filter__search", type: "search", placeholder: "Buscar valor", "aria-label": "Buscar valor", value: q, onChange: (e) => setQ(e.target.value), maxLength: 100 })), _jsxs("div", { className: "dg-filter__list", children: [_jsxs("label", { className: "check dg-filter__opt dg-filter__opt--all", children: [_jsx("input", { type: "checkbox", checked: allOn, ref: (el) => { if (el)
                                    el.indeterminate = !allOn && someOn; }, onChange: toggleAll }), "Selecionar todos"] }), shown.map(([v, n]) => (_jsxs("label", { className: "check dg-filter__opt", children: [_jsx("input", { type: "checkbox", checked: sel.has(v), onChange: () => { const s = new Set(sel); if (s.has(v))
                                    s.delete(v);
                                else
                                    s.add(v); setSel(s); } }), _jsx("span", { className: "dg-filter__val", children: v || '(vazio)' }), _jsx("span", { className: "dg-filter__count", children: n })] }, v))), shown.length === 0 && _jsx("div", { className: "t-small dg-filter__none", children: "Nenhum valor encontrado." })] }), _jsx(Footer, { onClose: onClose, onClear: current ? () => { onApply(undefined); onClose(); } : undefined, ok: ok, okDisabled: sel.size === 0 })] }));
}
function NumberFilter({ current, onApply, onClose }) {
    const [op, setOp] = useState(current?.op ?? 'ge');
    const [a, setA] = useState(current ? String(current.a) : '');
    const [b, setB] = useState(current?.b !== undefined ? String(current.b) : '');
    const parse = (s) => Number(s.replace(/\./g, '').replace(',', '.'));
    const valid = a.trim() !== '' && !isNaN(parse(a)) && (op !== 'between' || (b.trim() !== '' && !isNaN(parse(b))));
    return (_jsxs(_Fragment, { children: [_jsxs("div", { className: "dg-filter__form", children: [_jsxs("label", { className: "dg-filter__lbl", children: ["Condi\u00E7\u00E3o", _jsx("select", { className: "select", value: op, onChange: (e) => setOp(e.target.value), children: NUMBER_OPS.map((o) => _jsx("option", { value: o.op, children: o.label }, o.op)) })] }), _jsxs("label", { className: "dg-filter__lbl", children: [op === 'between' ? 'De' : 'Valor', _jsx("input", { className: "input", inputMode: "decimal", value: a, onChange: (e) => setA(e.target.value), placeholder: "0" })] }), op === 'between' && (_jsxs("label", { className: "dg-filter__lbl", children: ["At\u00E9", _jsx("input", { className: "input", inputMode: "decimal", value: b, onChange: (e) => setB(e.target.value), placeholder: "0" })] }))] }), _jsx(Footer, { onClose: onClose, onClear: current ? () => { onApply(undefined); onClose(); } : undefined, okDisabled: !valid, ok: () => { onApply({ kind: 'number', op, a: parse(a), b: op === 'between' ? parse(b) : undefined }); onClose(); } })] }));
}
function DateFilter({ current, onApply, onClose }) {
    const [op, setOp] = useState(current?.op ?? 'after');
    const [a, setA] = useState(current?.a ?? '');
    const [b, setB] = useState(current?.b ?? '');
    const valid = !!a && (op !== 'between' || !!b);
    return (_jsxs(_Fragment, { children: [_jsxs("div", { className: "dg-filter__form", children: [_jsxs("label", { className: "dg-filter__lbl", children: ["Condi\u00E7\u00E3o", _jsx("select", { className: "select", value: op, onChange: (e) => setOp(e.target.value), children: DATE_OPS.map((o) => _jsx("option", { value: o.op, children: o.label }, o.op)) })] }), _jsxs("label", { className: "dg-filter__lbl", children: [op === 'between' ? 'De' : 'Data', _jsx("input", { className: "input", type: "date", value: a, max: "9999-12-31", onChange: (e) => setA(e.target.value) })] }), op === 'between' && (_jsxs("label", { className: "dg-filter__lbl", children: ["At\u00E9", _jsx("input", { className: "input", type: "date", value: b, max: "9999-12-31", onChange: (e) => setB(e.target.value) })] }))] }), _jsx(Footer, { onClose: onClose, onClear: current ? () => { onApply(undefined); onClose(); } : undefined, okDisabled: !valid, ok: () => { onApply({ kind: 'date', op, a, b: op === 'between' ? b : undefined }); onClose(); } })] }));
}

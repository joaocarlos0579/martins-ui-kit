import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from 'react';
import { cx } from '../../cx';
import { Icon } from '../Icon';
import { colName, colType, rawValue, toDate } from './logic';
export function editorOf(c) {
    if (c.editor)
        return c.editor;
    if (c.options)
        return 'select';
    const t = colType(c);
    return t === 'number' ? 'number' : t === 'date' ? 'date' : 'text';
}
export function isInline(c, row) {
    if (!c.inline || c.status)
        return false;
    return typeof c.inline === 'function' ? c.inline(row) : true;
}
export function isEditable(c, row) {
    if (!c.editable || c.status || isInline(c, row))
        return false;
    return typeof c.editable === 'function' ? c.editable(row) : true;
}
function p2(n) { return String(n).padStart(2, '0'); }
/** Valor cru → texto do campo. */
export function toInput(c, row, kind) {
    const v = rawValue(c, row);
    if (v == null)
        return { text: '', withTime: false };
    if (kind === 'number')
        return { text: typeof v === 'number' ? String(v).replace('.', ',') : String(v), withTime: false };
    if (kind === 'date') {
        const x = toDate(v);
        if (!x)
            return { text: '', withTime: false };
        const d = x.d;
        const day = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
        return { text: x.time ? `${day}T${p2(d.getHours())}:${p2(d.getMinutes())}` : day, withTime: x.time };
    }
    return { text: String(v), withTime: false };
}
/** Número digitado em pt-BR ("1.234,5", "1234,5", "1234.5") → number, ou NaN. */
export function parseNumber(s) {
    const t = s.trim().replace(/\s/g, '');
    if (t === '')
        return NaN;
    if (t.includes(','))
        return Number(t.replace(/\./g, '').replace(',', '.'));
    if (/^-?\d{1,3}(\.\d{3})+$/.test(t))
        return Number(t.replace(/\./g, ''));
    return Number(t);
}
/** Texto do campo → valor gravado (número, 'AAAA-MM-DD[THH:MM]' ou texto), ou erro. */
export function fromInput(kind, text) {
    if (kind === 'number') {
        if (text.trim() === '')
            return { value: null };
        const n = parseNumber(text);
        return isNaN(n) ? { error: 'Digite um número válido.' } : { value: n };
    }
    if (kind === 'date')
        return { value: text || null };
    return { value: text.trim() === '' ? null : text.trim() };
}
/**
 * Campo de edição dentro da célula. Enter grava, Esc cancela, Tab grava e vai para a próxima
 * célula editável. Clique fora cancela (como Esc). Erro de validação ou da gravação fica no
 * próprio campo, sem perder o que foi digitado.
 */
export function CellEditor({ column, row, rowLabel, onSave, onCancel, onMove }) {
    const kind = editorOf(column);
    const init = toInput(column, row, kind);
    const [text, setText] = useState(init.text);
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(false);
    const box = useRef(null);
    const field = useRef(null);
    const errId = useId();
    const cancelRef = useRef(onCancel);
    cancelRef.current = onCancel;
    useEffect(() => {
        field.current?.focus();
        if (kind === 'text' || kind === 'number')
            field.current?.select();
    }, [kind]);
    // Clique fora cancela.
    useEffect(() => {
        function onDown(e) {
            if (!box.current?.contains(e.target))
                cancelRef.current();
        }
        document.addEventListener('mousedown', onDown);
        return () => document.removeEventListener('mousedown', onDown);
    }, []);
    const convert = () => fromInput(kind, text);
    async function save(after) {
        if (busy)
            return;
        const c = convert();
        if (c.error) {
            setError(c.error);
            field.current?.focus();
            return;
        }
        const prev = rawValue(column, row);
        const same = (c.value ?? null) === (prev ?? null)
            || (kind === 'date' && c.value === init.text)
            || (kind === 'number' && typeof prev === 'number' && c.value === prev);
        if (same) {
            onCancel();
            after?.();
            return;
        }
        const msg = column.validate?.(c.value, row);
        if (msg) {
            setError(msg);
            field.current?.focus();
            return;
        }
        setBusy(true);
        let res;
        try {
            res = await onSave(c.value);
        }
        catch {
            res = 'Não foi possível salvar. Tente de novo.';
        }
        setBusy(false);
        if (res) {
            setError(res);
            requestAnimationFrame(() => field.current?.focus());
            return;
        }
        after?.();
    }
    function onKey(e) {
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            onCancel();
        }
        else if (e.key === 'Enter' && e.target === field.current) {
            e.preventDefault();
            save();
        }
        else if (e.key === 'Tab' && e.target === field.current) {
            e.preventDefault();
            const dir = e.shiftKey ? -1 : 1;
            save(() => onMove(dir));
        }
    }
    const label = `${colName(column)} de ${rowLabel}`;
    const common = {
        ref: field,
        className: cx(kind === 'select' ? 'select' : 'input', 'dg-editor__field', error && 'is-error'),
        'aria-label': label,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? errId : undefined,
        disabled: busy,
    };
    let input;
    if (kind === 'select') {
        const opts = column.options ?? [];
        const has = opts.some((o) => o.value === text);
        input = (_jsxs("select", { ...common, value: text, onChange: (e) => { setText(e.target.value); setError(null); }, children: [!has && _jsx("option", { value: text, children: text || 'Selecione' }), opts.map((o) => _jsx("option", { value: o.value, children: o.label }, o.value))] }));
    }
    else {
        input = (_jsx("input", { ...common, type: kind === 'date' ? (init.withTime ? 'datetime-local' : 'date') : 'text', inputMode: kind === 'number' ? 'decimal' : undefined, max: kind === 'date' ? (init.withTime ? '9999-12-31T23:59' : '9999-12-31') : undefined, maxLength: kind === 'text' || kind === 'number' ? 200 : undefined, autoComplete: "off", value: text, onChange: (e) => { setText(e.target.value); setError(null); } }));
    }
    return (_jsxs("div", { ref: box, className: cx('dg-editor', `dg-editor--${kind}`), onKeyDown: onKey, onClick: (e) => e.stopPropagation(), children: [_jsxs("div", { className: "dg-editor__row", children: [input, _jsx("button", { type: "button", className: "dg-icon-btn dg-editor__ok", "aria-label": `Salvar ${label}`, title: "Salvar (Enter)", disabled: busy, onClick: () => save(), children: busy ? _jsx("span", { className: "spin dg-editor__spin", "aria-hidden": true }) : _jsx(Icon, { name: "check" }) }), _jsx("button", { type: "button", className: "dg-icon-btn", "aria-label": "Cancelar edi\u00E7\u00E3o", title: "Cancelar (Esc)", disabled: busy, onClick: onCancel, children: _jsx(Icon, { name: "x" }) })] }), error && _jsx("span", { id: errId, className: "dg-editor__err", role: "alert", children: error }), busy && _jsx("span", { className: "mk-sr", role: "status", children: "Salvando" })] }));
}

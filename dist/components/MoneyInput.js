import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { forwardRef, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, } from 'react';
import { cx } from '../cx';
import { Button } from './Button';
import { Checkbox } from './Choice';
import { FieldShell } from './Field';
import { Icon } from './Icon';
import { Modal, Tooltip } from './Overlay';
import { Popover } from './DataGrid/Popover';
import { DateTimeInput } from './DateTimeInput';
import { formatTime, nowHms, todayIso, valueToText } from './datetime';
import { CURRENCIES, compareRate, convert, fold, formatAmount, formatRate, getSavedRate, nameOf, normalizeRate, ofThe, pluralOf, ratesVersion, setSavedRate, subscribeRates, } from './money';
const nowIso = () => `${todayIso()}T${formatTime(nowHms(), true)}`;
/** Diálogo para informar a cotação de uma moeda, com data e hora e a conta de conferência. */
export function RateDialog({ open, currency, defaultCurrency, amount, rate, rateAt, rateDate = true, rateDecimals = 10, rateDisplayMin = 4, rateMax, showSave, saved, onConfirm, onCancel, }) {
    const initRate = normalizeRate(rate ?? null);
    const [text, setText] = useState(initRate ? formatRate(initRate, rateDisplayMin) : '');
    const [at, setAt] = useState(rateAt || nowIso());
    const [atText, setAtText] = useState('');
    const [save, setSave] = useState(!!saved);
    const [touched, setTouched] = useState({ rate: false, at: false });
    const rateRef = useRef(null);
    const atRef = useRef(null);
    const ids = useId();
    // Reabre com os valores recebidos.
    useEffect(() => {
        if (!open)
            return;
        const r = normalizeRate(rate ?? null);
        setText(r ? formatRate(r, rateDisplayMin) : '');
        setAt(rateAt || nowIso());
        setAtText('');
        setSave(!!saved);
        setTouched({ rate: false, at: false });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);
    const r = normalizeRate(text);
    const max = normalizeRate(rateMax ?? null);
    let rateErr;
    if (!r)
        rateErr = 'Informe a cotação.';
    else if (compareRate(r, '0') === 0)
        rateErr = 'A cotação deve ser maior que zero.';
    else if (max && compareRate(r, max) > 0)
        rateErr = `A cotação não pode exceder ${formatRate(max, rateDisplayMin)}.`;
    let atErr;
    if (rateDate) {
        if (!at && !atText)
            atErr = 'Informe a data e a hora da cotação.';
        else if (!at)
            atErr = 'Data e hora inválidas.';
        else {
            const [d, t] = at.split('T');
            const [y, mo, da] = d.split('-').map(Number);
            const [h, mi, s = 0] = t.split(':').map(Number);
            if (new Date(y, mo - 1, da, h, mi, s).getTime() > Date.now() + 60000)
                atErr = 'A data da cotação não pode ser futura.';
        }
    }
    const base = amount ?? 1;
    const result = r && !rateErr ? convert(base, r) : null;
    function confirm() {
        setTouched({ rate: true, at: true });
        if (rateErr) {
            rateRef.current?.focus();
            return;
        }
        if (atErr) {
            atRef.current?.focus();
            return;
        }
        onConfirm({
            rate: r,
            rateDate: rateDate ? valueToText('datetime', at, { seconds: true }).text : null,
            save: !!showSave && save,
            convertedValue: amount === null || amount === undefined ? null : convert(amount, r),
        });
    }
    function onRateType(raw) {
        let s = raw.replace(/[^\d,.]/g, '');
        const comma = s.indexOf(',');
        if (comma >= 0) {
            const frac = s.slice(comma + 1).replace(/[,.]/g, '').slice(0, rateDecimals);
            s = `${s.slice(0, comma)},${frac}`;
        }
        setText(s);
        setTouched((t) => ({ ...t, rate: true }));
    }
    const enter = (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) {
            e.preventDefault();
            confirm();
        }
    };
    const cancel = () => onCancel({ rate: text, at, save });
    return (_jsx(Modal, { open: open, onClose: cancel, className: "mk-rate-modal", title: _jsxs("span", { className: "mk-rate-title", children: [_jsx("span", { className: "mk-rate-ico", children: _jsx(Icon, { name: "exchange" }) }), "Cota\u00E7\u00E3o ", ofThe(currency)] }), actions: _jsxs(_Fragment, { children: [_jsx(Button, { variant: "ghost", onClick: cancel, children: "Cancelar" }), _jsx(Button, { onClick: confirm, children: "Usar esta cota\u00E7\u00E3o" }), _jsx("button", { type: "button", className: "mk-rate-x", "aria-label": "Fechar", title: "Fechar", onClick: cancel, children: _jsx(Icon, { name: "x" }) })] }), children: _jsxs("div", { className: "mk-rate", children: [_jsxs("div", { className: cx('mk-rate-fields', !rateDate && 'is-one'), children: [_jsxs("div", { className: "field", children: [_jsxs("label", { htmlFor: `${ids}-r`, children: ["Cota\u00E7\u00E3o ", _jsx("span", { className: "mk-req", "aria-hidden": "true", children: "*" })] }), _jsxs("span", { className: "mk-rate-help", id: `${ids}-rh`, children: ["Quanto vale ", currency.symbol, " 1 em ", pluralOf(defaultCurrency), "."] }), _jsx("input", { ref: rateRef, id: `${ids}-r`, className: cx('input', touched.rate && rateErr && 'is-error'), inputMode: "decimal", autoComplete: "off", placeholder: "0,0000", value: text, "aria-required": "true", "aria-invalid": touched.rate && rateErr ? true : undefined, "aria-describedby": `${ids}-rh${touched.rate && rateErr ? ` ${ids}-re` : ''}`, onChange: (e) => onRateType(e.target.value), onPaste: (e) => {
                                        // "5.4512", "R$ 5,4512" e "5,4512" valem o mesmo; ponto sem vírgula é a casa decimal.
                                        e.preventDefault();
                                        let p = e.clipboardData.getData('text').replace(/[^\d,.]/g, '');
                                        if (!p.includes(',') && (p.match(/\./g) ?? []).length === 1)
                                            p = p.replace('.', ',');
                                        onRateType(p);
                                    }, onBlur: () => { if (r && !rateErr)
                                        setText(formatRate(r, rateDisplayMin)); setTouched((t) => ({ ...t, rate: true })); }, onKeyDown: enter }), touched.rate && rateErr && _jsx("span", { className: "hint err", id: `${ids}-re`, role: "alert", children: rateErr })] }), rateDate && (_jsx("div", { className: "mk-rate-at", children: _jsx(DateTimeInput, { ref: atRef, type: "datetime", seconds: true, max: "hoje", label: _jsxs(_Fragment, { children: ["Data e hora da cota\u00E7\u00E3o ", _jsx("span", { className: "mk-req", "aria-hidden": "true", children: "*" })] }), hint: "Momento a que esta cota\u00E7\u00E3o se refere.", "aria-required": "true", value: at, presets: true, onChange: (v, info) => { setAt(v); setAtText(info.text); setTouched((t) => ({ ...t, at: true })); }, error: touched.at ? atErr : undefined, onKeyDown: enter }) }))] }), _jsxs("div", { className: "mk-rate-diagram", role: "group", "aria-label": "Confer\u00EAncia da conta", children: [_jsxs("div", { children: [_jsx("span", { className: "mk-rate-lbl", children: amount === null || amount === undefined ? 'Exemplo' : 'Valor informado' }), _jsxs("b", { children: [currency.symbol, " ", formatAmount(base)] })] }), _jsx("span", { className: "mk-rate-arrow", "aria-hidden": "true", children: "\u2192" }), _jsxs("div", { children: [_jsxs("span", { className: "mk-rate-lbl", children: ["Em ", nameOf(defaultCurrency)] }), result === null
                                    ? _jsxs(_Fragment, { children: [_jsxs("b", { className: "is-muted", "aria-hidden": "true", children: [defaultCurrency.symbol, " -,--"] }), _jsx("span", { className: "mk-sr", children: "Sem resultado" })] })
                                    : _jsxs("b", { children: [defaultCurrency.symbol, " ", formatAmount(result)] })] })] }), showSave && (_jsx(Checkbox, { label: `Guardar para todos os campos em ${nameOf(currency)}`, checked: save, onChange: (e) => setSave(e.target.checked) }))] }) }));
}
const DEFAULT_CATALOG = [CURRENCIES[0]];
/**
 * Campo de valor em dinheiro, digitado como em caixa registradora (1234 → 12,34).
 * Com mais de uma moeda no catálogo: seletor de moeda com busca à esquerda, botão de
 * cotação à direita e, abaixo do campo, quanto o valor dá na moeda padrão.
 */
export const MoneyInput = forwardRef(function MoneyInput({ label, hint, error, success, id, className, fieldClassName, value, onChange, currencies = DEFAULT_CATALOG, currency, rate, rateAt, rateDate = true, rateDecimals = 10, rateDisplayMin = 4, rateMax, rateReadonly, onRateBlocked, rateGroup = 'pagina', rateSave = true, autoOpenRate = true, currencySelector, allowNegative, max, size = 'md', disabled, readOnly, onKeyDown, ...rest }, ref) {
    const auto = useId();
    const fid = id ?? auto;
    const def = currencies.find((c) => c.default) ?? currencies[0];
    const [code, setCode] = useState(currency ?? def.value);
    const cur = currencies.find((c) => c.value === code) ?? def;
    const isDefault = cur.value === def.value;
    const selector = (currencySelector ?? true) && currencies.length > 1;
    const [own, setOwn] = useState(() => {
        const r = normalizeRate(rate ?? null);
        return r ? { rate: r, at: rateAt ?? null } : null;
    });
    const drafts = useRef(new Map());
    const [listOpen, setListOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [hi, setHi] = useState(0);
    const [dialog, setDialog] = useState(false);
    const wrap = useRef(null);
    const input = useRef(null);
    const curBtn = useRef(null);
    const rateBtn = useRef(null);
    const list = useRef(null);
    const caretEnd = useRef(false);
    useSyncExternalStore(subscribeRates, ratesVersion, ratesVersion);
    // Guardar uma cotação no grupo apaga as próprias da mesma moeda nos outros campos.
    useEffect(() => subscribeRates((e) => {
        if (e && e.group === rateGroup && e.code === code)
            setOwn(null);
    }), [rateGroup, code]);
    const saved = isDefault ? null : getSavedRate(rateGroup, cur.value);
    const eff = isDefault
        ? { rate: '1', at: null, source: null }
        : own ? { rate: own.rate, at: own.at, source: 'own' }
            : saved ? { rate: saved.rate, at: saved.rateDate, source: 'saved' } : null;
    function detail(v, c = cur, e = eff) {
        const isDef = c.value === def.value;
        return {
            value: v,
            currency: c.value,
            rate: e?.rate ?? null,
            rateDate: e?.at ?? null,
            convertedValue: v === null || !e ? null : isDef ? v : convert(v, e.rate),
            rateSource: isDef ? null : e?.source ?? null,
        };
    }
    /* ---------- valor ---------- */
    const shown = value === null ? '' : `${value < 0 ? '-' : ''}${formatAmount(Math.abs(value))}`;
    useLayoutEffect(() => {
        if (!caretEnd.current || !input.current)
            return;
        caretEnd.current = false;
        const n = input.current.value.length;
        input.current.setSelectionRange(n, n);
    });
    function type(raw) {
        const digits = raw.replace(/\D/g, '').replace(/^0+/, '').slice(0, 15);
        if (!digits) {
            onChange(null, detail(null));
            return;
        }
        const neg = !!allowNegative && raw.includes('-');
        const v = (neg ? -1 : 1) * (parseInt(digits, 10) / 100);
        if (max !== undefined && Math.abs(v) > max)
            return;
        caretEnd.current = true;
        onChange(v, detail(v));
    }
    function key(e) {
        onKeyDown?.(e);
        if (e.defaultPrevented || readOnly)
            return;
        if (allowNegative && (e.key === '-' || e.key === '+')) {
            e.preventDefault();
            if (value === null)
                return;
            const v = e.key === '-' ? -value : Math.abs(value);
            caretEnd.current = true;
            onChange(v, detail(v));
        }
    }
    /* ---------- moeda ---------- */
    const q = fold(query.trim());
    const found = currencies.filter((c) => !q || fold(c.label).includes(q) || c.value.toLowerCase().includes(q) || fold(c.symbol).includes(q));
    function openList() {
        if (disabled || readOnly)
            return;
        setQuery('');
        setHi(Math.max(0, currencies.findIndex((c) => c.value === code)));
        setListOpen(true);
    }
    useEffect(() => {
        if (!listOpen)
            return;
        list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    }, [listOpen, hi]);
    function choose(c) {
        setListOpen(false);
        input.current?.focus();
        if (c.value === code)
            return;
        setCode(c.value);
        setOwn(null); // trocar de moeda zera a cotação própria
        const s = c.value === def.value ? null : getSavedRate(rateGroup, c.value);
        const e = c.value === def.value ? { rate: '1', at: null, source: null } : s ? { rate: s.rate, at: s.rateDate, source: 'saved' } : null;
        onChange(value, detail(value, c, e));
        if (autoOpenRate && c.value !== def.value && !s && !rateReadonly && !readOnly)
            setTimeout(() => setDialog(true), 0);
    }
    function listKey(e) {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHi((i) => Math.min(found.length - 1, i + 1));
        }
        else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHi((i) => Math.max(0, i - 1));
        }
        else if (e.key === 'Enter') {
            e.preventDefault();
            if (found[hi])
                choose(found[hi]);
        }
        else if (e.key === 'Tab') {
            e.preventDefault();
            setListOpen(false);
            input.current?.focus();
        }
    }
    /* ---------- cotação ---------- */
    function openRate() {
        if (disabled || readOnly)
            return;
        if (rateReadonly) {
            onRateBlocked?.();
            return;
        }
        setDialog(true);
    }
    const draft = drafts.current.get(code);
    const rateLabel = eff && !isDefault
        ? `Cotação ${ofThe(cur)}: ${formatRate(eff.rate, rateDisplayMin)}${eff.at ? `, de ${eff.at}` : ''} (${eff.source === 'own' ? 'só deste campo' : 'guardada'})`
        : `Informar a cotação ${ofThe(cur)}`;
    /* ---------- mensagem de conversão ---------- */
    let conv = null;
    if (!isDefault) {
        if (!eff)
            conv = { text: `Informe a cotação para saber quanto isto dá em ${nameOf(def)}.`, warn: value !== null };
        else if (value === null)
            conv = { text: `Cotação de ${formatRate(eff.rate, rateDisplayMin)}.`, warn: false };
        else {
            conv = {
                text: `${cur.symbol} ${formatAmount(value)} equivale a ${def.symbol} ${formatAmount(convert(value, eff.rate))}, pela cotação de ${formatRate(eff.rate, rateDisplayMin)}.`,
                warn: false,
            };
        }
    }
    // Leitor de tela: anuncia a conta ~500 ms depois da última tecla, sem inundar.
    const [spoken, setSpoken] = useState('');
    useEffect(() => {
        const t = window.setTimeout(() => setSpoken(conv?.text ?? ''), 500);
        return () => clearTimeout(t);
    }, [conv?.text]);
    const describedBy = [`${fid}-cur`, conv && `${fid}-conv`, (error || success || hint) && `${fid}-hint`].filter(Boolean).join(' ');
    const err = error;
    return (_jsxs(FieldShell, { id: fid, label: label, hint: hint, error: err, success: err ? undefined : success, className: fieldClassName, children: [_jsxs("div", { className: cx('mk-money', `mk-sz-${size}`, selector && 'has-selector', !isDefault && 'has-rate'), ref: wrap, children: [selector ? (_jsxs("button", { ref: curBtn, type: "button", className: "mk-cur-btn", "aria-haspopup": "listbox", "aria-expanded": listOpen, "aria-label": `Moeda: ${cur.label}`, title: `Moeda: ${cur.label}`, disabled: disabled, "aria-disabled": readOnly || undefined, onClick: () => (listOpen ? setListOpen(false) : openList()), onKeyDown: (e) => { if (e.key === 'ArrowDown') {
                            e.preventDefault();
                            openList();
                        } }, children: [_jsx("span", { children: cur.symbol }), _jsx(Icon, { name: listOpen ? 'chevu' : 'chevd' })] })) : (_jsx("span", { className: "mk-prefix", "aria-hidden": "true", children: cur.symbol })), _jsx("input", { ref: (el) => {
                            input.current = el;
                            if (typeof ref === 'function')
                                ref(el);
                            else if (ref)
                                ref.current = el;
                        }, id: fid, type: "text", inputMode: "numeric", autoComplete: "off", className: cx('input', err ? 'is-error' : success ? 'is-ok' : undefined, className), placeholder: "0,00", value: shown, disabled: disabled, readOnly: readOnly, "aria-invalid": err ? true : undefined, "aria-describedby": describedBy, onChange: (e) => type(e.target.value), onKeyDown: key, ...rest }), !isDefault && (_jsx(Tooltip, { content: rateLabel, children: _jsx("button", { ref: rateBtn, type: "button", className: cx('mk-rate-btn', !eff && 'is-pending'), "aria-label": rateLabel, "aria-haspopup": readOnly || rateReadonly ? undefined : 'dialog', "aria-expanded": dialog, "aria-disabled": readOnly || rateReadonly || undefined, disabled: disabled, onClick: openRate, children: _jsx(Icon, { name: "exchange" }) }) })), _jsxs("span", { className: "mk-sr", id: `${fid}-cur`, children: ["Em ", nameOf(cur)] })] }), conv && (_jsxs("span", { className: cx('hint mk-conv', conv.warn && 'is-warn'), id: `${fid}-conv`, children: [_jsx(Icon, { name: conv.warn ? 'alert' : 'info' }), conv.text] })), _jsx("span", { className: "mk-sr", "aria-live": "polite", children: spoken }), selector && (_jsxs(Popover, { anchor: wrap.current, open: listOpen, onClose: () => { setListOpen(false); curBtn.current?.focus(); }, label: "Escolher a moeda", className: "mk-cur-pop", children: [_jsxs("div", { className: "mk-cur-search", children: [_jsx(Icon, { name: "search" }), _jsx("input", { className: "input", placeholder: "Buscar moeda ou c\u00F3digo", "aria-label": "Buscar moeda ou c\u00F3digo", role: "combobox", "aria-expanded": "true", "aria-controls": `${fid}-list`, "aria-activedescendant": found[hi] ? `${fid}-o-${found[hi].value}` : undefined, value: query, onChange: (e) => { setQuery(e.target.value); setHi(0); }, onKeyDown: listKey })] }), found.length > 0 ? (_jsx("ul", { ref: list, className: "mk-cur-list", role: "listbox", id: `${fid}-list`, "aria-label": "Moedas", children: found.map((c, i) => (_jsxs("li", { id: `${fid}-o-${c.value}`, role: "option", "aria-selected": i === hi, className: cx(c.value === code && 'is-current'), onMouseDown: (e) => e.preventDefault(), onMouseEnter: () => setHi(i), onClick: () => choose(c), children: [_jsx("code", { children: c.value }), _jsx("span", { children: c.label }), _jsx("span", { className: "mk-cur-sym", children: c.symbol })] }, c.value))) })) : (_jsxs("div", { className: "mk-cur-empty", children: [_jsx(Icon, { name: "search" }), "Nenhuma moeda encontrada."] }))] })), !isDefault && (_jsx(RateDialog, { open: dialog, currency: cur, defaultCurrency: def, amount: value, rate: own?.rate ?? draft?.rate ?? saved?.rate ?? null, rateAt: own?.at ? brToIsoDateTime(own.at) : draft?.at ?? (saved?.rateDate ? brToIsoDateTime(saved.rateDate) : null), rateDate: rateDate, rateDecimals: rateDecimals, rateDisplayMin: rateDisplayMin, rateMax: rateMax, showSave: rateSave, saved: eff?.source === 'saved' || draft?.save, onCancel: (d) => { drafts.current.set(code, d); setDialog(false); rateBtn.current?.focus(); }, onConfirm: (r) => {
                    drafts.current.delete(code);
                    setDialog(false);
                    rateBtn.current?.focus();
                    let e;
                    if (r.save) {
                        setSavedRate(rateGroup, code, r.rate, r.rateDate);
                        setOwn(null);
                        e = { rate: r.rate, at: r.rateDate, source: 'saved' };
                    }
                    else {
                        setOwn({ rate: r.rate, at: r.rateDate });
                        e = { rate: r.rate, at: r.rateDate, source: 'own' };
                    }
                    onChange(value, detail(value, cur, e));
                } }))] }));
});
/** dd/mm/aaaa hh:mm[:ss] → aaaa-mm-ddTHH:MM:SS (o que o campo de data e hora do diálogo recebe). */
function brToIsoDateTime(s) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})(?::(\d{2}))?$/.exec(s);
    return m ? `${m[3]}-${m[2]}-${m[1]}T${m[4]}:${m[5]}:${m[6] ?? '00'}` : s.includes('T') ? s : null;
}

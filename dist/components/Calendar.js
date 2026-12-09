import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from 'react';
import { cx } from '../cx';
import { Button } from './Button';
import { Icon } from './Icon';
import { addDays, addMonths, diffDays, formatTime, inLimits, isoToBr, monthLong, monthShort, monthTitle, nowHms, pad2, parseIsoDate, parseTime, resolveLimit, toIsoDate, todayIso, weekStart, } from './datetime';
/**
 * Painel de calendário com cinco modos. Semana começando na segunda, título que alterna
 * dias → meses → anos, atalhos de data e de período, limites (min, max, maxRange) e
 * seletores de hora com segundos e AM/PM opcionais.
 *
 * Teclado: setas mudam o dia; Home/End vão ao início e ao fim da semana; PageUp/PageDown
 * mudam o mês (com Shift, o ano); H escolhe hoje (ou agora). Nos seletores de hora, setas
 * para cima e para baixo mudam o número.
 */
export function Calendar({ mode = 'date', value = '', onApply, onCancel, maxRange, seconds = false, ampm = false, defaultTime, presets = true, autoFocus, locale = 'pt-BR', className, ...limits }) {
    const min = resolveLimit(limits.min), max = resolveLimit(limits.max);
    const today = todayIso();
    const baseTime = parseTime(defaultTime) ?? { h: 0, m: 0, s: 0 };
    const [date, setDate] = useState(() => {
        const d = mode === 'datetime' ? value.slice(0, 10) : value;
        return (mode === 'date' || mode === 'datetime') && parseIsoDate(d) ? d : '';
    });
    const [time, setTime] = useState(() => (mode === 'time' ? parseTime(value) : mode === 'datetime' ? parseTime(value.slice(11)) : null) ?? baseTime);
    const [start, setStart] = useState(() => (mode === 'range' && parseIsoDate(value.split('/')[0]) ? value.split('/')[0] : ''));
    const [end, setEnd] = useState(() => (mode === 'range' && parseIsoDate(value.split('/')[1]) ? value.split('/')[1] : ''));
    const [hover, setHover] = useState('');
    const [preset, setPreset] = useState('');
    // `jump` remonta as grades para mostrar uma data escolhida por atalho.
    const [view, setView] = useState(() => {
        if (mode === 'month' && /^\d{4}-\d{2}$/.test(value))
            return `${value}-01`;
        return date || start || today;
    });
    const [jump, setJump] = useState(0);
    const root = useRef(null);
    useEffect(() => {
        if (autoFocus && mode === 'time')
            root.current?.querySelector('.mk-spin-input')?.focus();
    }, [autoFocus, mode]);
    function show(iso) { setView(iso); setJump((n) => n + 1); }
    /* ---------- dias ---------- */
    const lo = start && (end || hover) ? (start < (end || hover) ? start : end || hover) : start;
    const hi = start && (end || hover) ? (start < (end || hover) ? end || hover : start) : '';
    function dayState(iso) {
        let disabled = !inLimits(iso, min, max);
        if (mode === 'range' && maxRange && start && !end && Math.abs(diffDays(start, iso)) + 1 > maxRange)
            disabled = true;
        if (mode === 'range') {
            const band = !!hi && hi !== lo;
            return {
                sel: iso === start || iso === end,
                inRange: band && iso > lo && iso < hi,
                start: band && iso === lo,
                end: band && iso === hi,
                disabled,
            };
        }
        return { sel: iso === date, inRange: false, start: false, end: false, disabled };
    }
    function pickDay(iso) {
        if (mode === 'date') {
            onApply(iso);
            return;
        }
        if (mode === 'datetime') {
            setDate(iso);
            return;
        }
        setPreset('');
        if (!start || end) {
            setStart(iso);
            setEnd('');
        }
        else if (iso < start) {
            setEnd(start);
            setStart(iso);
        }
        else
            setEnd(iso);
        setHover('');
    }
    const presetList = [];
    if (presets && (mode === 'date' || mode === 'datetime')) {
        const items = [
            ['hoje', mode === 'datetime' ? 'Agora' : 'Hoje', today],
            ['ontem', 'Ontem', addDays(today, -1)],
            ['amanha', 'Amanhã', addDays(today, 1)],
            ['semana', 'Há uma semana', addDays(today, -7)],
            ['mes', 'Há um mês', addMonths(today, -1)],
            ['ano', 'Há um ano', addMonths(today, -12)],
        ];
        for (const [key, label, iso] of items)
            presetList.push({ key, label, start: iso, end: iso, disabled: !inLimits(iso, min, max) });
    }
    if (presets && mode === 'range') {
        const d = parseIsoDate(today);
        const y = d.getFullYear(), m = d.getMonth(), q = Math.floor(m / 3) * 3;
        const ws = weekStart(today);
        const monthRange = (yy, mm, n = 1) => [toIsoDate(new Date(yy, mm, 1)), toIsoDate(new Date(yy, mm + n, 0))];
        const items = [
            ['hoje', 'Hoje', [today, today]],
            ['semana', 'Esta semana', [ws, addDays(ws, 6)]],
            ['semana-passada', 'Semana passada', [addDays(ws, -7), addDays(ws, -1)]],
            ['mes', 'Este mês', monthRange(y, m)],
            ['mes-passado', 'Mês passado', monthRange(y, m - 1)],
            ['trimestre', 'Este trimestre', monthRange(y, q, 3)],
            ['trimestre-passado', 'Último trimestre', monthRange(y, q - 3, 3)],
            ['ano', 'Este ano', monthRange(y, 0, 12)],
            ['ano-passado', 'Ano passado', monthRange(y - 1, 0, 12)],
        ];
        for (const [key, label, [s0, e0]] of items) {
            // A parte do atalho que passa do limite é aparada (com max = hoje, "Este mês" vai até hoje).
            const s = min && s0 < min ? min : s0;
            const e = max && e0 > max ? max : e0;
            const disabled = s > e || (!!maxRange && diffDays(s, e) + 1 > maxRange);
            presetList.push({ key, label, start: s, end: e, disabled });
        }
    }
    function applyPreset(p) {
        if (p.disabled)
            return;
        if (mode === 'date') {
            onApply(p.start);
            return;
        }
        if (mode === 'datetime') {
            setDate(p.start);
            if (p.key === 'hoje')
                setTime(nowHms());
            show(p.start);
            return;
        }
        setStart(p.start);
        setEnd(p.end);
        setPreset(p.key);
        setHover('');
        show(p.start);
    }
    function onKey(e) {
        if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey
            && e.target.tagName !== 'INPUT' && (mode === 'date' || mode === 'datetime')) {
            e.preventDefault();
            const p = presetList.find((x) => x.key === 'hoje');
            if (p)
                applyPreset(p);
        }
    }
    /* ---------- confirmar ---------- */
    const hasApply = mode === 'range' || mode === 'time' || mode === 'datetime';
    const canApply = mode === 'range' ? !!(start && end) : mode === 'datetime' ? !!date : true;
    function apply() {
        if (!canApply)
            return;
        if (mode === 'range')
            onApply(`${start}/${end}`);
        else if (mode === 'time')
            onApply(formatTime(time, seconds));
        else
            onApply(`${date}T${formatTime(time, seconds)}`);
    }
    let status = null;
    if (mode === 'date')
        status = 'Selecione uma data';
    else if (mode === 'month')
        status = 'Selecione o mês';
    else if (mode === 'datetime')
        status = date ? `${isoToBr(date)} ${formatTime(time, seconds)}` : 'Selecione data e hora';
    else if (mode === 'range') {
        if (!start)
            status = _jsx("span", { className: "mk-calp-cue", children: "Selecione a data inicial" });
        else if (!end) {
            status = (_jsxs(_Fragment, { children: [_jsx("b", { children: isoToBr(start) }), _jsx("span", { className: "mk-calp-arrow", "aria-hidden": "true", children: "\u2192" }), _jsx("span", { className: "mk-calp-cue", children: "selecione a data final" })] }));
        }
        else {
            const n = diffDays(start, end) + 1;
            status = (_jsxs("button", { type: "button", className: "mk-calp-reset", onClick: () => { setStart(''); setEnd(''); setPreset(''); }, title: "Recome\u00E7ar a sele\u00E7\u00E3o", children: [_jsx("b", { children: start === end ? isoToBr(start) : `${isoToBr(start)} a ${isoToBr(end)}` }), _jsx("span", { className: "mk-calp-count", children: n === 1 ? '1 dia' : `${n} dias` })] }));
        }
    }
    const blocks = mode === 'range' ? [view, addMonths(view, 1)] : [view];
    return (_jsxs("div", { ref: root, className: cx('mk-calp', `mk-calp--${mode}`, className), onKeyDown: onKey, children: [presetList.length > 0 && (_jsx("div", { className: "mk-calp-chips", role: "group", "aria-label": "Atalhos", children: presetList.map((p, i) => (_jsxs("button", { type: "button", className: cx('mk-calp-chip', preset === p.key && 'is-on'), "aria-pressed": mode === 'range' ? preset === p.key : undefined, disabled: p.disabled, title: i === 0 && mode !== 'range' ? 'Atalho do teclado: H' : undefined, onClick: () => applyPreset(p), children: [p.label, i === 0 && mode !== 'range' && _jsx("kbd", { className: "mk-kbd", "aria-hidden": "true", children: "H" })] }, p.key))) })), _jsxs("div", { className: "mk-calp-main", children: [status && _jsx("div", { className: "mk-calp-status", "aria-live": "polite", children: status }), _jsxs("div", { className: "mk-calp-body", children: [mode !== 'time' && (_jsx("div", { className: cx('mk-calp-blocks', blocks.length > 1 && 'is-two'), children: blocks.map((b, i) => (_jsx(MonthBlock, { initial: b, monthMode: mode === 'month', selectedMonth: mode === 'month' ? value : '', today: today, min: min, max: max, locale: locale, dayState: dayState, onPickDay: pickDay, onPickMonth: onApply, onHover: mode === 'range' && start && !end ? setHover : undefined, autoFocus: !!autoFocus && i === 0 && jump === 0, className: i > 0 ? 'mk-calp-second' : undefined }, `${jump}-${i}`))) })), (mode === 'time' || mode === 'datetime') && (_jsx(TimeSpinners, { value: time, onChange: setTime, seconds: seconds, ampm: ampm }))] }), (onCancel || hasApply) && (_jsxs("div", { className: "mk-calp-foot", children: [onCancel && _jsx(Button, { variant: "ghost", size: "sm", icon: "xc", onClick: onCancel, children: "Cancelar" }), hasApply && _jsx(Button, { size: "sm", disabled: !canApply, onClick: apply, children: "Aplicar" })] }))] })] }));
}
function MonthBlock({ initial, monthMode, selectedMonth, today, min, max, locale, dayState, onPickDay, onPickMonth, onHover, autoFocus, className, }) {
    const [active, setActive] = useState(initial);
    const [view, setView] = useState(monthMode ? 'months' : 'days');
    const focusNext = useRef(autoFocus);
    const body = useRef(null);
    const titleId = useId();
    useEffect(() => {
        if (!focusNext.current)
            return;
        focusNext.current = false;
        body.current?.querySelector('[data-active="true"]')?.focus();
    }, [active, view]);
    const d = parseIsoDate(active);
    const y = d.getFullYear(), m = d.getMonth();
    const y0 = Math.floor(y / 12) * 12;
    const STEP = { days: 1, months: 12, years: 144 };
    const LABELS = {
        days: ['Mês anterior', 'Próximo mês'],
        months: ['Ano anterior', 'Próximo ano'],
        years: ['Anos anteriores', 'Próximos anos'],
    };
    const title = view === 'days' ? monthTitle(active, locale) : view === 'months' ? String(y) : `${y0} – ${y0 + 11}`;
    const titleAria = view === 'days' ? `${title}. Escolher o mês` : view === 'months' ? `${y}. Escolher o ano` : monthMode ? 'Voltar aos meses' : 'Voltar aos dias';
    function go(to, focus) {
        focusNext.current = focus;
        setActive(to);
    }
    function onGridKey(e) {
        let to;
        if (view === 'days') {
            switch (e.key) {
                case 'ArrowLeft':
                    to = addDays(active, -1);
                    break;
                case 'ArrowRight':
                    to = addDays(active, 1);
                    break;
                case 'ArrowUp':
                    to = addDays(active, -7);
                    break;
                case 'ArrowDown':
                    to = addDays(active, 7);
                    break;
                case 'Home':
                    to = weekStart(active);
                    break;
                case 'End':
                    to = addDays(weekStart(active), 6);
                    break;
                case 'PageUp':
                    to = addMonths(active, e.shiftKey ? -12 : -1);
                    break;
                case 'PageDown':
                    to = addMonths(active, e.shiftKey ? 12 : 1);
                    break;
            }
        }
        else {
            const unit = view === 'months' ? 1 : 12;
            switch (e.key) {
                case 'ArrowLeft':
                    to = addMonths(active, -unit);
                    break;
                case 'ArrowRight':
                    to = addMonths(active, unit);
                    break;
                case 'ArrowUp':
                    to = addMonths(active, -unit * 3);
                    break;
                case 'ArrowDown':
                    to = addMonths(active, unit * 3);
                    break;
                case 'PageUp':
                    to = addMonths(active, -unit * 12);
                    break;
                case 'PageDown':
                    to = addMonths(active, unit * 12);
                    break;
            }
        }
        if (!to)
            return;
        e.preventDefault();
        go(to, true);
    }
    const monthDisabled = (yy, mm) => {
        if (!monthMode)
            return false;
        const s = toIsoDate(new Date(yy, mm, 1)), e = toIsoDate(new Date(yy, mm + 1, 0));
        return (!!min && e < min) || (!!max && s > max);
    };
    let content;
    if (view === 'days') {
        const first = new Date(y, m, 1);
        const start = new Date(y, m, 1 - ((first.getDay() + 6) % 7));
        const days = Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
        // 5/1/2026 é segunda-feira: daí saem os nomes dos dias, de segunda a domingo.
        const wd = Array.from({ length: 7 }, (_, i) => new Date(2026, 0, 5 + i));
        const short = new Intl.DateTimeFormat(locale, { weekday: 'short' });
        const long = new Intl.DateTimeFormat(locale, { weekday: 'long' });
        const dayLabel = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' });
        content = (_jsxs("table", { className: "mk-cal-grid", role: "grid", "aria-labelledby": titleId, onKeyDown: onGridKey, onMouseLeave: () => onHover?.(''), children: [_jsx("thead", { children: _jsx("tr", { children: wd.map((w) => {
                            const s = short.format(w).replace('.', '');
                            return _jsx("th", { scope: "col", abbr: long.format(w), children: s.charAt(0).toUpperCase() + s.slice(1, 3) }, w.getDay());
                        }) }) }), _jsx("tbody", { children: Array.from({ length: 6 }, (_, w) => (_jsx("tr", { children: days.slice(w * 7, w * 7 + 7).map((day) => {
                            const iso = toIsoDate(day);
                            const out = day.getMonth() !== m;
                            const st = dayState(iso);
                            // A faixa do período só pinta os dias do próprio mês (com dois meses lado a lado, o vizinho já mostra o resto).
                            if (out) {
                                st.inRange = false;
                                st.start = false;
                                st.end = false;
                            }
                            return (_jsx("td", { className: cx(st.inRange && 'in-range', st.start && 'range-start', st.end && 'range-end'), "aria-selected": st.sel, children: _jsx("button", { type: "button", className: cx('mk-cal-day', out && 'is-out', iso === today && 'is-today', st.sel && 'is-sel'), "data-active": iso === active, tabIndex: iso === active ? 0 : -1, disabled: st.disabled, "aria-disabled": st.disabled || undefined, "aria-label": dayLabel.format(day), "aria-current": iso === today ? 'date' : undefined, onClick: () => { setActive(iso); onPickDay(iso); }, onMouseEnter: () => onHover?.(iso), onFocus: () => onHover?.(iso), children: day.getDate() }) }, iso));
                        }) }, w))) })] }));
    }
    else if (view === 'months') {
        const nowYm = today.slice(0, 7);
        content = (_jsx("div", { className: "mk-cal-cells", role: "group", "aria-labelledby": titleId, onKeyDown: onGridKey, children: Array.from({ length: 12 }, (_, i) => {
                const ym = `${y}-${pad2(i + 1)}`;
                const sel = monthMode ? ym === selectedMonth : i === m;
                return (_jsx("button", { type: "button", className: cx('mk-cal-cell', sel && 'is-sel', ym === nowYm && 'is-today'), "data-active": i === m, tabIndex: i === m ? 0 : -1, "aria-pressed": sel, "aria-label": `${monthLong(i, locale)} ${y}`, "aria-current": ym === nowYm ? 'date' : undefined, disabled: monthDisabled(y, i), onClick: () => {
                        const last = new Date(y, i + 1, 0).getDate();
                        const to = toIsoDate(new Date(y, i, Math.min(d.getDate(), last)));
                        if (monthMode) {
                            setActive(to);
                            onPickMonth(ym);
                            return;
                        }
                        focusNext.current = true;
                        setActive(to);
                        setView('days');
                    }, children: monthShort(i, locale) }, i));
            }) }));
    }
    else {
        const nowY = +today.slice(0, 4);
        content = (_jsx("div", { className: "mk-cal-cells", role: "group", "aria-labelledby": titleId, onKeyDown: onGridKey, children: Array.from({ length: 12 }, (_, i) => {
                const yy = y0 + i;
                return (_jsx("button", { type: "button", className: cx('mk-cal-cell', yy === y && 'is-sel', yy === nowY && 'is-today'), "data-active": yy === y, tabIndex: yy === y ? 0 : -1, "aria-pressed": yy === y, "aria-current": yy === nowY ? 'date' : undefined, onClick: () => {
                        const last = new Date(yy, m + 1, 0).getDate();
                        focusNext.current = true;
                        setActive(toIsoDate(new Date(yy, m, Math.min(d.getDate(), last))));
                        setView('months');
                    }, children: yy }, yy));
            }) }));
    }
    return (_jsxs("div", { className: cx('mk-cal-block', className), children: [_jsxs("div", { className: "mk-cal-head", children: [_jsx("button", { type: "button", className: "mk-cal-nav", "aria-label": LABELS[view][0], onClick: () => go(addMonths(active, -STEP[view]), false), children: _jsx(Icon, { name: "chevl" }) }), _jsxs("button", { type: "button", className: "mk-cal-title", id: titleId, "aria-live": "polite", "aria-label": titleAria, onClick: () => setView(view === 'days' ? 'months' : view === 'months' ? 'years' : monthMode ? 'months' : 'days'), children: [title, _jsx(Icon, { name: "chevd" })] }), _jsx("button", { type: "button", className: "mk-cal-nav", "aria-label": LABELS[view][1], onClick: () => go(addMonths(active, STEP[view]), false), children: _jsx(Icon, { name: "chevr" }) })] }), _jsx("div", { ref: body, children: content })] }));
}
function TimeSpinners({ value, onChange, seconds, ampm }) {
    const pm = value.h >= 12;
    const h12 = value.h % 12 || 12;
    return (_jsxs("div", { className: cx('mk-time', seconds && 'has-seconds'), role: "group", "aria-label": "Hora", children: [_jsx(Spinner, { label: "Hora", short: "Hora", value: ampm ? h12 : value.h, min: ampm ? 1 : 0, max: ampm ? 12 : 23, onChange: (v) => onChange({ ...value, h: ampm ? (v % 12) + (pm ? 12 : 0) : v }) }), _jsx("span", { className: "mk-time-sep", "aria-hidden": "true", children: ":" }), _jsx(Spinner, { label: "Minuto", short: "Min", value: value.m, min: 0, max: 59, onChange: (v) => onChange({ ...value, m: v }) }), seconds && (_jsxs(_Fragment, { children: [_jsx("span", { className: "mk-time-sep", "aria-hidden": "true", children: ":" }), _jsx(Spinner, { label: "Segundo", short: "Seg", value: value.s, min: 0, max: 59, onChange: (v) => onChange({ ...value, s: v }) })] })), ampm && (_jsxs("div", { className: "mk-ampm", role: "group", "aria-label": "AM ou PM", children: [_jsx("button", { type: "button", "aria-pressed": !pm, onClick: () => pm && onChange({ ...value, h: value.h - 12 }), children: "AM" }), _jsx("button", { type: "button", "aria-pressed": pm, onClick: () => !pm && onChange({ ...value, h: value.h + 12 }), children: "PM" })] }))] }));
}
/** Um seletor (hora, minuto ou segundo): setas acima e abaixo, digitação direta e volta ao início ao passar do fim. */
function Spinner({ label, short, value, min, max, onChange }) {
    const id = useId();
    const [draft, setDraft] = useState(null);
    const wrap = (v) => (v > max ? min : v < min ? max : v);
    const commit = () => {
        if (draft === null)
            return;
        const n = parseInt(draft, 10);
        if (!Number.isNaN(n))
            onChange(Math.min(max, Math.max(min, n)));
        setDraft(null);
    };
    return (_jsxs("div", { className: "mk-spin", children: [_jsx("span", { className: "mk-spin-label", id: id, children: short }), _jsx("button", { type: "button", className: "mk-spin-btn", tabIndex: -1, "aria-label": `Aumentar ${label.toLowerCase()}`, onClick: () => onChange(wrap(value + 1)), children: _jsx(Icon, { name: "chevu" }) }), _jsx("input", { className: "mk-spin-input", role: "spinbutton", inputMode: "numeric", "aria-label": label, "aria-valuenow": value, "aria-valuemin": min, "aria-valuemax": max, maxLength: 2, value: draft ?? pad2(value), onFocus: (e) => e.target.select(), onChange: (e) => setDraft(e.target.value.replace(/\D/g, '').slice(-2)), onBlur: commit, onKeyDown: (e) => {
                    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                        e.preventDefault();
                        setDraft(null);
                        onChange(wrap(value + (e.key === 'ArrowUp' ? 1 : -1)));
                    }
                    else if (e.key === 'Enter')
                        commit();
                } }), _jsx("button", { type: "button", className: "mk-spin-btn", tabIndex: -1, "aria-label": `Diminuir ${label.toLowerCase()}`, onClick: () => onChange(wrap(value - 1)), children: _jsx(Icon, { name: "chevd" }) })] }));
}

import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useEffect, useId, useLayoutEffect, useRef, useState, } from 'react';
import { cx } from '../cx';
import { FieldShell } from './Field';
import { Icon } from './Icon';
import { Popover } from './DataGrid/Popover';
import { Calendar } from './Calendar';
import { applyMask, caretAfterDigits, formatTime, inLimits, maskPattern, maskPlaceholder, nowHms, overwrite, parseTime, resolveLimit, textToValue, todayIso, validateText, validateValue, valueToText, } from './datetime';
const MODE = { date: 'date', time: 'time', datetime: 'datetime', month: 'month', period: 'range' };
/**
 * Campo de data e hora com máscara de digitação. O texto é sempre editável e o calendário
 * abre só pelo ícone (ou Alt+seta para baixo). H preenche hoje / agora (date, datetime).
 * A validação (data real, ano bissexto, min, max, teto do período) aparece a partir do
 * primeiro blur. Com o campo completo, digitar ou apagar sobrescreve só o dígito sob o
 * cursor, sem deslocar os outros segmentos.
 */
export const DateTimeInput = forwardRef(function DateTimeInput({ type: kind = 'date', label, hint, error, success, id, className, fieldClassName, value, onChange, min, max, maxRange, seconds = false, ampm = false, defaultTime, context, clearable, calendar = true, presets = true, size = 'md', locale = 'pt-BR', disabled, readOnly, placeholder, onBlur, onKeyDown, ...rest }, ref) {
    const auto = useId();
    const fid = id ?? auto;
    const hasTime = kind === 'time' || kind === 'datetime';
    const twelve = ampm && hasTime;
    const pattern = maskPattern(kind, seconds);
    const limits = { min, max, maxRange };
    const [text, setText] = useState(() => valueToText(kind, value, { seconds, ampm: twelve }).text);
    const [meridiem, setMeridiem] = useState(() => valueToText(kind, value, { seconds, ampm: twelve }).meridiem);
    const [touched, setTouched] = useState(false);
    const [open, setOpen] = useState(false);
    const [opens, setOpens] = useState(0);
    const input = useRef(null);
    const wrap = useRef(null);
    const pop = useRef(null);
    const btn = useRef(null);
    const caret = useRef(null);
    const opts = (mer) => ({ seconds, ampm: twelve, meridiem: mer });
    const accept = (t, mer) => {
        const v = textToValue(kind, t, opts(mer));
        return v && !validateValue(kind, v, limits) ? v : '';
    };
    const display = (t, mer) => (twelve && t.length === pattern.length ? `${t} ${mer}` : t);
    // Valor mudou por fora: reescreve o texto (sem apagar o que ainda está sendo digitado).
    useEffect(() => {
        if (accept(text, meridiem) === value)
            return;
        const r = valueToText(kind, value, opts(meridiem));
        setText(r.text);
        setMeridiem(r.meridiem);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);
    // Preenchimento por contexto: uma vez, só com o campo vazio.
    useEffect(() => {
        if (!context || value || text)
            return;
        const today = todayIso();
        const t = context === 'cadastro' ? formatTime(nowHms(), seconds) : formatTime(parseTime(defaultTime) ?? { h: 0, m: 0, s: 0 }, seconds);
        const v = { date: today, month: today.slice(0, 7), time: t, datetime: `${today}T${t}`, period: `${today}/${today}` }[kind];
        if (!validateValue(kind, v, limits))
            set(v);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    useLayoutEffect(() => {
        if (caret.current === null || !input.current)
            return;
        input.current.setSelectionRange(caret.current, caret.current);
        caret.current = null;
    });
    function emit(t, mer) {
        const v = accept(t, mer);
        const message = validateText(kind, t, { ...opts(mer), ...limits });
        onChange(v, { text: display(t, mer), valid: !t || !!v, message });
    }
    /** Define o campo a partir de um valor canônico (calendário, H, contexto). */
    function set(v) {
        const r = valueToText(kind, v, opts(meridiem));
        setText(r.text);
        setMeridiem(r.meridiem);
        onChange(v, { text: display(r.text, r.meridiem), valid: true });
    }
    function onType(raw, selStart) {
        let mer = meridiem;
        // Texto colado com AM/PM no fim ("09:30 PM").
        const suffix = /([ap])\.?\s*m?\.?\s*$/i.exec(raw.trim());
        if (twelve && suffix)
            mer = suffix[1].toUpperCase() === 'P' ? 'PM' : 'AM';
        const digits = raw.replace(/\D/g, '');
        const t = applyMask(digits, pattern);
        caret.current = caretAfterDigits(t, raw.slice(0, selStart).replace(/\D/g, '').length);
        setText(t);
        setMeridiem(mer);
        emit(t, mer);
    }
    function key(e) {
        onKeyDown?.(e);
        if (e.defaultPrevented || readOnly || disabled)
            return;
        const plain = !e.ctrlKey && !e.metaKey && !e.altKey;
        if (plain && (e.key === 'h' || e.key === 'H') && (kind === 'date' || kind === 'datetime')) {
            e.preventDefault();
            const today = todayIso();
            if (!inLimits(today, resolveLimit(min), resolveLimit(max)))
                return;
            set(kind === 'date' ? today : `${today}T${formatTime(nowHms(), seconds)}`);
            return;
        }
        if (plain && twelve && /^[ap]$/i.test(e.key)) {
            e.preventDefault();
            const mer = e.key.toLowerCase() === 'p' ? 'PM' : 'AM';
            setMeridiem(mer);
            emit(text, mer);
            return;
        }
        if (e.altKey && e.key === 'ArrowDown' && calendar) {
            e.preventDefault();
            show();
            return;
        }
        // Sobrescrita: campo no comprimento total da máscara (ou com dígito pendente).
        if (plain && text.length === pattern.length && (/^\d$/.test(e.key) || e.key === 'Backspace' || e.key === 'Delete')) {
            const el = e.currentTarget;
            const s = Math.min(el.selectionStart ?? 0, pattern.length), en = Math.min(el.selectionEnd ?? 0, pattern.length);
            const r = overwrite(text, pattern, s, en, e.key);
            if (!r)
                return;
            e.preventDefault();
            const t = /\d/.test(r.text) ? r.text : '';
            caret.current = t ? r.caret : 0;
            setText(t);
            emit(t, meridiem);
        }
    }
    function show() {
        if (disabled || readOnly)
            return;
        setOpens((n) => n + 1);
        setOpen(true);
    }
    function close(focusInput) {
        setOpen(false);
        if (focusInput)
            input.current?.focus();
    }
    // Tab saindo do painel fecha e devolve o foco ao campo (Shift+Tab) ou ao botão (Tab).
    function onPopKey(e) {
        if (e.key !== 'Tab')
            return;
        const items = Array.from(pop.current?.querySelectorAll('button:not([disabled]):not([tabindex="-1"]),input') ?? [])
            .filter((el) => el.tabIndex >= 0);
        const i = items.indexOf(document.activeElement);
        if ((e.shiftKey && i === 0) || (!e.shiftKey && i === items.length - 1)) {
            e.preventDefault();
            setOpen(false);
            (e.shiftKey ? input.current : btn.current)?.focus();
        }
    }
    const message = validateText(kind, text, { ...opts(meridiem), ...limits });
    const err = error || (touched ? message : undefined);
    const shown = display(text, meridiem);
    const buttons = (calendar ? 1 : 0) + (clearable && shown && !disabled && !readOnly ? 1 : 0);
    return (_jsxs(FieldShell, { id: fid, label: label, hint: hint, error: err, success: err ? undefined : success, className: fieldClassName, children: [_jsxs("div", { className: cx('mk-dt', `mk-sz-${size}`, buttons > 0 && `mk-adorn-${buttons}`), ref: wrap, children: [_jsx("input", { ref: (el) => {
                            input.current = el;
                            if (typeof ref === 'function')
                                ref(el);
                            else if (ref)
                                ref.current = el;
                        }, id: fid, type: "text", className: cx('input', err ? 'is-error' : success ? 'is-ok' : undefined, className), inputMode: "numeric", autoComplete: "off", spellCheck: false, placeholder: placeholder ?? maskPlaceholder(kind, seconds, twelve), value: shown, disabled: disabled, readOnly: readOnly, "aria-invalid": err ? true : undefined, "aria-describedby": err || success || hint ? `${fid}-hint` : undefined, onChange: (e) => onType(e.target.value, e.target.selectionStart ?? e.target.value.length), onKeyDown: key, onBlur: (e) => { setTouched(true); onBlur?.(e); }, ...rest }), _jsxs("div", { className: "mk-adorn", children: [clearable && shown && !disabled && !readOnly && (_jsx("button", { type: "button", className: "mk-adorn-btn", "aria-label": "Limpar", title: "Limpar", onClick: () => { setText(''); emit('', meridiem); input.current?.focus(); }, children: _jsx(Icon, { name: "x" }) })), calendar && (_jsx("button", { ref: btn, type: "button", className: "mk-adorn-btn", "aria-label": kind === 'time' ? 'Abrir seletor de hora' : 'Abrir calendário', title: kind === 'time' ? 'Abrir seletor de hora' : 'Abrir calendário', "aria-haspopup": "dialog", "aria-expanded": open, disabled: disabled, "aria-disabled": readOnly || undefined, onClick: () => (open ? close(true) : show()), children: _jsx(Icon, { name: kind === 'time' ? 'clock' : 'calendar' }) }))] })] }), calendar && (_jsx(Popover, { anchor: wrap.current, open: open, onClose: () => close(!!pop.current?.contains(document.activeElement)), role: "dialog", label: kind === 'time' ? 'Seletor de hora' : 'Calendário', autoFocus: false, className: "mk-calp-pop", children: _jsx("div", { ref: pop, onKeyDown: onPopKey, children: _jsx(Calendar, { mode: MODE[kind], value: accept(text, meridiem), min: min, max: max, maxRange: maxRange, seconds: seconds, ampm: twelve, defaultTime: defaultTime, presets: presets, locale: locale, autoFocus: true, onApply: (v) => { set(v); setTouched(true); close(true); }, onCancel: () => close(true) }, opens) }) }))] }));
});

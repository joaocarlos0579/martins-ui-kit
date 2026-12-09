import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { forwardRef, useId, useRef, useState, } from 'react';
import { cx } from '../cx';
import { FieldShell } from './Field';
import { Icon } from './Icon';
import { useControlled } from './controlled';
const describedBy = (id, p) => p.error || p.success || p.hint ? `${id}-hint` : undefined;
/** Nota de 0 a 4: tamanho, minúscula + maiúscula, número e símbolo. */
export function passwordScore(v) {
    if (!v)
        return 0;
    let s = 0;
    if (v.length >= 8)
        s++;
    if (/[a-z]/.test(v) && /[A-Z]/.test(v))
        s++;
    if (/\d/.test(v))
        s++;
    if (/[^A-Za-z0-9]/.test(v))
        s++;
    return Math.max(1, s);
}
const SCORE = ['', 'Fraca', 'Razoável', 'Boa', 'Forte'];
/** Campo de senha com o botão mostrar/ocultar (`type="password"`). */
export const PasswordInput = forwardRef(function PasswordInput({ label, hint, error, success, strength, id, className, fieldClassName, value, defaultValue, onChange, ...rest }, ref) {
    const auto = useId();
    const fid = id ?? auto;
    const [show, setShow] = useState(false);
    const [text, setText] = useState(String(value ?? defaultValue ?? ''));
    const current = value !== undefined ? String(value) : text;
    const score = passwordScore(current);
    return (_jsxs(FieldShell, { id: fid, label: label, hint: hint, error: error, success: success, className: fieldClassName, children: [_jsxs("div", { className: "mk-dt mk-adorn-1", children: [_jsx("input", { ref: ref, id: fid, type: show ? 'text' : 'password', className: cx('input', error ? 'is-error' : success ? 'is-ok' : undefined, className), "aria-invalid": error ? true : undefined, "aria-describedby": describedBy(fid, { error, success, hint }), autoComplete: "current-password", value: value, defaultValue: defaultValue, onChange: (e) => { setText(e.target.value); onChange?.(e); }, ...rest }), _jsx("span", { className: "mk-adorn", children: _jsx("button", { type: "button", className: "mk-adorn-btn", "aria-label": show ? 'Ocultar senha' : 'Mostrar senha', title: show ? 'Ocultar senha' : 'Mostrar senha', "aria-pressed": show, "aria-controls": fid, disabled: rest.disabled, onClick: () => setShow((s) => !s), children: _jsx(Icon, { name: show ? 'eyeOff' : 'eye' }) }) })] }), strength && current && (_jsxs("div", { className: `mk-pwd mk-pwd-${score}`, "aria-live": "polite", children: [_jsx("span", { className: "mk-pwd-bars", "aria-hidden": true, children: [1, 2, 3, 4].map((n) => _jsx("i", { className: n <= score ? 'on' : undefined }, n)) }), _jsxs("span", { className: "mk-pwd-txt", children: ["Senha ", SCORE[score].toLowerCase()] })] }))] }));
});
/** Busca (`type="search"`): lupa à esquerda, botão limpar à direita, Enter busca e Esc limpa. */
export const SearchInput = forwardRef(function SearchInput({ label, hint, error, success, id, className, fieldClassName, value, defaultValue = '', onValueChange, onSearch, onKeyDown, ...rest }, ref) {
    const auto = useId();
    const fid = id ?? auto;
    const [v, setV] = useControlled(value, defaultValue, onValueChange);
    const inner = useRef(null);
    return (_jsx(FieldShell, { id: fid, label: label, hint: hint, error: error, success: success, className: fieldClassName, children: _jsxs("div", { className: cx('input-wrap mk-dt', v && 'mk-adorn-1'), children: [_jsx(Icon, { name: "search" }), _jsx("input", { ref: (el) => { inner.current = el; if (typeof ref === 'function')
                        ref(el);
                    else if (ref)
                        ref.current = el; }, id: fid, type: "search", role: "searchbox", className: cx('input mk-search', className), "aria-describedby": describedBy(fid, { error, success, hint }), value: v, onChange: (e) => setV(e.target.value), onKeyDown: (e) => {
                        onKeyDown?.(e);
                        if (e.key === 'Enter')
                            onSearch?.(v);
                        if (e.key === 'Escape' && v) {
                            e.preventDefault();
                            setV('');
                        }
                    }, ...rest }), v && (_jsx("span", { className: "mk-adorn", children: _jsx("button", { type: "button", className: "mk-adorn-btn", "aria-label": "Limpar busca", title: "Limpar busca", onClick: () => { setV(''); inner.current?.focus(); }, children: _jsx(Icon, { name: "x" }) }) }))] }) }));
});
const HEX = /^#[0-9a-f]{6}$/i;
function normHex(t) {
    let s = t.trim().replace(/^#?/, '#');
    if (/^#[0-9a-f]{3}$/i.test(s))
        s = '#' + s.slice(1).split('').map((c) => c + c).join('');
    return HEX.test(s) ? s.toUpperCase() : null;
}
/** Cor (`type="color"`): amostra que abre o seletor do sistema, código hexadecimal editável e amostras sugeridas. */
export function ColorInput({ label, hint, error, success, fieldClassName, value, defaultValue = '#2478B5', onChange, presets, id, disabled, name }) {
    const auto = useId();
    const fid = id ?? auto;
    const [v, setV] = useControlled(value, defaultValue, onChange);
    const [draft, setDraft] = useState(null);
    const bad = draft !== null && !normHex(draft);
    const err = error ?? (bad ? 'Use o formato #RRGGBB.' : undefined);
    return (_jsxs(FieldShell, { id: fid, label: label, hint: hint, error: err, success: success, className: fieldClassName, children: [_jsxs("div", { className: "mk-color", children: [_jsx("label", { className: "mk-color-sw", style: { '--swatch': v }, title: "Escolher cor", children: _jsx("input", { type: "color", value: v.toLowerCase(), disabled: disabled, "aria-label": "Escolher cor", onChange: (e) => { setDraft(null); setV(e.target.value.toUpperCase()); } }) }), _jsx("input", { id: fid, className: cx('input', bad && 'is-error'), value: draft ?? v, disabled: disabled, maxLength: 7, spellCheck: false, "aria-invalid": bad || undefined, "aria-describedby": describedBy(fid, { error: err, success, hint }), onChange: (e) => { setDraft(e.target.value); const h = normHex(e.target.value); if (h)
                            setV(h); }, onBlur: () => { if (draft !== null && normHex(draft))
                            setDraft(null); } }), name && _jsx("input", { type: "hidden", name: name, value: v })] }), presets && presets.length > 0 && (_jsx("div", { className: "mk-color-presets", role: "group", "aria-label": "Cores sugeridas", children: presets.map((p) => (_jsx("button", { type: "button", className: cx('mk-color-pre', p.toUpperCase() === v.toUpperCase() && 'on'), style: { '--swatch': p }, "aria-label": p, title: p, "aria-pressed": p.toUpperCase() === v.toUpperCase(), disabled: disabled, onClick: () => { setDraft(null); setV(p.toUpperCase()); } }, p))) }))] }));
}
export function formatBytes(n) {
    if (n < 1024)
        return `${n} B`;
    if (n < 1024 * 1024)
        return `${(n / 1024).toFixed(1).replace('.', ',')} KB`;
    return `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
}
function accepts(file, accept) {
    if (!accept)
        return true;
    const name = file.name.toLowerCase();
    return accept.split(',').map((a) => a.trim().toLowerCase()).some((a) => a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? file.type.startsWith(a.slice(0, -1)) : file.type === a);
}
/** Envio de arquivos (`type="file"`): área de arrastar e soltar, lista com tamanho, remover e validação de tipo e tamanho. */
export function FileUpload({ label, hint, error, success, fieldClassName, accept, multiple, maxSize, maxFiles, value, defaultValue = [], onChange, disabled, name, id, prompt, }) {
    const auto = useId();
    const fid = id ?? auto;
    const [files, setFiles] = useControlled(value, defaultValue, onChange);
    const [over, setOver] = useState(false);
    const [rejected, setRejected] = useState([]);
    const input = useRef(null);
    function add(list) {
        if (!list)
            return;
        const bad = [];
        const ok = [];
        Array.from(list).forEach((f) => {
            if (!accepts(f, accept))
                bad.push(`${f.name}: tipo não aceito.`);
            else if (maxSize && f.size > maxSize)
                bad.push(`${f.name}: maior que ${formatBytes(maxSize)}.`);
            else
                ok.push(f);
        });
        let next = multiple ? [...files, ...ok] : ok.slice(0, 1);
        if (maxFiles && next.length > maxFiles) {
            bad.push(`Máximo de ${maxFiles} arquivo${maxFiles > 1 ? 's' : ''}.`);
            next = next.slice(0, maxFiles);
        }
        setRejected(bad);
        if (ok.length)
            setFiles(next);
        if (input.current)
            input.current.value = '';
    }
    function onDrop(e) {
        e.preventDefault();
        setOver(false);
        if (!disabled)
            add(e.dataTransfer.files);
    }
    const err = error ?? (rejected.length ? rejected.join(' ') : undefined);
    const limits = [accept && `Tipos: ${accept}`, maxSize && `até ${formatBytes(maxSize)} por arquivo`, maxFiles && multiple && `máximo ${maxFiles}`].filter(Boolean).join(' · ');
    return (_jsxs(FieldShell, { id: fid, label: label, hint: hint ?? (limits || undefined), error: err, success: success, className: fieldClassName, children: [_jsxs("label", { className: cx('mk-drop', over && 'is-over', disabled && 'is-disabled', !!err && 'is-error'), onDragOver: (e) => { e.preventDefault(); if (!disabled)
                    setOver(true); }, onDragLeave: () => setOver(false), onDrop: onDrop, children: [_jsx("input", { ref: input, id: fid, type: "file", className: "mk-sr", accept: accept, multiple: multiple, disabled: disabled, name: name, "aria-describedby": describedBy(fid, { error: err, success, hint: hint ?? limits }), onChange: (e) => add(e.target.files) }), _jsx("span", { className: "mk-drop-ico", children: _jsx(Icon, { name: "upload" }) }), _jsx("span", { children: prompt ?? _jsxs(_Fragment, { children: [_jsx("b", { children: "Clique para escolher" }), " ou arraste ", multiple ? 'os arquivos' : 'o arquivo', " at\u00E9 aqui"] }) })] }), files.length > 0 && (_jsx("ul", { className: "mk-files", "aria-label": "Arquivos escolhidos", children: files.map((f, i) => (_jsxs("li", { children: [_jsx(Icon, { name: "file" }), _jsx("span", { className: "mk-files-name", title: f.name, children: f.name }), _jsx("span", { className: "mk-files-size", children: formatBytes(f.size) }), _jsx("button", { type: "button", className: "mk-adorn-btn", "aria-label": `Remover ${f.name}`, title: "Remover", disabled: disabled, onClick: () => setFiles(files.filter((_, j) => j !== i)), children: _jsx(Icon, { name: "x" }) })] }, `${f.name}-${i}`))) }))] }));
}
/** Etiquetas digitadas: Enter, vírgula ou Tab adicionam; Backspace no campo vazio remove a última; sem repetidas. */
export function TagInput({ label, hint, error, success, fieldClassName, value, defaultValue = [], onChange, placeholder = 'Digite e tecle Enter', max, validate, disabled, id, }) {
    const auto = useId();
    const fid = id ?? auto;
    const [tags, setTags] = useControlled(value, defaultValue, onChange);
    const [text, setText] = useState('');
    const [msg, setMsg] = useState();
    const full = max !== undefined && tags.length >= max;
    function commit() {
        const t = text.trim().replace(/,$/, '').trim();
        if (!t)
            return false;
        if (tags.some((x) => x.toLowerCase() === t.toLowerCase())) {
            setMsg(`"${t}" já está na lista.`);
            return true;
        }
        if (full) {
            setMsg(`Máximo de ${max} etiquetas.`);
            return true;
        }
        const bad = validate?.(t);
        if (bad) {
            setMsg(bad);
            return true;
        }
        setTags([...tags, t]);
        setText('');
        setMsg(undefined);
        return true;
    }
    function onKey(e) {
        if (e.key === 'Enter' || e.key === ',' || (e.key === 'Tab' && text.trim())) {
            if (commit())
                e.preventDefault();
        }
        else if (e.key === 'Backspace' && !text && tags.length) {
            setTags(tags.slice(0, -1));
        }
    }
    const err = error ?? msg;
    return (_jsx(FieldShell, { id: fid, label: label, hint: hint, error: err, success: success, className: fieldClassName, children: _jsxs("div", { className: cx('mk-tags input', !!err && 'is-error', disabled && 'is-disabled'), onClick: (e) => e.currentTarget.querySelector('input')?.focus(), children: [tags.map((t) => (_jsxs("span", { className: "mk-tag", children: [t, _jsx("button", { type: "button", "aria-label": `Remover ${t}`, disabled: disabled, onClick: () => setTags(tags.filter((x) => x !== t)), children: _jsx(Icon, { name: "x" }) })] }, t))), _jsx("input", { id: fid, value: text, disabled: disabled, placeholder: tags.length ? '' : placeholder, "aria-invalid": err ? true : undefined, "aria-describedby": describedBy(fid, { error: err, success, hint }), onChange: (e) => { setText(e.target.value); setMsg(undefined); }, onKeyDown: onKey, onBlur: commit })] }) }));
}

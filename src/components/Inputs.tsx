import {
  forwardRef, useId, useRef, useState, type DragEvent, type InputHTMLAttributes, type KeyboardEvent, type ReactNode, type CSSProperties,
} from 'react';
import { cx } from '../cx';
import { FieldShell, type FieldCommon } from './Field';
import { Icon } from './Icon';
import { useControlled } from './controlled';

const describedBy = (id: string, p: { error?: ReactNode; success?: ReactNode; hint?: ReactNode }) =>
  p.error || p.success || p.hint ? `${id}-hint` : undefined;

/* ---------------- Senha ---------------- */

export interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'>, FieldCommon {
  /** Mostra a barra de força da senha abaixo do campo. */
  strength?: boolean;
}

/** Nota de 0 a 4: tamanho, minúscula + maiúscula, número e símbolo. */
export function passwordScore(v: string): 0 | 1 | 2 | 3 | 4 {
  if (!v) return 0;
  let s = 0;
  if (v.length >= 8) s++;
  if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++;
  if (/\d/.test(v)) s++;
  if (/[^A-Za-z0-9]/.test(v)) s++;
  return Math.max(1, s) as 1 | 2 | 3 | 4;
}
const SCORE = ['', 'Fraca', 'Razoável', 'Boa', 'Forte'];

/** Campo de senha com o botão mostrar/ocultar (`type="password"`). */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { label, hint, error, success, strength, id, className, fieldClassName, value, defaultValue, onChange, ...rest }, ref,
) {
  const auto = useId();
  const fid = id ?? auto;
  const [show, setShow] = useState(false);
  const [text, setText] = useState(String(value ?? defaultValue ?? ''));
  const current = value !== undefined ? String(value) : text;
  const score = passwordScore(current);
  return (
    <FieldShell id={fid} label={label} hint={hint} error={error} success={success} className={fieldClassName}>
      <div className="mk-dt mk-adorn-1">
        <input
          ref={ref}
          id={fid}
          type={show ? 'text' : 'password'}
          className={cx('input', error ? 'is-error' : success ? 'is-ok' : undefined, className)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(fid, { error, success, hint })}
          autoComplete="current-password"
          value={value}
          defaultValue={defaultValue}
          onChange={(e) => { setText(e.target.value); onChange?.(e); }}
          {...rest}
        />
        <span className="mk-adorn">
          <button
            type="button"
            className="mk-adorn-btn"
            aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}
            title={show ? 'Ocultar senha' : 'Mostrar senha'}
            aria-pressed={show}
            aria-controls={fid}
            disabled={rest.disabled}
            onClick={() => setShow((s) => !s)}
          >
            <Icon name={show ? 'eyeOff' : 'eye'} />
          </button>
        </span>
      </div>
      {strength && current && (
        <div className={`mk-pwd mk-pwd-${score}`} aria-live="polite">
          <span className="mk-pwd-bars" aria-hidden>{[1, 2, 3, 4].map((n) => <i key={n} className={n <= score ? 'on' : undefined} />)}</span>
          <span className="mk-pwd-txt">Senha {SCORE[score].toLowerCase()}</span>
        </div>
      )}
    </FieldShell>
  );
});

/* ---------------- Busca ---------------- */

export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'value' | 'defaultValue' | 'onChange'>, FieldCommon {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Enter na busca. */
  onSearch?: (value: string) => void;
}

/** Busca (`type="search"`): lupa à esquerda, botão limpar à direita, Enter busca e Esc limpa. */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { label, hint, error, success, id, className, fieldClassName, value, defaultValue = '', onValueChange, onSearch, onKeyDown, ...rest }, ref,
) {
  const auto = useId();
  const fid = id ?? auto;
  const [v, setV] = useControlled(value, defaultValue, onValueChange);
  const inner = useRef<HTMLInputElement | null>(null);
  return (
    <FieldShell id={fid} label={label} hint={hint} error={error} success={success} className={fieldClassName}>
      <div className={cx('input-wrap mk-dt', v && 'mk-adorn-1')}>
        <Icon name="search" />
        <input
          ref={(el) => { inner.current = el; if (typeof ref === 'function') ref(el); else if (ref) ref.current = el; }}
          id={fid}
          type="search"
          role="searchbox"
          className={cx('input mk-search', className)}
          aria-describedby={describedBy(fid, { error, success, hint })}
          value={v}
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (e.key === 'Enter') onSearch?.(v);
            if (e.key === 'Escape' && v) { e.preventDefault(); setV(''); }
          }}
          {...rest}
        />
        {v && (
          <span className="mk-adorn">
            <button type="button" className="mk-adorn-btn" aria-label="Limpar busca" title="Limpar busca" onClick={() => { setV(''); inner.current?.focus(); }}>
              <Icon name="x" />
            </button>
          </span>
        )}
      </div>
    </FieldShell>
  );
});

/* ---------------- Cor ---------------- */

export interface ColorInputProps extends FieldCommon {
  /** `#RRGGBB`. */
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  /** Cores sugeridas, mostradas como amostras clicáveis. */
  presets?: string[];
  id?: string;
  disabled?: boolean;
  name?: string;
}

const HEX = /^#[0-9a-f]{6}$/i;
function normHex(t: string) {
  let s = t.trim().replace(/^#?/, '#');
  if (/^#[0-9a-f]{3}$/i.test(s)) s = '#' + s.slice(1).split('').map((c) => c + c).join('');
  return HEX.test(s) ? s.toUpperCase() : null;
}

/** Cor (`type="color"`): amostra que abre o seletor do sistema, código hexadecimal editável e amostras sugeridas. */
export function ColorInput({ label, hint, error, success, fieldClassName, value, defaultValue = '#2478B5', onChange, presets, id, disabled, name }: ColorInputProps) {
  const auto = useId();
  const fid = id ?? auto;
  const [v, setV] = useControlled(value, defaultValue, onChange);
  const [draft, setDraft] = useState<string | null>(null);
  const bad = draft !== null && !normHex(draft);
  const err = error ?? (bad ? 'Use o formato #RRGGBB.' : undefined);
  return (
    <FieldShell id={fid} label={label} hint={hint} error={err} success={success} className={fieldClassName}>
      <div className="mk-color">
        <label className="mk-color-sw" style={{ '--swatch': v } as CSSProperties} title="Escolher cor">
          <input type="color" value={v.toLowerCase()} disabled={disabled} aria-label="Escolher cor" onChange={(e) => { setDraft(null); setV(e.target.value.toUpperCase()); }} />
        </label>
        <input
          id={fid}
          className={cx('input', bad && 'is-error')}
          value={draft ?? v}
          disabled={disabled}
          maxLength={7}
          spellCheck={false}
          aria-invalid={bad || undefined}
          aria-describedby={describedBy(fid, { error: err, success, hint })}
          onChange={(e) => { setDraft(e.target.value); const h = normHex(e.target.value); if (h) setV(h); }}
          onBlur={() => { if (draft !== null && normHex(draft)) setDraft(null); }}
        />
        {name && <input type="hidden" name={name} value={v} />}
      </div>
      {presets && presets.length > 0 && (
        <div className="mk-color-presets" role="group" aria-label="Cores sugeridas">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              className={cx('mk-color-pre', p.toUpperCase() === v.toUpperCase() && 'on')}
              style={{ '--swatch': p } as CSSProperties}
              aria-label={p}
              title={p}
              aria-pressed={p.toUpperCase() === v.toUpperCase()}
              disabled={disabled}
              onClick={() => { setDraft(null); setV(p.toUpperCase()); }}
            />
          ))}
        </div>
      )}
    </FieldShell>
  );
}

/* ---------------- Envio de arquivos ---------------- */

export interface FileUploadProps extends FieldCommon {
  /** Igual ao `accept` do HTML: `.pdf,image/*`. */
  accept?: string;
  multiple?: boolean;
  /** Tamanho máximo por arquivo, em bytes. */
  maxSize?: number;
  /** Quantidade máxima de arquivos. */
  maxFiles?: number;
  value?: File[];
  defaultValue?: File[];
  onChange?: (files: File[]) => void;
  disabled?: boolean;
  name?: string;
  id?: string;
  /** Texto da área de arrastar. */
  prompt?: ReactNode;
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1).replace('.', ',')} KB`;
  return `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
}

function accepts(file: File, accept?: string) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  return accept.split(',').map((a) => a.trim().toLowerCase()).some((a) =>
    a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? file.type.startsWith(a.slice(0, -1)) : file.type === a);
}

/** Envio de arquivos (`type="file"`): área de arrastar e soltar, lista com tamanho, remover e validação de tipo e tamanho. */
export function FileUpload({
  label, hint, error, success, fieldClassName, accept, multiple, maxSize, maxFiles, value, defaultValue = [], onChange,
  disabled, name, id, prompt,
}: FileUploadProps) {
  const auto = useId();
  const fid = id ?? auto;
  const [files, setFiles] = useControlled(value, defaultValue, onChange);
  const [over, setOver] = useState(false);
  const [rejected, setRejected] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);

  function add(list: FileList | null) {
    if (!list) return;
    const bad: string[] = [];
    const ok: File[] = [];
    Array.from(list).forEach((f) => {
      if (!accepts(f, accept)) bad.push(`${f.name}: tipo não aceito.`);
      else if (maxSize && f.size > maxSize) bad.push(`${f.name}: maior que ${formatBytes(maxSize)}.`);
      else ok.push(f);
    });
    let next = multiple ? [...files, ...ok] : ok.slice(0, 1);
    if (maxFiles && next.length > maxFiles) { bad.push(`Máximo de ${maxFiles} arquivo${maxFiles > 1 ? 's' : ''}.`); next = next.slice(0, maxFiles); }
    setRejected(bad);
    if (ok.length) setFiles(next);
    if (input.current) input.current.value = '';
  }
  function onDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    if (!disabled) add(e.dataTransfer.files);
  }
  const err = error ?? (rejected.length ? rejected.join(' ') : undefined);
  const limits = [accept && `Tipos: ${accept}`, maxSize && `até ${formatBytes(maxSize)} por arquivo`, maxFiles && multiple && `máximo ${maxFiles}`].filter(Boolean).join(' · ');

  return (
    <FieldShell id={fid} label={label} hint={hint ?? (limits || undefined)} error={err} success={success} className={fieldClassName}>
      <label
        className={cx('mk-drop', over && 'is-over', disabled && 'is-disabled', !!err && 'is-error')}
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
      >
        <input
          ref={input}
          id={fid}
          type="file"
          className="mk-sr"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          name={name}
          aria-describedby={describedBy(fid, { error: err, success, hint: hint ?? limits })}
          onChange={(e) => add(e.target.files)}
        />
        <span className="mk-drop-ico"><Icon name="upload" /></span>
        <span>{prompt ?? <><b>Clique para escolher</b> ou arraste {multiple ? 'os arquivos' : 'o arquivo'} até aqui</>}</span>
      </label>
      {files.length > 0 && (
        <ul className="mk-files" aria-label="Arquivos escolhidos">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`}>
              <Icon name="file" />
              <span className="mk-files-name" title={f.name}>{f.name}</span>
              <span className="mk-files-size">{formatBytes(f.size)}</span>
              <button
                type="button"
                className="mk-adorn-btn"
                aria-label={`Remover ${f.name}`}
                title="Remover"
                disabled={disabled}
                onClick={() => setFiles(files.filter((_, j) => j !== i))}
              >
                <Icon name="x" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </FieldShell>
  );
}

/* ---------------- Etiquetas ---------------- */

export interface TagInputProps extends FieldCommon {
  value?: string[];
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  placeholder?: string;
  /** Quantidade máxima de etiquetas. */
  max?: number;
  /** Recusa a etiqueta devolvendo uma mensagem. */
  validate?: (tag: string) => string | undefined;
  disabled?: boolean;
  id?: string;
}

/** Etiquetas digitadas: Enter, vírgula ou Tab adicionam; Backspace no campo vazio remove a última; sem repetidas. */
export function TagInput({
  label, hint, error, success, fieldClassName, value, defaultValue = [], onChange, placeholder = 'Digite e tecle Enter', max, validate, disabled, id,
}: TagInputProps) {
  const auto = useId();
  const fid = id ?? auto;
  const [tags, setTags] = useControlled(value, defaultValue, onChange);
  const [text, setText] = useState('');
  const [msg, setMsg] = useState<string>();
  const full = max !== undefined && tags.length >= max;

  function commit() {
    const t = text.trim().replace(/,$/, '').trim();
    if (!t) return false;
    if (tags.some((x) => x.toLowerCase() === t.toLowerCase())) { setMsg(`"${t}" já está na lista.`); return true; }
    if (full) { setMsg(`Máximo de ${max} etiquetas.`); return true; }
    const bad = validate?.(t);
    if (bad) { setMsg(bad); return true; }
    setTags([...tags, t]);
    setText('');
    setMsg(undefined);
    return true;
  }
  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',' || (e.key === 'Tab' && text.trim())) {
      if (commit()) e.preventDefault();
    } else if (e.key === 'Backspace' && !text && tags.length) {
      setTags(tags.slice(0, -1));
    }
  }
  const err = error ?? msg;
  return (
    <FieldShell id={fid} label={label} hint={hint} error={err} success={success} className={fieldClassName}>
      <div className={cx('mk-tags input', !!err && 'is-error', disabled && 'is-disabled')} onClick={(e) => (e.currentTarget.querySelector('input') as HTMLInputElement | null)?.focus()}>
        {tags.map((t) => (
          <span key={t} className="mk-tag">
            {t}
            <button type="button" aria-label={`Remover ${t}`} disabled={disabled} onClick={() => setTags(tags.filter((x) => x !== t))}><Icon name="x" /></button>
          </span>
        ))}
        <input
          id={fid}
          value={text}
          disabled={disabled}
          placeholder={tags.length ? '' : placeholder}
          aria-invalid={err ? true : undefined}
          aria-describedby={describedBy(fid, { error: err, success, hint })}
          onChange={(e) => { setText(e.target.value); setMsg(undefined); }}
          onKeyDown={onKey}
          onBlur={commit}
        />
      </div>
    </FieldShell>
  );
}

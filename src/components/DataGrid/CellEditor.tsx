import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { cx } from '../../cx';
import { Icon } from '../Icon';
import { colName, colType, rawValue, toDate } from './logic';
import type { DataGridColumn, DataGridEditor } from './types';

export function editorOf<T>(c: DataGridColumn<T>): DataGridEditor {
  if (c.editor) return c.editor;
  if (c.options) return 'select';
  const t = colType(c);
  return t === 'number' ? 'number' : t === 'date' ? 'date' : 'text';
}

export function isInline<T>(c: DataGridColumn<T>, row: T) {
  if (!c.inline || c.status) return false;
  return typeof c.inline === 'function' ? c.inline(row) : true;
}

export function isEditable<T>(c: DataGridColumn<T>, row: T) {
  if (!c.editable || c.status || isInline(c, row)) return false;
  return typeof c.editable === 'function' ? c.editable(row) : true;
}

function p2(n: number) { return String(n).padStart(2, '0'); }

/** Valor cru → texto do campo. */
export function toInput<T>(c: DataGridColumn<T>, row: T, kind: DataGridEditor): { text: string; withTime: boolean } {
  const v = rawValue(c, row);
  if (v == null) return { text: '', withTime: false };
  if (kind === 'number') return { text: typeof v === 'number' ? String(v).replace('.', ',') : String(v), withTime: false };
  if (kind === 'date') {
    const x = toDate(v);
    if (!x) return { text: '', withTime: false };
    const d = x.d;
    const day = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
    return { text: x.time ? `${day}T${p2(d.getHours())}:${p2(d.getMinutes())}` : day, withTime: x.time };
  }
  return { text: String(v), withTime: false };
}

/** Número digitado em pt-BR ("1.234,5", "1234,5", "1234.5") → number, ou NaN. */
export function parseNumber(s: string) {
  const t = s.trim().replace(/\s/g, '');
  if (t === '') return NaN;
  if (t.includes(',')) return Number(t.replace(/\./g, '').replace(',', '.'));
  if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) return Number(t.replace(/\./g, ''));
  return Number(t);
}

/** Texto do campo → valor gravado (número, 'AAAA-MM-DD[THH:MM]' ou texto), ou erro. */
export function fromInput(kind: DataGridEditor, text: string): { value?: unknown; error?: string } {
  if (kind === 'number') {
    if (text.trim() === '') return { value: null };
    const n = parseNumber(text);
    return isNaN(n) ? { error: 'Digite um número válido.' } : { value: n };
  }
  if (kind === 'date') return { value: text || null };
  return { value: text.trim() === '' ? null : text.trim() };
}

export interface CellEditorProps<T> {
  column: DataGridColumn<T>;
  row: T;
  /** Rótulo da linha, para o nome acessível do campo ("KM de ABC-1D23"). */
  rowLabel: string;
  /** Grava. Devolve a mensagem de erro, ou nada se gravou. */
  onSave: (value: unknown) => Promise<string | null | void>;
  onCancel: () => void;
  /** Tab / Shift+Tab: grava e pede a próxima célula editável. */
  onMove: (dir: 1 | -1) => void;
}

/**
 * Campo de edição dentro da célula. Enter grava, Esc cancela, Tab grava e vai para a próxima
 * célula editável. Clique fora cancela (como Esc). Erro de validação ou da gravação fica no
 * próprio campo, sem perder o que foi digitado.
 */
export function CellEditor<T>({ column, row, rowLabel, onSave, onCancel, onMove }: CellEditorProps<T>) {
  const kind = editorOf(column);
  const init = toInput(column, row, kind);
  const [text, setText] = useState(init.text);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement & HTMLSelectElement>(null);
  const errId = useId();
  const cancelRef = useRef(onCancel);
  cancelRef.current = onCancel;

  useEffect(() => {
    field.current?.focus();
    if (kind === 'text' || kind === 'number') field.current?.select();
  }, [kind]);

  // Clique fora cancela.
  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (!box.current?.contains(e.target as Node)) cancelRef.current();
    }
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const convert = () => fromInput(kind, text);

  async function save(after?: () => void) {
    if (busy) return;
    const c = convert();
    if (c.error) { setError(c.error); field.current?.focus(); return; }
    const prev = rawValue(column, row);
    const same = (c.value ?? null) === (prev ?? null)
      || (kind === 'date' && c.value === init.text)
      || (kind === 'number' && typeof prev === 'number' && c.value === prev);
    if (same) { onCancel(); after?.(); return; }
    const msg = column.validate?.(c.value, row);
    if (msg) { setError(msg); field.current?.focus(); return; }
    setBusy(true);
    let res: string | null | void;
    try { res = await onSave(c.value); } catch { res = 'Não foi possível salvar. Tente de novo.'; }
    setBusy(false);
    if (res) { setError(res); requestAnimationFrame(() => field.current?.focus()); return; }
    after?.();
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onCancel(); }
    else if (e.key === 'Enter' && e.target === field.current) { e.preventDefault(); save(); }
    else if (e.key === 'Tab' && e.target === field.current) { e.preventDefault(); const dir = e.shiftKey ? -1 : 1; save(() => onMove(dir)); }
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
    input = (
      <select {...common} value={text} onChange={(e) => { setText(e.target.value); setError(null); }}>
        {!has && <option value={text}>{text || 'Selecione'}</option>}
        {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  } else {
    input = (
      <input
        {...common}
        type={kind === 'date' ? (init.withTime ? 'datetime-local' : 'date') : 'text'}
        inputMode={kind === 'number' ? 'decimal' : undefined}
        max={kind === 'date' ? (init.withTime ? '9999-12-31T23:59' : '9999-12-31') : undefined}
        maxLength={kind === 'text' || kind === 'number' ? 200 : undefined}
        autoComplete="off"
        value={text}
        onChange={(e) => { setText(e.target.value); setError(null); }}
      />
    );
  }

  return (
    <div ref={box} className={cx('dg-editor', `dg-editor--${kind}`)} onKeyDown={onKey} onClick={(e) => e.stopPropagation()}>
      <div className="dg-editor__row">
        {input}
        <button type="button" className="dg-icon-btn dg-editor__ok" aria-label={`Salvar ${label}`} title="Salvar (Enter)" disabled={busy} onClick={() => save()}>
          {busy ? <span className="spin dg-editor__spin" aria-hidden /> : <Icon name="check" />}
        </button>
        <button type="button" className="dg-icon-btn" aria-label="Cancelar edição" title="Cancelar (Esc)" disabled={busy} onClick={onCancel}>
          <Icon name="x" />
        </button>
      </div>
      {error && <span id={errId} className="dg-editor__err" role="alert">{error}</span>}
      {busy && <span className="mk-sr" role="status">Salvando</span>}
    </div>
  );
}

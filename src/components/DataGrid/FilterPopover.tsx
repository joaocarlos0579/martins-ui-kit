import { useMemo, useState } from 'react';
import { colName, colType, DATE_OPS, displayText, NUMBER_OPS, normalize } from './logic';
import { Popover } from '../Popover';
import type { DataGridColumn, DataGridFilter, DateOp, NumberOp } from './types';

export interface FilterPopoverProps<T> {
  column: DataGridColumn<T>;
  /** Linhas que passaram nos OUTROS filtros e na busca (os valores oferecidos vêm delas). */
  rows: T[];
  current?: DataGridFilter;
  anchor: HTMLElement | null;
  onApply: (f: DataGridFilter | undefined) => void;
  onClose: () => void;
}

/** Filtro por coluna: lista de valores (texto/situação) ou operador (número/data). */
export function FilterPopover<T>({ column, rows, current, anchor, onApply, onClose }: FilterPopoverProps<T>) {
  const t = colType(column);
  const name = colName(column);
  return (
    <Popover anchor={anchor} open onClose={onClose} role="dialog" label={`Filtrar ${name}`} className="dg-filter">
      <div className="dg-filter__hd">Filtrar: {name}</div>
      {t === 'number' ? (
        <NumberFilter current={current?.kind === 'number' ? current : undefined} onApply={onApply} onClose={onClose} />
      ) : t === 'date' ? (
        <DateFilter current={current?.kind === 'date' ? current : undefined} onApply={onApply} onClose={onClose} />
      ) : (
        <ValuesFilter column={column} rows={rows} current={current?.kind === 'values' ? current.values : undefined} onApply={onApply} onClose={onClose} />
      )}
    </Popover>
  );
}

function Footer({ onClose, onClear, ok, okDisabled }: { onClose: () => void; onClear?: () => void; ok: () => void; okDisabled?: boolean }) {
  return (
    <div className="dg-filter__ft">
      {onClear && <button type="button" className="btn btn-ghost btn-sm" onClick={onClear}>Limpar</button>}
      <span className="mk-spacer" />
      <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>Cancelar</button>
      <button type="button" className="btn btn-primary btn-sm" disabled={okDisabled} onClick={ok}>OK</button>
    </div>
  );
}

function ValuesFilter<T>({ column, rows, current, onApply, onClose }: {
  column: DataGridColumn<T>; rows: T[]; current?: string[];
  onApply: (f: DataGridFilter | undefined) => void; onClose: () => void;
}) {
  const options = useMemo(() => {
    const m = new Map<string, number>();
    rows.forEach((r) => { const v = displayText(column, r); m.set(v, (m.get(v) ?? 0) + 1); });
    return [...m.entries()].sort((a, b) => (a[0] === '' ? 1 : b[0] === '' ? -1 : a[0].localeCompare(b[0], 'pt-BR', { numeric: true })));
  }, [column, rows]);
  const [sel, setSel] = useState<Set<string>>(() => new Set(current ?? options.map((o) => o[0])));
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
    if (options.every(([v]) => sel.has(v))) onApply(undefined);
    else onApply({ kind: 'values', values: [...sel] });
    onClose();
  }

  return (
    <>
      {options.length > 8 && (
        <input className="input dg-filter__search" type="search" placeholder="Buscar valor" aria-label="Buscar valor" value={q} onChange={(e) => setQ(e.target.value)} maxLength={100} />
      )}
      <div className="dg-filter__list">
        <label className="check dg-filter__opt dg-filter__opt--all">
          <input
            type="checkbox"
            checked={allOn}
            ref={(el) => { if (el) el.indeterminate = !allOn && someOn; }}
            onChange={toggleAll}
          />
          Selecionar todos
        </label>
        {shown.map(([v, n]) => (
          <label key={v} className="check dg-filter__opt">
            <input
              type="checkbox"
              checked={sel.has(v)}
              onChange={() => { const s = new Set(sel); if (s.has(v)) s.delete(v); else s.add(v); setSel(s); }}
            />
            <span className="dg-filter__val">{v || '(vazio)'}</span>
            <span className="dg-filter__count">{n}</span>
          </label>
        ))}
        {shown.length === 0 && <div className="t-small dg-filter__none">Nenhum valor encontrado.</div>}
      </div>
      <Footer onClose={onClose} onClear={current ? () => { onApply(undefined); onClose(); } : undefined} ok={ok} okDisabled={sel.size === 0} />
    </>
  );
}

function NumberFilter({ current, onApply, onClose }: {
  current?: Extract<DataGridFilter, { kind: 'number' }>; onApply: (f: DataGridFilter | undefined) => void; onClose: () => void;
}) {
  const [op, setOp] = useState<NumberOp>(current?.op ?? 'ge');
  const [a, setA] = useState(current ? String(current.a) : '');
  const [b, setB] = useState(current?.b !== undefined ? String(current.b) : '');
  const parse = (s: string) => Number(s.replace(/\./g, '').replace(',', '.'));
  const valid = a.trim() !== '' && !isNaN(parse(a)) && (op !== 'between' || (b.trim() !== '' && !isNaN(parse(b))));
  return (
    <>
      <div className="dg-filter__form">
        <label className="dg-filter__lbl">Condição
          <select className="select" value={op} onChange={(e) => setOp(e.target.value as NumberOp)}>
            {NUMBER_OPS.map((o) => <option key={o.op} value={o.op}>{o.label}</option>)}
          </select>
        </label>
        <label className="dg-filter__lbl">{op === 'between' ? 'De' : 'Valor'}
          <input className="input" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} placeholder="0" />
        </label>
        {op === 'between' && (
          <label className="dg-filter__lbl">Até
            <input className="input" inputMode="decimal" value={b} onChange={(e) => setB(e.target.value)} placeholder="0" />
          </label>
        )}
      </div>
      <Footer
        onClose={onClose}
        onClear={current ? () => { onApply(undefined); onClose(); } : undefined}
        okDisabled={!valid}
        ok={() => { onApply({ kind: 'number', op, a: parse(a), b: op === 'between' ? parse(b) : undefined }); onClose(); }}
      />
    </>
  );
}

function DateFilter({ current, onApply, onClose }: {
  current?: Extract<DataGridFilter, { kind: 'date' }>; onApply: (f: DataGridFilter | undefined) => void; onClose: () => void;
}) {
  const [op, setOp] = useState<DateOp>(current?.op ?? 'after');
  const [a, setA] = useState(current?.a ?? '');
  const [b, setB] = useState(current?.b ?? '');
  const valid = !!a && (op !== 'between' || !!b);
  return (
    <>
      <div className="dg-filter__form">
        <label className="dg-filter__lbl">Condição
          <select className="select" value={op} onChange={(e) => setOp(e.target.value as DateOp)}>
            {DATE_OPS.map((o) => <option key={o.op} value={o.op}>{o.label}</option>)}
          </select>
        </label>
        <label className="dg-filter__lbl">{op === 'between' ? 'De' : 'Data'}
          <input className="input" type="date" value={a} max="9999-12-31" onChange={(e) => setA(e.target.value)} />
        </label>
        {op === 'between' && (
          <label className="dg-filter__lbl">Até
            <input className="input" type="date" value={b} max="9999-12-31" onChange={(e) => setB(e.target.value)} />
          </label>
        )}
      </div>
      <Footer
        onClose={onClose}
        onClear={current ? () => { onApply(undefined); onClose(); } : undefined}
        okDisabled={!valid}
        ok={() => { onApply({ kind: 'date', op, a, b: op === 'between' ? b : undefined }); onClose(); }}
      />
    </>
  );
}

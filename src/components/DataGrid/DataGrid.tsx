import {
  Fragment, useCallback, useEffect, useMemo, useRef, useState,
  type CSSProperties, type DragEvent, type KeyboardEvent, type MouseEvent, type ReactNode,
} from 'react';
import { cx } from '../../cx';
import { Icon } from '../Icon';
import { Modal } from '../Overlay';
import { CellEditor, editorOf, fromInput, isEditable, isInline, toInput } from './CellEditor';
import { ColumnPanel } from './ColumnPanel';
import { FilterPopover } from './FilterPopover';
import {
  AGG_LABEL, aggOf, aggregate, buildGroups, colName, colType, describeFilter, displayText,
  matchesFilter, matchesSearch, pageList, rawValue, sortRows, type GroupNode,
} from './logic';
import { Menu, SidePanel } from '../Popover';
import type {
  DataGridBulkAction, DataGridCellEdit, DataGridColumn, DataGridColumnState, DataGridDensity, DataGridFilter,
  DataGridLegendItem, DataGridRowAction, DataGridSort, DataGridStatus, DataGridTone,
} from './types';

export type ExportFormat = 'csv' | 'pdf' | 'xlsx';

export interface DataGridProps<T> {
  rows: T[];
  columns: DataGridColumn<T>[];
  rowId: (row: T) => string;
  /** Nome da linha para leitores de tela e títulos ("Selecionar ABC-1D23"). Padrão: 1ª coluna `id`, senão a 1ª visível. */
  rowLabel?: (row: T) => string;
  /** Nome do conjunto, para rótulos acessíveis. Padrão "Registros". */
  label?: string;

  density?: DataGridDensity;
  striped?: boolean;
  /** Cor da linha por situação (some com `striped`). */
  rowTone?: (row: T) => DataGridTone | null;
  legend?: DataGridLegendItem[];
  /** Altura máxima da área rolável; com ela o cabeçalho fica fixo ao rolar. */
  maxHeight?: number | string;

  /** Seleção por caixa + barra de ações em massa. */
  selection?: { selectedIds: string[]; onChange: (ids: string[]) => void };
  bulkActions?: DataGridBulkAction[];
  onBulkAction?: (key: string, rows: T[]) => void;

  /** Ações por linha: as 2 primeiras viram botões; as demais ficam no menu "Mais ações". */
  rowActions?: (row: T) => DataGridRowAction[];
  onRowAction?: (key: string, row: T) => void;
  /** Onde fica a coluna de ações: no fim (padrão) ou junto das colunas de comando, no início. */
  actionsColumn?: 'start' | 'end';

  /** Coluna Situação (Ativo/Inativo) com confirmação para inativar. */
  activeToggle?: {
    isActive: (row: T) => boolean;
    onChange: (rows: T[], active: boolean) => void;
    /** Ex.: { singular: 'produto', plural: 'produtos' }. */
    noun?: { singular: string; plural: string };
    /** Cabeçalho da coluna. Padrão "Situação". */
    header?: string;
  };

  /**
   * Grava uma célula editada (colunas com `editable`). Devolva uma mensagem para recusar o valor:
   * o campo continua aberto com o erro. Pode ser assíncrona (o campo mostra "salvando").
   * A grade não altera `rows`: atualize os dados e passe de novo.
   */
  onCellEdit?: (e: DataGridCellEdit<T>) => void | string | null | Promise<void | string | null>;
  /** Liga ou desliga a edição de células sem mexer nas colunas. Padrão true. */
  editable?: boolean;
  /**
   * Grava de uma vez as mudanças dos campos sempre visíveis (colunas com `inline`).
   * Devolva uma mensagem para recusar: as mudanças continuam pendentes e a mensagem
   * aparece na barra. Pode ser assíncrona. A grade não altera `rows`.
   */
  onBatchSave?: (changes: DataGridCellEdit<T>[]) => void | string | null | Promise<void | string | null>;

  /** Linha de totais no rodapé (sobre as linhas filtradas, de todas as páginas). */
  totals?: boolean;
  totalsLabel?: string;

  /** Clique ou Enter na linha abre o painel de detalhe. Padrão true. */
  detail?: boolean;
  renderDetail?: (row: T) => ReactNode;
  detailTitle?: (row: T) => string;

  pageSizes?: number[];
  defaultPageSize?: number;
  defaultSort?: DataGridSort;

  /** Barra de ferramentas (busca, filtros, colunas). Padrão true. */
  toolbar?: boolean;
  searchPlaceholder?: string;
  onImport?: () => void;
  /** Rótulo do botão de importar. Padrão "Importar planilha". */
  importLabel?: string;
  onDownloadTemplate?: () => void;
  onExport?: (format: ExportFormat, rows: T[], columns: DataGridColumn<T>[]) => void;
  /** Guarda a configuração de colunas no navegador com esta chave. */
  storageKey?: string;

  /** Cards no lugar da tabela em telas de até 768px. Padrão true. */
  cards?: boolean;

  loading?: boolean;
  loadingRows?: number;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

const TONE_ICON: Record<DataGridTone, Parameters<typeof Icon>[0]['name']> = {
  success: 'checkc', warning: 'alert', danger: 'xc', info: 'info', neutral: 'clock',
};

function StatusBadge({ s }: { s: DataGridStatus }) {
  return (
    <span className={cx('badge', 'nodot', s.tone === 'neutral' ? 'b-neutral' : `b-${s.tone}`)}>
      <Icon name={s.icon ?? TONE_ICON[s.tone]} />{s.label}
    </span>
  );
}

function isInteractive(t: EventTarget | null) {
  return t instanceof Element && !!t.closest('button,a,input,select,textarea,label,[role="switch"],.dg-td--editable');
}

const cellKey = (id: string, key: string) => `${id}${key}`;

/**
 * Grade de dados completa do kit: busca por coluna, filtros estruturados, ordenação,
 * agrupamento por arraste, configuração de colunas, seleção com ações em massa,
 * situação Ativo/Inativo, ações por linha, totais, paginação, detalhe e cards no celular.
 * Os dados ficam no cliente: passe todas as linhas em `rows`.
 */
export function DataGrid<T>(props: DataGridProps<T>) {
  const {
    rows, columns, rowId, label = 'Registros', density = 'sm', striped, rowTone, legend, maxHeight,
    selection, bulkActions = [], onBulkAction, rowActions, onRowAction, actionsColumn = 'end', activeToggle, totals, totalsLabel = 'Totais',
    onCellEdit, editable = true, onBatchSave,
    detail = true, renderDetail, detailTitle, pageSizes = [10, 20, 50, 100], defaultPageSize, defaultSort,
    toolbar = true, searchPlaceholder = 'Buscar resultados…', onImport, importLabel = 'Importar planilha', onDownloadTemplate, onExport, storageKey,
    cards = true, loading, loadingRows = 5, error, onRetry,
    emptyTitle = 'Nenhum registro', emptyDescription = 'Ainda não há registros para mostrar.', className,
  } = props;

  /* ---------- colunas ---------- */
  const byKey = useMemo(() => new Map(columns.map((c) => [c.key, c])), [columns]);
  const defaults = useMemo<DataGridColumnState>(() => ({
    visible: columns.filter((c) => !c.defaultHidden).map((c) => c.key),
    hidden: columns.filter((c) => c.defaultHidden).map((c) => c.key),
    groupBy: [],
  }), [columns]);
  const [colState, setColState] = useState<DataGridColumnState>(() => {
    if (storageKey) {
      try {
        const s = JSON.parse(localStorage.getItem(`${storageKey}:colunas`) ?? 'null') as DataGridColumnState | null;
        if (s && Array.isArray(s.visible)) return s;
      } catch { /* configuração salva ilegível: usa o padrão */ }
    }
    return defaults;
  });
  // Colunas novas (ou removidas) desde a configuração salva.
  const cs = useMemo<DataGridColumnState>(() => {
    const known = new Set([...colState.visible, ...colState.hidden]);
    return {
      visible: [...colState.visible.filter((k) => byKey.has(k)), ...defaults.visible.filter((k) => !known.has(k))],
      hidden: [...colState.hidden.filter((k) => byKey.has(k)), ...defaults.hidden.filter((k) => !known.has(k))],
      groupBy: colState.groupBy.filter((k) => byKey.has(k)),
    };
  }, [colState, byKey, defaults]);
  const applyCols = useCallback((s: DataGridColumnState) => {
    setColState(s);
    if (storageKey) { try { localStorage.setItem(`${storageKey}:colunas`, JSON.stringify(s)); } catch { /* sem espaço */ } }
  }, [storageKey]);

  const visibleCols = cs.visible.map((k) => byKey.get(k)!).filter(Boolean);
  const groupCols = cs.groupBy.map((k) => byKey.get(k)!).filter(Boolean);
  const labelOf = useCallback((r: T) => {
    if (props.rowLabel) return props.rowLabel(r);
    const c = columns.find((x) => colType(x) === 'id') ?? visibleCols[0] ?? columns[0];
    return c ? displayText(c, r) : rowId(r);
  }, [props, columns, visibleCols, rowId]);

  /* ---------- busca, filtros, ordem ---------- */
  const [term, setTerm] = useState('');
  const [scope, setScope] = useState('');
  const [filters, setFilters] = useState<Record<string, DataGridFilter>>({});
  const [sort, setSort] = useState<DataGridSort | null>(defaultSort ?? null);
  const searchCols = useMemo(
    () => (scope ? [byKey.get(scope)!].filter(Boolean) : columns.filter((c) => c.searchable !== false)),
    [scope, byKey, columns],
  );

  const passes = useCallback((r: T, skipFilter?: string) => {
    if (!matchesSearch(r, searchCols, term)) return false;
    for (const [k, f] of Object.entries(filters)) {
      if (k === skipFilter) continue;
      const c = byKey.get(k);
      if (c && !matchesFilter(c, r, f)) return false;
    }
    return true;
  }, [searchCols, term, filters, byKey]);

  const filtered = useMemo(() => rows.filter((r) => passes(r)), [rows, passes]);
  const sorted = useMemo(() => sortRows(filtered, sort ? byKey.get(sort.key) : undefined, sort?.dir), [filtered, sort, byKey]);
  const clearCriteria = () => { setTerm(''); setFilters({}); setPage(1); };

  /* ---------- paginação e grupos ---------- */
  const [pageSize, setPageSize] = useState(defaultPageSize ?? pageSizes[0] ?? 10);
  const [page, setPage] = useState(1);
  const grouped = groupCols.length > 0;
  const totalPages = grouped ? 1 : Math.max(1, Math.ceil(sorted.length / pageSize));
  const curPage = Math.min(page, totalPages);
  const pageRows = grouped ? sorted : sorted.slice((curPage - 1) * pageSize, curPage * pageSize);
  useEffect(() => { setPage(1); }, [term, scope, filters, pageSize]);

  const groups = useMemo(() => (grouped ? buildGroups(sorted, groupCols) : []), [grouped, sorted, groupCols]);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const toggleGroup = (path: string) => setCollapsed((s) => { const n = new Set(s); if (n.has(path)) n.delete(path); else n.add(path); return n; });

  /* ---------- seleção ---------- */
  const selected = useMemo(() => new Set(selection?.selectedIds ?? []), [selection?.selectedIds]);
  const selectedRows = useMemo(() => rows.filter((r) => selected.has(rowId(r))), [rows, selected, rowId]);
  const setSel = (ids: Set<string>) => selection?.onChange([...ids]);
  const pageIds = pageRows.map(rowId);
  const pageAll = pageIds.length > 0 && pageIds.every((id) => selected.has(id));
  const pageSome = pageIds.some((id) => selected.has(id));
  function togglePage() {
    const n = new Set(selected);
    pageIds.forEach((id) => (pageAll ? n.delete(id) : n.add(id)));
    setSel(n);
  }

  /* ---------- sobreposições ---------- */
  const [filterFor, setFilterFor] = useState<{ key: string; anchor: HTMLElement } | null>(null);
  const [menuFor, setMenuFor] = useState<{ row: T; anchor: HTMLElement } | null>(null);
  const [exportAnchor, setExportAnchor] = useState<HTMLElement | null>(null);
  const [detailRow, setDetailRow] = useState<T | null>(null);
  const [colPanel, setColPanel] = useState(false);
  const [confirm, setConfirm] = useState<{ rows: T[]; active: boolean } | null>(null);
  const [dragCol, setDragCol] = useState<string | null>(null);
  const [dropHot, setDropHot] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const bulkRef = useRef<HTMLDivElement>(null);

  /* ---------- edição de célula ---------- */
  const canEdit = !!onCellEdit && editable;
  const [editing, setEditing] = useState<string | null>(null);
  const lastEdited = useRef<string | null>(null);
  useEffect(() => { if (!canEdit) setEditing(null); }, [canEdit]);
  // Ao fechar o campo, o foco volta para a célula.
  useEffect(() => {
    if (editing) { lastEdited.current = editing; return; }
    const k = lastEdited.current;
    lastEdited.current = null;
    if (!k) return;
    const td = rootRef.current?.querySelector<HTMLElement>(`td[data-cell="${CSS.escape(k)}"]`);
    td?.focus({ preventScroll: true });
  }, [editing]);
  function moveEdit(from: string, dir: 1 | -1) {
    const cells = Array.from(rootRef.current?.querySelectorAll<HTMLElement>('tbody td.dg-td--editable') ?? []);
    const i = cells.findIndex((td) => td.dataset.cell === from);
    const next = cells[i + dir];
    if (next?.dataset.cell) setEditing(next.dataset.cell);
    else setEditing(null);
  }
  async function saveCell(r: T, c: DataGridColumn<T>, value: unknown) {
    const res = await onCellEdit?.({ row: r, key: c.key, value, previous: rawValue(c, r) });
    if (typeof res === 'string' && res) return res;
    setEditing(null);
    return null;
  }

  /* ---------- campos sempre visíveis (alterações pendentes) ---------- */
  const [pending, setPending] = useState<Record<string, { id: string; key: string; text: string }>>({});
  const [batchError, setBatchError] = useState<{ msg: string; cells: string[] } | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);
  const rowById = useMemo(() => new Map(rows.map((r) => [rowId(r), r])), [rows, rowId]);
  // Pendências de linhas que saíram dos dados (ou que voltaram ao valor original após gravar).
  useEffect(() => {
    setPending((p) => {
      let changed = false;
      const n: typeof p = {};
      for (const [k, v] of Object.entries(p)) {
        const r = rowById.get(v.id);
        const c = byKey.get(v.key);
        if (!r || !c || v.text === toInput(c, r, editorOf(c)).text) { changed = true; continue; }
        n[k] = v;
      }
      return changed ? n : p;
    });
  }, [rowById, byKey]);
  const pendingCount = Object.keys(pending).length;
  function setInline(r: T, c: DataGridColumn<T>, text: string) {
    const id = rowId(r);
    const ck = cellKey(id, c.key);
    const base = toInput(c, r, editorOf(c)).text;
    setPending((p) => {
      const n = { ...p };
      if (text === base) delete n[ck]; else n[ck] = { id, key: c.key, text };
      return n;
    });
    setBatchError((e) => (e && e.cells.includes(ck) ? null : e));
  }
  function cancelBatch() {
    const first = Object.keys(pending)[0];
    setPending({});
    setBatchError(null);
    if (first) focusInline(first);
  }
  function focusInline(ck: string) {
    setTimeout(() => {
      rootRef.current?.querySelector<HTMLElement>(`td[data-inline="${CSS.escape(ck)}"] input, td[data-inline="${CSS.escape(ck)}"] select`)?.focus();
    }, 0);
  }
  async function saveBatch() {
    if (batchBusy || !onBatchSave) return;
    const changes: DataGridCellEdit<T>[] = [];
    for (const [ck, p] of Object.entries(pending)) {
      const r = rowById.get(p.id);
      const c = byKey.get(p.key);
      if (!r || !c) continue;
      const conv = fromInput(editorOf(c), p.text);
      const msg = conv.error ?? c.validate?.(conv.value, r) ?? null;
      if (msg) {
        setBatchError({ msg: `${labelOf(r)}, ${colName(c)}: ${msg}`, cells: [ck] });
        focusInline(ck);
        return;
      }
      changes.push({ row: r, key: c.key, value: conv.value, previous: rawValue(c, r) });
    }
    setBatchBusy(true);
    let res: void | string | null;
    try { res = await onBatchSave(changes); } catch { res = 'Não foi possível salvar. Tente de novo.'; }
    setBatchBusy(false);
    if (typeof res === 'string' && res) { setBatchError({ msg: res, cells: [] }); return; }
    const first = Object.keys(pending)[0];
    setPending({});
    setBatchError(null);
    if (first && rootRef.current?.querySelector('.dg-batch')?.contains(document.activeElement)) focusInline(first);
  }

  function inlineField(c: DataGridColumn<T>, r: T, ck: string, lbl: string) {
    const kind = editorOf(c);
    const init = toInput(c, r, kind);
    const p = pending[ck];
    const text = p ? p.text : init.text;
    const err = batchError?.cells.includes(ck);
    const common = {
      className: cx(kind === 'select' ? 'select' : 'input', 'dg-inline__field', err && 'is-error'),
      'aria-label': `${colName(c)} de ${lbl}`,
      'aria-invalid': err ? true : undefined,
      disabled: batchBusy,
    };
    if (kind === 'select') {
      const opts = c.options ?? [];
      const has = opts.some((o) => o.value === text);
      return (
        <select {...common} value={text} onChange={(e) => setInline(r, c, e.target.value)}>
          {!has && <option value={text}>{text || 'Selecione'}</option>}
          {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    }
    return (
      <input
        {...common}
        type={kind === 'date' ? (init.withTime ? 'datetime-local' : 'date') : 'text'}
        inputMode={kind === 'number' ? 'decimal' : undefined}
        maxLength={kind === 'text' || kind === 'number' ? 200 : undefined}
        autoComplete="off"
        value={text}
        onChange={(e) => setInline(r, c, e.target.value)}
      />
    );
  }

  // Esc limpa a seleção quando o foco está na grade ou na barra de ações em massa e nada está aberto.
  useEffect(() => {
    if (!selection || selected.size === 0) return;
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key !== 'Escape' || filterFor || menuFor || exportAnchor || detailRow || colPanel || confirm) return;
      const a = document.activeElement;
      if (!rootRef.current?.contains(a) && !bulkRef.current?.contains(a)) return;
      selection!.onChange([]);
      rootRef.current?.querySelector<HTMLInputElement>('thead .dg-cmd--select input')?.focus();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selection, selected.size, filterFor, menuFor, exportAnchor, detailRow, colPanel, confirm]);

  /* ---------- agrupamento por arraste ---------- */
  const canGroup = (c: DataGridColumn<T>) => c.groupable ?? !['id', 'number'].includes(colType(c));
  function addGroup(key: string) {
    if (cs.groupBy.includes(key)) return;
    applyCols({ ...cs, groupBy: [...cs.groupBy, key] });
  }
  const dropProps = toolbar ? {
    onDragOver: (e: DragEvent) => { if (dragCol) { e.preventDefault(); setDropHot(true); } },
    onDragLeave: (e: DragEvent) => { if (!(e.currentTarget as Element).contains(e.relatedTarget as Node)) setDropHot(false); },
    onDrop: (e: DragEvent) => { e.preventDefault(); if (dragCol) addGroup(dragCol); setDragCol(null); setDropHot(false); },
  } : {};

  /* ---------- situação ---------- */
  const noun = activeToggle?.noun ?? { singular: 'registro', plural: 'registros' };
  function requestToggle(rs: T[], active: boolean) {
    if (!activeToggle) return;
    if (active) activeToggle.onChange(rs, true);
    else setConfirm({ rows: rs, active: false });
  }

  /* ---------- colunas de comando ---------- */
  const hasSel = !!selection;
  const hasToggle = !!activeToggle;
  const hasActions = !!rowActions;
  const cmdCount = (hasSel ? 1 : 0) + (hasToggle ? 1 : 0) + (hasActions ? 1 : 0);
  const colCount = cmdCount + visibleCols.length;
  const actStart = hasActions && actionsColumn === 'start';
  const preCount = (hasSel ? 1 : 0) + (hasToggle ? 1 : 0) + (actStart ? 1 : 0);

  function actionsCell(r: T) {
    const acts = rowActions?.(r) ?? [];
    const inline = acts.slice(0, 2);
    const more = acts.slice(2);
    const lbl = labelOf(r);
    return (
      <span className="dg-actions">
        {inline.map((a) => (
          <button
            key={a.key}
            type="button"
            className={cx('dg-icon-btn', a.destructive && 'is-danger')}
            aria-label={`${a.label} ${lbl}${a.disabledReason ? `. ${a.disabledReason}` : ''}`}
            aria-disabled={a.disabledReason ? true : undefined}
            title={a.disabledReason ?? a.label}
            onClick={() => { if (!a.disabledReason) onRowAction?.(a.key, r); }}
          >
            <Icon name={a.icon} />
          </button>
        ))}
        {more.length > 0 && (
          <button
            type="button"
            className="dg-icon-btn"
            aria-label={`Mais ações de ${lbl}`}
            title="Mais ações"
            aria-haspopup="menu"
            aria-expanded={menuFor?.row === r}
            onClick={(e) => setMenuFor({ row: r, anchor: e.currentTarget })}
          >
            <Icon name="more" />
          </button>
        )}
      </span>
    );
  }

  function cellContent(c: DataGridColumn<T>, r: T) {
    if (c.status) { const s = c.status(r); return s ? <StatusBadge s={s} /> : null; }
    if (c.render) return c.render(r);
    return displayText(c, r);
  }

  const tdClass = (c: DataGridColumn<T>) => cx('dg-td', `dg-td--${colType(c)}`);

  function openDetail(r: T) { if (detail) setDetailRow(r); }

  function dataRow(r: T, i: number, depth = 0) {
    const id = rowId(r);
    const on = selected.has(id);
    const active = activeToggle ? activeToggle.isActive(r) : true;
    const tone = rowTone?.(r);
    const lbl = labelOf(r);
    return (
      <tr
        key={id}
        className={cx('dg-row', on && 'is-selected', !active && 'is-inactive', tone && `dg-row--${tone}`, striped && i % 2 === 1 && 'is-odd', detail && 'is-clickable')}
        tabIndex={detail ? 0 : undefined}
        aria-selected={hasSel ? on : undefined}
        onClick={(e: MouseEvent) => { if (!isInteractive(e.target)) openDetail(r); }}
        onKeyDown={(e: KeyboardEvent) => {
          if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openDetail(r); }
        }}
      >
        {hasSel && (
          <td className="dg-td dg-cmd dg-cmd--select">
            <label className="check dg-check">
              <input type="checkbox" checked={on} aria-label={`Selecionar ${lbl}`} onChange={() => { const n = new Set(selected); if (on) n.delete(id); else n.add(id); setSel(n); }} />
            </label>
          </td>
        )}
        {hasToggle && (
          <td className="dg-td dg-cmd dg-cmd--toggle">
            <span className="switch dg-switch">
              <input type="checkbox" role="switch" checked={active} aria-label={`Situação de ${lbl}`} title={active ? 'Inativar' : 'Ativar'} onChange={() => requestToggle([r], !active)} />
            </span>
          </td>
        )}
        {actStart && <td className="dg-td dg-cmd dg-cmd--actions">{actionsCell(r)}</td>}
        {visibleCols.map((c, ci) => {
          const ck = cellKey(id, c.key);
          if (onBatchSave && isInline(c, r)) {
            return (
              <td
                key={c.key}
                className={cx(tdClass(c), 'dg-td--inline', pending[ck] && 'is-dirty', ci === 0 && depth > 0 && 'is-nested')}
                style={ci === 0 && depth ? { '--depth': depth } as CSSProperties : undefined}
                data-inline={ck}
              >
                {inlineField(c, r, ck, lbl)}
              </td>
            );
          }
          const ed = canEdit && isEditable(c, r);
          const open = ed && editing === ck;
          return (
            <td
              key={c.key}
              className={cx(tdClass(c), ed && 'dg-td--editable', open && 'is-editing', ci === 0 && depth > 0 && 'is-nested')}
              style={ci === 0 && depth ? { '--depth': depth } as CSSProperties : undefined}
              data-cell={ed ? ck : undefined}
              tabIndex={ed && !open ? 0 : undefined}
              aria-label={ed && !open ? `${colName(c)}: ${displayText(c, r) || 'vazio'}. Enter para editar` : undefined}
              title={ed && !open ? 'Clique para editar' : undefined}
              onClick={ed && !open ? () => setEditing(ck) : undefined}
              onKeyDown={ed && !open ? (e) => {
                if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); e.stopPropagation(); setEditing(ck); }
              } : undefined}
            >
              {open ? (
                <CellEditor
                  column={c}
                  row={r}
                  rowLabel={lbl}
                  onSave={(v) => saveCell(r, c, v)}
                  onCancel={() => setEditing(null)}
                  onMove={(dir) => moveEdit(ck, dir)}
                />
              ) : (
                <>
                  {cellContent(c, r)}
                  {ed && <Icon name="edit" className="dg-td__pen" />}
                </>
              )}
            </td>
          );
        })}
        {hasActions && !actStart && <td className="dg-td dg-cmd dg-cmd--actions">{actionsCell(r)}</td>}
      </tr>
    );
  }

  function groupRows(nodes: GroupNode<T>[]): ReactNode {
    let i = 0;
    return nodes.map((g) => {
      const open = !collapsed.has(g.path);
      const aggs = visibleCols
        .map((c) => ({ c, a: aggOf(c) }))
        .filter((x): x is { c: DataGridColumn<T>; a: NonNullable<ReturnType<typeof aggOf>> } => !!x.a && !cs.groupBy.includes(x.c.key));
      return (
        <Fragment key={g.path}>
          <tr className="dg-group" data-depth={g.depth}>
            <td colSpan={colCount} className="dg-group__cell" style={{ '--depth': g.depth } as CSSProperties}>
              <button type="button" className="dg-group__toggle" aria-expanded={open} onClick={() => toggleGroup(g.path)} aria-label={`${open ? 'Recolher' : 'Expandir'} grupo ${colName(g.column)}: ${g.label || '(vazio)'}`}>
                <Icon name={open ? 'chevd' : 'chevr'} />
              </button>
              <span className="dg-group__label"><span className="dg-group__key">{colName(g.column)}:</span> {g.label || '(vazio)'}</span>
              <span className="dg-group__count">({g.rows.length})</span>
              {aggs.map(({ c, a }) => (
                <span key={c.key} className="dg-group__agg">{colName(c)} · {AGG_LABEL[a].toLowerCase()}: <b>{aggregate(c, g.rows, a)}</b></span>
              ))}
            </td>
          </tr>
          {open && (g.children ? groupRows(g.children) : g.rows.map((r) => dataRow(r, i++, g.depth + 1)))}
        </Fragment>
      );
    });
  }

  function stateRow(kind: 'error' | 'empty' | 'noresult') {
    const conf = {
      error: { icon: 'alert' as const, title: 'Não foi possível carregar os dados', desc: error ?? '', action: onRetry && { label: 'Tentar novamente', icon: 'refresh' as const, fn: onRetry } },
      empty: { icon: 'inbox' as const, title: emptyTitle, desc: emptyDescription, action: undefined },
      noresult: { icon: 'search' as const, title: 'Nenhum resultado encontrado', desc: 'Revise o termo da busca ou os filtros aplicados.', action: { label: 'Limpar filtros', icon: 'x' as const, fn: clearCriteria } },
    }[kind];
    return (
      <tr className="dg-state-row">
        <td colSpan={colCount}>
          <div className={cx('dg-state', kind === 'error' && 'is-error')} role={kind === 'error' ? 'alert' : 'status'}>
            <span className="dg-state__ico"><Icon name={conf.icon} /></span>
            <b className="t-h3">{conf.title}</b>
            {conf.desc && <span className="t-small">{conf.desc}</span>}
            {conf.action && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={conf.action.fn}><Icon name={conf.action.icon} />{conf.action.label}</button>
            )}
          </div>
        </td>
      </tr>
    );
  }

  const state: 'loading' | 'error' | 'empty' | 'noresult' | null =
    loading ? 'loading' : error ? 'error' : rows.length === 0 ? 'empty' : filtered.length === 0 ? 'noresult' : null;

  const activeFilterKeys = Object.keys(filters).filter((k) => byKey.has(k));
  const sizeLabel = (n: number) => String(n);
  const scopeCol = scope ? byKey.get(scope) : undefined;

  // Ações comuns primeiro, depois Ativar/Inativar, e as destrutivas no fim.
  const bulkAll = [
    ...bulkActions.filter((a) => !a.destructive),
    ...(hasToggle ? [{ key: '__on', label: 'Ativar todos', icon: 'checkc' as const }, { key: '__off', label: 'Inativar todos', icon: 'xc' as const }] : []),
    ...bulkActions.filter((a) => a.destructive),
  ];

  // "Totais" vai na 1ª coluna de dados quando ela não tem total próprio; senão, nas colunas de comando.
  const firstCol = visibleCols[0];
  const labelInFirst = !!firstCol && !aggOf(firstCol) && !firstCol.footer;

  const wrapStyle = maxHeight !== undefined ? { '--dg-max-h': typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight } as CSSProperties : undefined;

  return (
    <div ref={rootRef} className={cx('dg', `dg--${density}`, cards && !state && 'dg--cards', maxHeight != null && 'dg--sticky', onBatchSave && (pendingCount > 0 || batchError) && 'has-batch', className)}>
      {legend && legend.length > 0 && (
        <div className="dg-legend" aria-label="Legenda">
          <span className="dg-legend__lbl">Legenda:</span>
          {legend.map((l) => <StatusBadge key={l.label} s={l} />)}
        </div>
      )}

      {toolbar && (
        <div className={cx('dg-toolbar', dropHot && 'is-drop')} {...dropProps}>
          <div className="dg-toolbar__start">
            <div className="dg-search" role="search">
              <div className="input-wrap dg-search__term">
                <Icon name="search" />
                <input
                  className="input"
                  type="search"
                  aria-label={scopeCol ? `Buscar em ${colName(scopeCol)}` : 'Buscar resultados'}
                  placeholder={searchPlaceholder}
                  value={term}
                  maxLength={100}
                  onChange={(e) => setTerm(e.target.value)}
                />
              </div>
              <select className="select dg-search__scope" aria-label="Buscar na coluna" value={scope} onChange={(e) => setScope(e.target.value)}>
                <option value="">Em todas as colunas</option>
                {columns.filter((c) => c.searchable !== false).map((c) => <option key={c.key} value={c.key}>{colName(c)}</option>)}
              </select>
            </div>
            {activeFilterKeys.length > 0 && (
              <div className="dg-chips" role="group" aria-label="Filtros ativos">
                {activeFilterKeys.map((k) => {
                  const c = byKey.get(k)!;
                  return (
                    <span key={k} className="dg-chip">
                      <span><b>{colName(c)}:</b> {describeFilter(filters[k])}</span>
                      <button type="button" aria-label={`Remover filtro de ${colName(c)}`} title="Remover filtro" onClick={() => setFilters((f) => { const n = { ...f }; delete n[k]; return n; })}>
                        <Icon name="x" />
                      </button>
                    </span>
                  );
                })}
                <button type="button" className="btn btn-ghost btn-sm" onClick={clearCriteria}>Limpar filtros</button>
              </div>
            )}
          </div>
          <div className="dg-toolbar__end">
            {(onImport || onDownloadTemplate) && (
              <div className="dg-btn-group" role="group" aria-label="Importar e baixar modelo">
                {onImport && <button type="button" className="dg-icon-btn" aria-label={importLabel} title={importLabel} onClick={onImport}><Icon name="upload" /></button>}
                {onDownloadTemplate && <button type="button" className="dg-icon-btn" aria-label="Baixar modelo" title="Baixar modelo" onClick={onDownloadTemplate}><Icon name="download" /></button>}
              </div>
            )}
            {onExport && (
              <button type="button" className="btn btn-outline btn-icon dg-export" aria-label="Exportar" title="Exportar" aria-haspopup="menu" aria-expanded={!!exportAnchor} onClick={(e) => setExportAnchor(exportAnchor ? null : e.currentTarget)}>
                <Icon name="fileExport" />
              </button>
            )}
            <button type="button" className="btn btn-secondary btn-icon" aria-label="Configuração de colunas" title="Configuração de colunas" onClick={() => setColPanel(true)}>
              <Icon name="columns" />
            </button>
          </div>
        </div>
      )}

      {toolbar && (grouped || dragCol) && (
        <div className={cx('dg-groupbar', dropHot && 'is-drop')} {...dropProps}>
          {grouped ? (
            <>
              <span className="dg-groupbar__lbl">Agrupado por:</span>
              {groupCols.map((c, i) => (
                <span key={c.key} className="dg-chip dg-chip--group">
                  <span>{i > 0 && '› '}{colName(c)}</span>
                  <button type="button" aria-label={`Remover agrupamento ${colName(c)}`} title="Remover agrupamento" onClick={() => applyCols({ ...cs, groupBy: cs.groupBy.filter((k) => k !== c.key) })}>
                    <Icon name="x" />
                  </button>
                </span>
              ))}
              {dragCol && <span className="dg-groupbar__hint">Solte aqui para agrupar também por esta coluna</span>}
            </>
          ) : (
            <span className="dg-groupbar__hint"><Icon name="layers" /> Solte aqui para agrupar por esta coluna</span>
          )}
        </div>
      )}

      <div className={cx('dg-wrap', maxHeight !== undefined && 'has-max-h')} role="region" aria-label={`${label}: tabela`} tabIndex={0} style={wrapStyle}>
        <table className={cx('dg-table', striped && !rowTone && 'is-striped')} aria-busy={loading || undefined} aria-rowcount={state ? undefined : filtered.length + 1}>
          <caption className="mk-sr">{label}</caption>
          <thead>
            <tr>
              {hasSel && (
                <th scope="col" className="dg-th dg-cmd dg-cmd--select">
                  <label className="check dg-check">
                    <input
                      type="checkbox"
                      aria-label="Selecionar todos desta página"
                      checked={pageAll}
                      disabled={pageIds.length === 0}
                      ref={(el) => { if (el) el.indeterminate = !pageAll && pageSome; }}
                      onChange={togglePage}
                    />
                  </label>
                </th>
              )}
              {hasToggle && <th scope="col" className="dg-th dg-cmd dg-cmd--toggle">{activeToggle?.header ?? 'Situação'}</th>}
              {actStart && <th scope="col" className="dg-th dg-cmd dg-cmd--actions">Ações</th>}
              {visibleCols.map((c) => {
                const sortable = c.sortable !== false;
                const filterable = c.filterable ?? colType(c) !== 'id';
                const dir = sort?.key === c.key ? sort.dir : undefined;
                const nm = colName(c);
                const fActive = !!filters[c.key];
                return (
                  <th
                    key={c.key}
                    scope="col"
                    className={cx('dg-th', `dg-th--${colType(c)}`, dragCol === c.key && 'is-drag', !!c.width && 'has-w')}
                    aria-sort={dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : sortable ? 'none' : undefined}
                    style={c.width ? { '--col-w': typeof c.width === 'number' ? `${c.width}px` : c.width } as CSSProperties : undefined}
                    draggable={toolbar && canGroup(c)}
                    onDragStart={(e) => { e.dataTransfer.effectAllowed = 'copy'; e.dataTransfer.setData('text/plain', c.key); setDragCol(c.key); }}
                    onDragEnd={() => { setDragCol(null); setDropHot(false); }}
                    title={toolbar && canGroup(c) ? `Arraste para a barra acima para agrupar por ${nm}` : undefined}
                  >
                    <span className="dg-th__in">
                      {sortable ? (
                        <button
                          type="button"
                          className="dg-sort"
                          aria-label={`${nm}, ordenar ${dir === 'asc' ? 'decrescente' : dir === 'desc' ? 'sem ordem' : 'crescente'}`}
                          onClick={() => setSort(dir === undefined ? { key: c.key, dir: 'asc' } : dir === 'asc' ? { key: c.key, dir: 'desc' } : null)}
                        >
                          <span>{c.header}</span>
                          <Icon name={dir === 'asc' ? 'sortUp' : dir === 'desc' ? 'sortDown' : 'sortNone'} className={cx('dg-sort__ico', dir && 'is-on')} />
                        </button>
                      ) : <span>{c.header}</span>}
                      {filterable && toolbar && (
                        <button
                          type="button"
                          className={cx('dg-filter-btn', fActive && 'is-on')}
                          aria-label={`Filtrar ${nm}${fActive ? ' (filtro ativo)' : ''}`}
                          title={fActive ? `Filtro ativo: ${describeFilter(filters[c.key])}` : `Filtrar ${nm}`}
                          aria-haspopup="dialog"
                          aria-expanded={filterFor?.key === c.key}
                          onClick={(e) => setFilterFor(filterFor?.key === c.key ? null : { key: c.key, anchor: e.currentTarget })}
                        >
                          <Icon name="filter" />
                        </button>
                      )}
                    </span>
                  </th>
                );
              })}
              {hasActions && !actStart && <th scope="col" className="dg-th dg-cmd dg-cmd--actions">Ações</th>}
            </tr>
          </thead>
          <tbody>
            {state === 'loading' && Array.from({ length: loadingRows }, (_, i) => (
              <tr key={i} className="dg-row dg-row--skeleton" aria-hidden>
                {Array.from({ length: colCount }, (_, j) => <td key={j} className="dg-td"><span className="dg-skel" style={{ '--skel-w': `${50 + ((i * 7 + j * 13) % 45)}%` } as CSSProperties} /></td>)}
              </tr>
            ))}
            {state && state !== 'loading' && stateRow(state)}
            {!state && (grouped ? groupRows(groups) : pageRows.map((r, i) => dataRow(r, i)))}
          </tbody>
          {totals && !state && (
            <tfoot>
              <tr>
                {preCount > 0 && <td className={cx('dg-td', !labelInFirst && 'dg-total-lbl')} colSpan={preCount}>{labelInFirst ? '' : totalsLabel}</td>}
                {visibleCols.map((c, i) => {
                  const a = aggOf(c);
                  const showLabel = labelInFirst && i === 0;
                  return (
                    <td key={c.key} className={cx('dg-td', `dg-td--${colType(c)}`, (showLabel || c.footer) && 'dg-total-lbl')} title={a ? `${AGG_LABEL[a]} de ${colName(c)}` : undefined}>
                      {showLabel ? totalsLabel : c.footer ? c.footer(filtered) : a ? aggregate(c, filtered, a) : ''}
                    </td>
                  );
                })}
                {hasActions && !actStart && <td className="dg-td" />}
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {cards && !state && (
        <ul className="dg-cards" aria-label={label}>
          {pageRows.map((r) => {
            const id = rowId(r);
            const on = selected.has(id);
            const active = activeToggle ? activeToggle.isActive(r) : true;
            const statusCol = visibleCols.find((c) => c.status);
            const head = visibleCols[0];
            const lbl = labelOf(r);
            return (
              <li key={id} className={cx('dg-card', on && 'is-selected', !active && 'is-inactive')}>
                <div
                  className="dg-card__body"
                  role={detail ? 'button' : undefined}
                  tabIndex={detail ? 0 : undefined}
                  aria-label={detail ? `Ver detalhe de ${lbl}` : undefined}
                  onClick={(e) => { if (!isInteractive(e.target)) openDetail(r); }}
                  onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openDetail(r); } }}
                >
                  <div className="dg-card__hd">
                    <b>{head && cellContent(head, r)}</b>
                    {statusCol && statusCol !== head && cellContent(statusCol, r)}
                  </div>
                  <dl className="dg-card__dl">
                    {visibleCols.filter((c) => c !== head && c !== statusCol).map((c) => (
                      <div key={c.key}><dt>{colName(c)}</dt><dd>{cellContent(c, r) || '—'}</dd></div>
                    ))}
                  </dl>
                </div>
                {(hasSel || hasToggle || hasActions) && (
                  <div className="dg-card__ft">
                    {hasSel && (
                      <label className="check dg-check">
                        <input type="checkbox" checked={on} aria-label={`Selecionar ${lbl}`} onChange={() => { const n = new Set(selected); if (on) n.delete(id); else n.add(id); setSel(n); }} />
                        Selecionar
                      </label>
                    )}
                    {hasToggle && (
                      <label className="mk-switch-label dg-card__toggle">
                        <span className="switch dg-switch"><input type="checkbox" role="switch" checked={active} onChange={() => requestToggle([r], !active)} /></span>
                        {active ? 'Ativo' : 'Inativo'}
                      </label>
                    )}
                    {hasActions && actionsCell(r)}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {!state && (
        <div className="dg-pager">
          <div className="dg-sizes" role="group" aria-label="Itens por página">
            <span className="t-small dg-sizes__lbl">Itens por página</span>
            {pageSizes.map((n) => (
              <button key={n} type="button" className={cx('dg-sizes__btn', n === pageSize && 'is-on')} aria-pressed={n === pageSize} onClick={() => setPageSize(n)} disabled={grouped}>
                {sizeLabel(n)}
              </button>
            ))}
          </div>
          <select className="select dg-sizes-select" aria-label="Itens por página" value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))} disabled={grouped}>
            {pageSizes.map((n) => <option key={n} value={n}>{n} por página</option>)}
          </select>
          <nav className="dg-pager__nav" aria-label="Paginação">
            <span className="t-small dg-pager__sum" aria-live="polite">
              Página {curPage} de {totalPages} ({filtered.length} {filtered.length === 1 ? 'item' : 'itens'}{grouped ? ', agrupado' : ''})
            </span>
            <button type="button" className="dg-page" aria-label="Página anterior" disabled={curPage <= 1} onClick={() => setPage(curPage - 1)}><Icon name="chevl" /></button>
            {pageList(curPage, totalPages).map((p, i) => (p === 'gap'
              ? <span key={`g${i}`} className="dg-page dg-page--gap" aria-hidden>…</span>
              : <button key={p} type="button" className={cx('dg-page', p === curPage && 'is-on')} aria-label={`Página ${p}`} aria-current={p === curPage ? 'page' : undefined} onClick={() => setPage(p)}>{p}</button>))}
            <button type="button" className="dg-page" aria-label="Próxima página" disabled={curPage >= totalPages} onClick={() => setPage(curPage + 1)}><Icon name="chevr" /></button>
          </nav>
        </div>
      )}

      {hasSel && selected.size > 0 && (
        <div ref={bulkRef} className="dg-bulk" role="region" aria-label="Ações em massa">
          <div className="dg-bulk__info">
            <b aria-live="polite">{selected.size} {selected.size === 1 ? 'selecionado' : 'selecionados'}</b>
            {selectedRows.length < filtered.length && (
              <button type="button" className="dg-bulk__all" onClick={() => setSel(new Set(filtered.map(rowId)))}>
                Selecionar todos os {filtered.length}
              </button>
            )}
          </div>
          <div className="dg-bulk__actions">
            {bulkAll.map((a) => (
              <button
                key={a.key}
                type="button"
                className={cx('btn btn-sm', 'destructive' in a && a.destructive ? 'btn-danger' : 'btn-secondary')}
                onClick={() => {
                  if (a.key === '__on') requestToggle(selectedRows, true);
                  else if (a.key === '__off') requestToggle(selectedRows, false);
                  else onBulkAction?.(a.key, selectedRows);
                }}
              >
                {a.icon && <Icon name={a.icon} />}{a.label}
              </button>
            ))}
          </div>
          <span className="dg-bulk__div" aria-hidden />
          <button type="button" className="dg-icon-btn dg-bulk__close" aria-label="Limpar seleção" title="Limpar seleção (Esc)" onClick={() => setSel(new Set())}>
            <Icon name="x" />
          </button>
        </div>
      )}

      {onBatchSave && (pendingCount > 0 || batchError) && (
        <div className="dg-batch" role="region" aria-label="Alterações não salvas">
          <div className="dg-batch__info">
            <b aria-live="polite">{pendingCount} {pendingCount === 1 ? 'alteração não salva' : 'alterações não salvas'}</b>
            {batchError && <span className="dg-batch__err" role="alert"><Icon name="alert" />{batchError.msg}</span>}
          </div>
          <div className="dg-batch__actions">
            <button type="button" className="btn btn-ghost btn-sm" disabled={batchBusy} onClick={cancelBatch}>Cancelar</button>
            <button type="button" className="btn btn-primary btn-sm" disabled={batchBusy || pendingCount === 0} onClick={saveBatch}>
              {batchBusy && <span className="spin" aria-hidden />}Salvar
            </button>
          </div>
          {batchBusy && <span className="mk-sr" role="status">Salvando</span>}
        </div>
      )}

      {filterFor && byKey.get(filterFor.key) && (
        <FilterPopover
          column={byKey.get(filterFor.key)!}
          rows={rows.filter((r) => passes(r, filterFor.key))}
          current={filters[filterFor.key]}
          anchor={filterFor.anchor}
          onClose={() => setFilterFor(null)}
          onApply={(f) => setFilters((cur) => { const n = { ...cur }; if (f) n[filterFor.key] = f; else delete n[filterFor.key]; return n; })}
        />
      )}

      {menuFor && (
        <Menu
          open
          anchor={menuFor.anchor}
          align="end"
          onClose={() => setMenuFor(null)}
          items={(rowActions?.(menuFor.row) ?? []).slice(2).map((a, i) => ({
            key: a.key, label: a.label, icon: a.icon, destructive: a.destructive, disabled: !!a.disabledReason, dividerBefore: i > 0 && !!a.destructive,
          }))}
          onSelect={(k) => onRowAction?.(k, menuFor.row)}
        />
      )}

      {onExport && (
        <Menu
          open={!!exportAnchor}
          anchor={exportAnchor}
          align="end"
          onClose={() => setExportAnchor(null)}
          items={[
            { key: 'csv', label: 'Exportar para CSV', icon: 'fileExport' },
            { key: 'pdf', label: 'Exportar para PDF', icon: 'fileExport' },
            { key: 'xlsx', label: 'Exportar para Excel', icon: 'fileExport' },
          ]}
          onSelect={(k) => onExport(k as ExportFormat, sorted, visibleCols)}
        />
      )}

      <ColumnPanel open={colPanel} onClose={() => setColPanel(false)} columns={columns} state={cs} defaults={defaults} onApply={applyCols} />

      <SidePanel open={!!detailRow} onClose={() => setDetailRow(null)} title={detailRow ? (detailTitle?.(detailRow) ?? labelOf(detailRow)) : ''}>
        {detailRow && (renderDetail ? renderDetail(detailRow) : (
          <dl className="dg-detail">
            {columns.map((c) => (
              <div key={c.key}><dt>{colName(c)}</dt><dd>{cellContent(c, detailRow) || '—'}</dd></div>
            ))}
          </dl>
        ))}
      </SidePanel>

      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        tone="danger"
        title={confirm && confirm.rows.length > 1 ? `Inativar ${confirm.rows.length} ${noun.plural}` : `Inativar ${noun.singular}`}
        description={confirm && (confirm.rows.length === 1
          ? `${labelOf(confirm.rows[0])} fica inativo e pode ser ativado de novo depois.`
          : `Os ${confirm.rows.length} ${noun.plural} selecionados ficam inativos e podem ser ativados de novo depois.`)}
        actions={(
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setConfirm(null)}>Cancelar</button>
            <button type="button" className="btn btn-danger" onClick={() => { if (confirm) activeToggle?.onChange(confirm.rows, false); setConfirm(null); }}>Inativar</button>
          </>
        )}
      />
    </div>
  );
}

/** Gera CSV (separador `;`, pt-BR) com o texto exibido das colunas. Útil para `onExport`. */
export function toCsv<T>(rows: T[], columns: DataGridColumn<T>[]) {
  const esc = (s: string) => (/[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const head = columns.map((c) => esc(colName(c))).join(';');
  const body = rows.map((r) => columns.map((c) => esc(displayText(c, r))).join(';'));
  return '﻿' + [head, ...body].join('\r\n');
}

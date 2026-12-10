import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, } from 'react';
import { cx } from '../../cx';
import { Icon } from '../Icon';
import { Modal } from '../Overlay';
import { CellEditor, editorOf, fromInput, isEditable, isInline, toInput } from './CellEditor';
import { ColumnPanel } from './ColumnPanel';
import { FilterPopover } from './FilterPopover';
import { AGG_LABEL, aggOf, aggregate, buildGroups, colName, colType, describeFilter, displayText, matchesFilter, matchesSearch, pageList, rawValue, sortRows, } from './logic';
import { Menu, SidePanel } from '../Popover';
const TONE_ICON = {
    success: 'checkc', warning: 'alert', danger: 'xc', info: 'info', neutral: 'clock',
};
function StatusBadge({ s }) {
    return (_jsxs("span", { className: cx('badge', 'nodot', s.tone === 'neutral' ? 'b-neutral' : `b-${s.tone}`), children: [_jsx(Icon, { name: s.icon ?? TONE_ICON[s.tone] }), s.label] }));
}
function isInteractive(t) {
    return t instanceof Element && !!t.closest('button,a,input,select,textarea,label,[role="switch"],.dg-td--editable');
}
const cellKey = (id, key) => `${id}${key}`;
/**
 * Grade de dados completa do kit: busca por coluna, filtros estruturados, ordenação,
 * agrupamento por arraste, configuração de colunas, seleção com ações em massa,
 * situação Ativo/Inativo, ações por linha, totais, paginação, detalhe e cards no celular.
 * Os dados ficam no cliente: passe todas as linhas em `rows`.
 */
export function DataGrid(props) {
    const { rows, columns, rowId, label = 'Registros', density = 'sm', striped, rowTone, legend, maxHeight, selection, bulkActions = [], onBulkAction, rowActions, onRowAction, actionsColumn = 'end', activeToggle, totals, totalsLabel = 'Totais', onCellEdit, editable = true, onBatchSave, detail = true, renderDetail, detailTitle, pageSizes = [10, 20, 50, 100], defaultPageSize, defaultSort, toolbar = true, searchPlaceholder = 'Buscar resultados…', onImport, importLabel = 'Importar planilha', onDownloadTemplate, onExport, storageKey, cards = true, loading, loadingRows = 5, error, onRetry, emptyTitle = 'Nenhum registro', emptyDescription = 'Ainda não há registros para mostrar.', className, } = props;
    /* ---------- colunas ---------- */
    const byKey = useMemo(() => new Map(columns.map((c) => [c.key, c])), [columns]);
    const defaults = useMemo(() => ({
        visible: columns.filter((c) => !c.defaultHidden).map((c) => c.key),
        hidden: columns.filter((c) => c.defaultHidden).map((c) => c.key),
        groupBy: [],
    }), [columns]);
    const [colState, setColState] = useState(() => {
        if (storageKey) {
            try {
                const s = JSON.parse(localStorage.getItem(`${storageKey}:colunas`) ?? 'null');
                if (s && Array.isArray(s.visible))
                    return s;
            }
            catch { /* configuração salva ilegível: usa o padrão */ }
        }
        return defaults;
    });
    // Colunas novas (ou removidas) desde a configuração salva.
    const cs = useMemo(() => {
        const known = new Set([...colState.visible, ...colState.hidden]);
        return {
            visible: [...colState.visible.filter((k) => byKey.has(k)), ...defaults.visible.filter((k) => !known.has(k))],
            hidden: [...colState.hidden.filter((k) => byKey.has(k)), ...defaults.hidden.filter((k) => !known.has(k))],
            groupBy: colState.groupBy.filter((k) => byKey.has(k)),
        };
    }, [colState, byKey, defaults]);
    const applyCols = useCallback((s) => {
        setColState(s);
        if (storageKey) {
            try {
                localStorage.setItem(`${storageKey}:colunas`, JSON.stringify(s));
            }
            catch { /* sem espaço */ }
        }
    }, [storageKey]);
    const visibleCols = cs.visible.map((k) => byKey.get(k)).filter(Boolean);
    const groupCols = cs.groupBy.map((k) => byKey.get(k)).filter(Boolean);
    const labelOf = useCallback((r) => {
        if (props.rowLabel)
            return props.rowLabel(r);
        const c = columns.find((x) => colType(x) === 'id') ?? visibleCols[0] ?? columns[0];
        return c ? displayText(c, r) : rowId(r);
    }, [props, columns, visibleCols, rowId]);
    /* ---------- busca, filtros, ordem ---------- */
    const [term, setTerm] = useState('');
    const [scope, setScope] = useState('');
    const [filters, setFilters] = useState({});
    const [sort, setSort] = useState(defaultSort ?? null);
    const searchCols = useMemo(() => (scope ? [byKey.get(scope)].filter(Boolean) : columns.filter((c) => c.searchable !== false)), [scope, byKey, columns]);
    const passes = useCallback((r, skipFilter) => {
        if (!matchesSearch(r, searchCols, term))
            return false;
        for (const [k, f] of Object.entries(filters)) {
            if (k === skipFilter)
                continue;
            const c = byKey.get(k);
            if (c && !matchesFilter(c, r, f))
                return false;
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
    const [collapsed, setCollapsed] = useState(new Set());
    const toggleGroup = (path) => setCollapsed((s) => { const n = new Set(s); if (n.has(path))
        n.delete(path);
    else
        n.add(path); return n; });
    /* ---------- seleção ---------- */
    const selected = useMemo(() => new Set(selection?.selectedIds ?? []), [selection?.selectedIds]);
    const selectedRows = useMemo(() => rows.filter((r) => selected.has(rowId(r))), [rows, selected, rowId]);
    const setSel = (ids) => selection?.onChange([...ids]);
    const pageIds = pageRows.map(rowId);
    const pageAll = pageIds.length > 0 && pageIds.every((id) => selected.has(id));
    const pageSome = pageIds.some((id) => selected.has(id));
    function togglePage() {
        const n = new Set(selected);
        pageIds.forEach((id) => (pageAll ? n.delete(id) : n.add(id)));
        setSel(n);
    }
    /* ---------- sobreposições ---------- */
    const [filterFor, setFilterFor] = useState(null);
    const [menuFor, setMenuFor] = useState(null);
    const [exportAnchor, setExportAnchor] = useState(null);
    const [detailRow, setDetailRow] = useState(null);
    const [colPanel, setColPanel] = useState(false);
    const [confirm, setConfirm] = useState(null);
    const [dragCol, setDragCol] = useState(null);
    const [dropHot, setDropHot] = useState(false);
    const rootRef = useRef(null);
    const bulkRef = useRef(null);
    /* ---------- edição de célula ---------- */
    const canEdit = !!onCellEdit && editable;
    const [editing, setEditing] = useState(null);
    const lastEdited = useRef(null);
    useEffect(() => { if (!canEdit)
        setEditing(null); }, [canEdit]);
    // Ao fechar o campo, o foco volta para a célula.
    useEffect(() => {
        if (editing) {
            lastEdited.current = editing;
            return;
        }
        const k = lastEdited.current;
        lastEdited.current = null;
        if (!k)
            return;
        const td = rootRef.current?.querySelector(`td[data-cell="${CSS.escape(k)}"]`);
        td?.focus({ preventScroll: true });
    }, [editing]);
    function moveEdit(from, dir) {
        const cells = Array.from(rootRef.current?.querySelectorAll('tbody td.dg-td--editable') ?? []);
        const i = cells.findIndex((td) => td.dataset.cell === from);
        const next = cells[i + dir];
        if (next?.dataset.cell)
            setEditing(next.dataset.cell);
        else
            setEditing(null);
    }
    async function saveCell(r, c, value) {
        const res = await onCellEdit?.({ row: r, key: c.key, value, previous: rawValue(c, r) });
        if (typeof res === 'string' && res)
            return res;
        setEditing(null);
        return null;
    }
    /* ---------- campos sempre visíveis (alterações pendentes) ---------- */
    const [pending, setPending] = useState({});
    const [batchError, setBatchError] = useState(null);
    const [batchBusy, setBatchBusy] = useState(false);
    const rowById = useMemo(() => new Map(rows.map((r) => [rowId(r), r])), [rows, rowId]);
    // Pendências de linhas que saíram dos dados (ou que voltaram ao valor original após gravar).
    useEffect(() => {
        setPending((p) => {
            let changed = false;
            const n = {};
            for (const [k, v] of Object.entries(p)) {
                const r = rowById.get(v.id);
                const c = byKey.get(v.key);
                if (!r || !c || v.text === toInput(c, r, editorOf(c)).text) {
                    changed = true;
                    continue;
                }
                n[k] = v;
            }
            return changed ? n : p;
        });
    }, [rowById, byKey]);
    const pendingCount = Object.keys(pending).length;
    function setInline(r, c, text) {
        const id = rowId(r);
        const ck = cellKey(id, c.key);
        const base = toInput(c, r, editorOf(c)).text;
        setPending((p) => {
            const n = { ...p };
            if (text === base)
                delete n[ck];
            else
                n[ck] = { id, key: c.key, text };
            return n;
        });
        setBatchError((e) => (e && e.cells.includes(ck) ? null : e));
    }
    function cancelBatch() {
        const first = Object.keys(pending)[0];
        setPending({});
        setBatchError(null);
        if (first)
            focusInline(first);
    }
    function focusInline(ck) {
        setTimeout(() => {
            rootRef.current?.querySelector(`td[data-inline="${CSS.escape(ck)}"] input, td[data-inline="${CSS.escape(ck)}"] select`)?.focus();
        }, 0);
    }
    async function saveBatch() {
        if (batchBusy || !onBatchSave)
            return;
        const changes = [];
        for (const [ck, p] of Object.entries(pending)) {
            const r = rowById.get(p.id);
            const c = byKey.get(p.key);
            if (!r || !c)
                continue;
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
        let res;
        try {
            res = await onBatchSave(changes);
        }
        catch {
            res = 'Não foi possível salvar. Tente de novo.';
        }
        setBatchBusy(false);
        if (typeof res === 'string' && res) {
            setBatchError({ msg: res, cells: [] });
            return;
        }
        const first = Object.keys(pending)[0];
        setPending({});
        setBatchError(null);
        if (first && rootRef.current?.querySelector('.dg-batch')?.contains(document.activeElement))
            focusInline(first);
    }
    function inlineField(c, r, ck, lbl) {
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
            return (_jsxs("select", { ...common, value: text, onChange: (e) => setInline(r, c, e.target.value), children: [!has && _jsx("option", { value: text, children: text || 'Selecione' }), opts.map((o) => _jsx("option", { value: o.value, children: o.label }, o.value))] }));
        }
        return (_jsx("input", { ...common, type: kind === 'date' ? (init.withTime ? 'datetime-local' : 'date') : 'text', inputMode: kind === 'number' ? 'decimal' : undefined, maxLength: kind === 'text' || kind === 'number' ? 200 : undefined, autoComplete: "off", value: text, onChange: (e) => setInline(r, c, e.target.value) }));
    }
    // Esc limpa a seleção quando o foco está na grade ou na barra de ações em massa e nada está aberto.
    useEffect(() => {
        if (!selection || selected.size === 0)
            return;
        function onKey(e) {
            if (e.key !== 'Escape' || filterFor || menuFor || exportAnchor || detailRow || colPanel || confirm)
                return;
            const a = document.activeElement;
            if (!rootRef.current?.contains(a) && !bulkRef.current?.contains(a))
                return;
            selection.onChange([]);
            rootRef.current?.querySelector('thead .dg-cmd--select input')?.focus();
        }
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [selection, selected.size, filterFor, menuFor, exportAnchor, detailRow, colPanel, confirm]);
    /* ---------- agrupamento por arraste ---------- */
    const canGroup = (c) => c.groupable ?? !['id', 'number'].includes(colType(c));
    function addGroup(key) {
        if (cs.groupBy.includes(key))
            return;
        applyCols({ ...cs, groupBy: [...cs.groupBy, key] });
    }
    const dropProps = toolbar ? {
        onDragOver: (e) => { if (dragCol) {
            e.preventDefault();
            setDropHot(true);
        } },
        onDragLeave: (e) => { if (!e.currentTarget.contains(e.relatedTarget))
            setDropHot(false); },
        onDrop: (e) => { e.preventDefault(); if (dragCol)
            addGroup(dragCol); setDragCol(null); setDropHot(false); },
    } : {};
    /* ---------- situação ---------- */
    const noun = activeToggle?.noun ?? { singular: 'registro', plural: 'registros' };
    function requestToggle(rs, active) {
        if (!activeToggle)
            return;
        if (active)
            activeToggle.onChange(rs, true);
        else
            setConfirm({ rows: rs, active: false });
    }
    /* ---------- colunas de comando ---------- */
    const hasSel = !!selection;
    const hasToggle = !!activeToggle;
    const hasActions = !!rowActions;
    const cmdCount = (hasSel ? 1 : 0) + (hasToggle ? 1 : 0) + (hasActions ? 1 : 0);
    const colCount = cmdCount + visibleCols.length;
    const actStart = hasActions && actionsColumn === 'start';
    const preCount = (hasSel ? 1 : 0) + (hasToggle ? 1 : 0) + (actStart ? 1 : 0);
    function actionsCell(r) {
        const acts = rowActions?.(r) ?? [];
        const inline = acts.slice(0, 2);
        const more = acts.slice(2);
        const lbl = labelOf(r);
        return (_jsxs("span", { className: "dg-actions", children: [inline.map((a) => (_jsx("button", { type: "button", className: cx('dg-icon-btn', a.destructive && 'is-danger'), "aria-label": `${a.label} ${lbl}${a.disabledReason ? `. ${a.disabledReason}` : ''}`, "aria-disabled": a.disabledReason ? true : undefined, title: a.disabledReason ?? a.label, onClick: () => { if (!a.disabledReason)
                        onRowAction?.(a.key, r); }, children: _jsx(Icon, { name: a.icon }) }, a.key))), more.length > 0 && (_jsx("button", { type: "button", className: "dg-icon-btn", "aria-label": `Mais ações de ${lbl}`, title: "Mais a\u00E7\u00F5es", "aria-haspopup": "menu", "aria-expanded": menuFor?.row === r, onClick: (e) => setMenuFor({ row: r, anchor: e.currentTarget }), children: _jsx(Icon, { name: "more" }) }))] }));
    }
    function cellContent(c, r) {
        if (c.status) {
            const s = c.status(r);
            return s ? _jsx(StatusBadge, { s: s }) : null;
        }
        if (c.render)
            return c.render(r);
        return displayText(c, r);
    }
    const tdClass = (c) => cx('dg-td', `dg-td--${colType(c)}`);
    function openDetail(r) { if (detail)
        setDetailRow(r); }
    function dataRow(r, i, depth = 0) {
        const id = rowId(r);
        const on = selected.has(id);
        const active = activeToggle ? activeToggle.isActive(r) : true;
        const tone = rowTone?.(r);
        const lbl = labelOf(r);
        return (_jsxs("tr", { className: cx('dg-row', on && 'is-selected', !active && 'is-inactive', tone && `dg-row--${tone}`, striped && i % 2 === 1 && 'is-odd', detail && 'is-clickable'), tabIndex: detail ? 0 : undefined, "aria-selected": hasSel ? on : undefined, onClick: (e) => { if (!isInteractive(e.target))
                openDetail(r); }, onKeyDown: (e) => {
                if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    openDetail(r);
                }
            }, children: [hasSel && (_jsx("td", { className: "dg-td dg-cmd dg-cmd--select", children: _jsx("label", { className: "check dg-check", children: _jsx("input", { type: "checkbox", checked: on, "aria-label": `Selecionar ${lbl}`, onChange: () => { const n = new Set(selected); if (on)
                                n.delete(id);
                            else
                                n.add(id); setSel(n); } }) }) })), hasToggle && (_jsx("td", { className: "dg-td dg-cmd dg-cmd--toggle", children: _jsx("span", { className: "switch dg-switch", children: _jsx("input", { type: "checkbox", role: "switch", checked: active, "aria-label": `Situação de ${lbl}`, title: active ? 'Inativar' : 'Ativar', onChange: () => requestToggle([r], !active) }) }) })), actStart && _jsx("td", { className: "dg-td dg-cmd dg-cmd--actions", children: actionsCell(r) }), visibleCols.map((c, ci) => {
                    const ck = cellKey(id, c.key);
                    if (onBatchSave && isInline(c, r)) {
                        return (_jsx("td", { className: cx(tdClass(c), 'dg-td--inline', pending[ck] && 'is-dirty', ci === 0 && depth > 0 && 'is-nested'), style: ci === 0 && depth ? { '--depth': depth } : undefined, "data-inline": ck, children: inlineField(c, r, ck, lbl) }, c.key));
                    }
                    const ed = canEdit && isEditable(c, r);
                    const open = ed && editing === ck;
                    return (_jsx("td", { className: cx(tdClass(c), ed && 'dg-td--editable', open && 'is-editing', ci === 0 && depth > 0 && 'is-nested'), style: ci === 0 && depth ? { '--depth': depth } : undefined, "data-cell": ed ? ck : undefined, tabIndex: ed && !open ? 0 : undefined, "aria-label": ed && !open ? `${colName(c)}: ${displayText(c, r) || 'vazio'}. Enter para editar` : undefined, title: ed && !open ? 'Clique para editar' : undefined, onClick: ed && !open ? () => setEditing(ck) : undefined, onKeyDown: ed && !open ? (e) => {
                            if (e.key === 'Enter' || e.key === 'F2') {
                                e.preventDefault();
                                e.stopPropagation();
                                setEditing(ck);
                            }
                        } : undefined, children: open ? (_jsx(CellEditor, { column: c, row: r, rowLabel: lbl, onSave: (v) => saveCell(r, c, v), onCancel: () => setEditing(null), onMove: (dir) => moveEdit(ck, dir) })) : (_jsxs(_Fragment, { children: [cellContent(c, r), ed && _jsx(Icon, { name: "edit", className: "dg-td__pen" })] })) }, c.key));
                }), hasActions && !actStart && _jsx("td", { className: "dg-td dg-cmd dg-cmd--actions", children: actionsCell(r) })] }, id));
    }
    function groupRows(nodes) {
        let i = 0;
        return nodes.map((g) => {
            const open = !collapsed.has(g.path);
            const aggs = visibleCols
                .map((c) => ({ c, a: aggOf(c) }))
                .filter((x) => !!x.a && !cs.groupBy.includes(x.c.key));
            return (_jsxs(Fragment, { children: [_jsx("tr", { className: "dg-group", "data-depth": g.depth, children: _jsxs("td", { colSpan: colCount, className: "dg-group__cell", style: { '--depth': g.depth }, children: [_jsx("button", { type: "button", className: "dg-group__toggle", "aria-expanded": open, onClick: () => toggleGroup(g.path), "aria-label": `${open ? 'Recolher' : 'Expandir'} grupo ${colName(g.column)}: ${g.label || '(vazio)'}`, children: _jsx(Icon, { name: open ? 'chevd' : 'chevr' }) }), _jsxs("span", { className: "dg-group__label", children: [_jsxs("span", { className: "dg-group__key", children: [colName(g.column), ":"] }), " ", g.label || '(vazio)'] }), _jsxs("span", { className: "dg-group__count", children: ["(", g.rows.length, ")"] }), aggs.map(({ c, a }) => (_jsxs("span", { className: "dg-group__agg", children: [colName(c), " \u00B7 ", AGG_LABEL[a].toLowerCase(), ": ", _jsx("b", { children: aggregate(c, g.rows, a) })] }, c.key)))] }) }), open && (g.children ? groupRows(g.children) : g.rows.map((r) => dataRow(r, i++, g.depth + 1)))] }, g.path));
        });
    }
    function stateRow(kind) {
        const conf = {
            error: { icon: 'alert', title: 'Não foi possível carregar os dados', desc: error ?? '', action: onRetry && { label: 'Tentar novamente', icon: 'refresh', fn: onRetry } },
            empty: { icon: 'inbox', title: emptyTitle, desc: emptyDescription, action: undefined },
            noresult: { icon: 'search', title: 'Nenhum resultado encontrado', desc: 'Revise o termo da busca ou os filtros aplicados.', action: { label: 'Limpar filtros', icon: 'x', fn: clearCriteria } },
        }[kind];
        return (_jsx("tr", { className: "dg-state-row", children: _jsx("td", { colSpan: colCount, children: _jsxs("div", { className: cx('dg-state', kind === 'error' && 'is-error'), role: kind === 'error' ? 'alert' : 'status', children: [_jsx("span", { className: "dg-state__ico", children: _jsx(Icon, { name: conf.icon }) }), _jsx("b", { className: "t-h3", children: conf.title }), conf.desc && _jsx("span", { className: "t-small", children: conf.desc }), conf.action && (_jsxs("button", { type: "button", className: "btn btn-secondary btn-sm", onClick: conf.action.fn, children: [_jsx(Icon, { name: conf.action.icon }), conf.action.label] }))] }) }) }));
    }
    const state = loading ? 'loading' : error ? 'error' : rows.length === 0 ? 'empty' : filtered.length === 0 ? 'noresult' : null;
    const activeFilterKeys = Object.keys(filters).filter((k) => byKey.has(k));
    const sizeLabel = (n) => String(n);
    const scopeCol = scope ? byKey.get(scope) : undefined;
    // Ações comuns primeiro, depois Ativar/Inativar, e as destrutivas no fim.
    const bulkAll = [
        ...bulkActions.filter((a) => !a.destructive),
        ...(hasToggle ? [{ key: '__on', label: 'Ativar todos', icon: 'checkc' }, { key: '__off', label: 'Inativar todos', icon: 'xc' }] : []),
        ...bulkActions.filter((a) => a.destructive),
    ];
    // "Totais" vai na 1ª coluna de dados quando ela não tem total próprio; senão, nas colunas de comando.
    const firstCol = visibleCols[0];
    const labelInFirst = !!firstCol && !aggOf(firstCol) && !firstCol.footer;
    const wrapStyle = maxHeight !== undefined ? { '--dg-max-h': typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight } : undefined;
    return (_jsxs("div", { ref: rootRef, className: cx('dg', `dg--${density}`, cards && !state && 'dg--cards', maxHeight != null && 'dg--sticky', onBatchSave && (pendingCount > 0 || batchError) && 'has-batch', className), children: [legend && legend.length > 0 && (_jsxs("div", { className: "dg-legend", "aria-label": "Legenda", children: [_jsx("span", { className: "dg-legend__lbl", children: "Legenda:" }), legend.map((l) => _jsx(StatusBadge, { s: l }, l.label))] })), toolbar && (_jsxs("div", { className: cx('dg-toolbar', dropHot && 'is-drop'), ...dropProps, children: [_jsxs("div", { className: "dg-toolbar__start", children: [_jsxs("div", { className: "dg-search", role: "search", children: [_jsxs("div", { className: "input-wrap dg-search__term", children: [_jsx(Icon, { name: "search" }), _jsx("input", { className: "input", type: "search", "aria-label": scopeCol ? `Buscar em ${colName(scopeCol)}` : 'Buscar resultados', placeholder: searchPlaceholder, value: term, maxLength: 100, onChange: (e) => setTerm(e.target.value) })] }), _jsxs("select", { className: "select dg-search__scope", "aria-label": "Buscar na coluna", value: scope, onChange: (e) => setScope(e.target.value), children: [_jsx("option", { value: "", children: "Em todas as colunas" }), columns.filter((c) => c.searchable !== false).map((c) => _jsx("option", { value: c.key, children: colName(c) }, c.key))] })] }), activeFilterKeys.length > 0 && (_jsxs("div", { className: "dg-chips", role: "group", "aria-label": "Filtros ativos", children: [activeFilterKeys.map((k) => {
                                        const c = byKey.get(k);
                                        return (_jsxs("span", { className: "dg-chip", children: [_jsxs("span", { children: [_jsxs("b", { children: [colName(c), ":"] }), " ", describeFilter(filters[k])] }), _jsx("button", { type: "button", "aria-label": `Remover filtro de ${colName(c)}`, title: "Remover filtro", onClick: () => setFilters((f) => { const n = { ...f }; delete n[k]; return n; }), children: _jsx(Icon, { name: "x" }) })] }, k));
                                    }), _jsx("button", { type: "button", className: "btn btn-ghost btn-sm", onClick: clearCriteria, children: "Limpar filtros" })] }))] }), _jsxs("div", { className: "dg-toolbar__end", children: [(onImport || onDownloadTemplate) && (_jsxs("div", { className: "dg-btn-group", role: "group", "aria-label": "Importar e baixar modelo", children: [onImport && _jsx("button", { type: "button", className: "dg-icon-btn", "aria-label": importLabel, title: importLabel, onClick: onImport, children: _jsx(Icon, { name: "upload" }) }), onDownloadTemplate && _jsx("button", { type: "button", className: "dg-icon-btn", "aria-label": "Baixar modelo", title: "Baixar modelo", onClick: onDownloadTemplate, children: _jsx(Icon, { name: "download" }) })] })), onExport && (_jsx("button", { type: "button", className: "btn btn-outline btn-icon dg-export", "aria-label": "Exportar", title: "Exportar", "aria-haspopup": "menu", "aria-expanded": !!exportAnchor, onClick: (e) => setExportAnchor(exportAnchor ? null : e.currentTarget), children: _jsx(Icon, { name: "fileExport" }) })), _jsx("button", { type: "button", className: "btn btn-secondary btn-icon", "aria-label": "Configura\u00E7\u00E3o de colunas", title: "Configura\u00E7\u00E3o de colunas", onClick: () => setColPanel(true), children: _jsx(Icon, { name: "columns" }) })] })] })), toolbar && (grouped || dragCol) && (_jsx("div", { className: cx('dg-groupbar', dropHot && 'is-drop'), ...dropProps, children: grouped ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "dg-groupbar__lbl", children: "Agrupado por:" }), groupCols.map((c, i) => (_jsxs("span", { className: "dg-chip dg-chip--group", children: [_jsxs("span", { children: [i > 0 && '› ', colName(c)] }), _jsx("button", { type: "button", "aria-label": `Remover agrupamento ${colName(c)}`, title: "Remover agrupamento", onClick: () => applyCols({ ...cs, groupBy: cs.groupBy.filter((k) => k !== c.key) }), children: _jsx(Icon, { name: "x" }) })] }, c.key))), dragCol && _jsx("span", { className: "dg-groupbar__hint", children: "Solte aqui para agrupar tamb\u00E9m por esta coluna" })] })) : (_jsxs("span", { className: "dg-groupbar__hint", children: [_jsx(Icon, { name: "layers" }), " Solte aqui para agrupar por esta coluna"] })) })), _jsx("div", { className: cx('dg-wrap', maxHeight !== undefined && 'has-max-h'), role: "region", "aria-label": `${label}: tabela`, tabIndex: 0, style: wrapStyle, children: _jsxs("table", { className: cx('dg-table', striped && !rowTone && 'is-striped'), "aria-busy": loading || undefined, "aria-rowcount": state ? undefined : filtered.length + 1, children: [_jsx("caption", { className: "mk-sr", children: label }), _jsx("thead", { children: _jsxs("tr", { children: [hasSel && (_jsx("th", { scope: "col", className: "dg-th dg-cmd dg-cmd--select", children: _jsx("label", { className: "check dg-check", children: _jsx("input", { type: "checkbox", "aria-label": "Selecionar todos desta p\u00E1gina", checked: pageAll, disabled: pageIds.length === 0, ref: (el) => { if (el)
                                                    el.indeterminate = !pageAll && pageSome; }, onChange: togglePage }) }) })), hasToggle && _jsx("th", { scope: "col", className: "dg-th dg-cmd dg-cmd--toggle", children: activeToggle?.header ?? 'Situação' }), actStart && _jsx("th", { scope: "col", className: "dg-th dg-cmd dg-cmd--actions", children: "A\u00E7\u00F5es" }), visibleCols.map((c) => {
                                        const sortable = c.sortable !== false;
                                        const filterable = c.filterable ?? colType(c) !== 'id';
                                        const dir = sort?.key === c.key ? sort.dir : undefined;
                                        const nm = colName(c);
                                        const fActive = !!filters[c.key];
                                        return (_jsx("th", { scope: "col", className: cx('dg-th', `dg-th--${colType(c)}`, dragCol === c.key && 'is-drag', !!c.width && 'has-w'), "aria-sort": dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : sortable ? 'none' : undefined, style: c.width ? { '--col-w': typeof c.width === 'number' ? `${c.width}px` : c.width } : undefined, draggable: toolbar && canGroup(c), onDragStart: (e) => { e.dataTransfer.effectAllowed = 'copy'; e.dataTransfer.setData('text/plain', c.key); setDragCol(c.key); }, onDragEnd: () => { setDragCol(null); setDropHot(false); }, title: toolbar && canGroup(c) ? `Arraste para a barra acima para agrupar por ${nm}` : undefined, children: _jsxs("span", { className: "dg-th__in", children: [sortable ? (_jsxs("button", { type: "button", className: "dg-sort", "aria-label": `${nm}, ordenar ${dir === 'asc' ? 'decrescente' : dir === 'desc' ? 'sem ordem' : 'crescente'}`, onClick: () => setSort(dir === undefined ? { key: c.key, dir: 'asc' } : dir === 'asc' ? { key: c.key, dir: 'desc' } : null), children: [_jsx("span", { children: c.header }), _jsx(Icon, { name: dir === 'asc' ? 'sortUp' : dir === 'desc' ? 'sortDown' : 'sortNone', className: cx('dg-sort__ico', dir && 'is-on') })] })) : _jsx("span", { children: c.header }), filterable && toolbar && (_jsx("button", { type: "button", className: cx('dg-filter-btn', fActive && 'is-on'), "aria-label": `Filtrar ${nm}${fActive ? ' (filtro ativo)' : ''}`, title: fActive ? `Filtro ativo: ${describeFilter(filters[c.key])}` : `Filtrar ${nm}`, "aria-haspopup": "dialog", "aria-expanded": filterFor?.key === c.key, onClick: (e) => setFilterFor(filterFor?.key === c.key ? null : { key: c.key, anchor: e.currentTarget }), children: _jsx(Icon, { name: "filter" }) }))] }) }, c.key));
                                    }), hasActions && !actStart && _jsx("th", { scope: "col", className: "dg-th dg-cmd dg-cmd--actions", children: "A\u00E7\u00F5es" })] }) }), _jsxs("tbody", { children: [state === 'loading' && Array.from({ length: loadingRows }, (_, i) => (_jsx("tr", { className: "dg-row dg-row--skeleton", "aria-hidden": true, children: Array.from({ length: colCount }, (_, j) => _jsx("td", { className: "dg-td", children: _jsx("span", { className: "dg-skel", style: { '--skel-w': `${50 + ((i * 7 + j * 13) % 45)}%` } }) }, j)) }, i))), state && state !== 'loading' && stateRow(state), !state && (grouped ? groupRows(groups) : pageRows.map((r, i) => dataRow(r, i)))] }), totals && !state && (_jsx("tfoot", { children: _jsxs("tr", { children: [preCount > 0 && _jsx("td", { className: cx('dg-td', !labelInFirst && 'dg-total-lbl'), colSpan: preCount, children: labelInFirst ? '' : totalsLabel }), visibleCols.map((c, i) => {
                                        const a = aggOf(c);
                                        const showLabel = labelInFirst && i === 0;
                                        return (_jsx("td", { className: cx('dg-td', `dg-td--${colType(c)}`, (showLabel || c.footer) && 'dg-total-lbl'), title: a ? `${AGG_LABEL[a]} de ${colName(c)}` : undefined, children: showLabel ? totalsLabel : c.footer ? c.footer(filtered) : a ? aggregate(c, filtered, a) : '' }, c.key));
                                    }), hasActions && !actStart && _jsx("td", { className: "dg-td" })] }) }))] }) }), cards && !state && (_jsx("ul", { className: "dg-cards", "aria-label": label, children: pageRows.map((r) => {
                    const id = rowId(r);
                    const on = selected.has(id);
                    const active = activeToggle ? activeToggle.isActive(r) : true;
                    const statusCol = visibleCols.find((c) => c.status);
                    const head = visibleCols[0];
                    const lbl = labelOf(r);
                    return (_jsxs("li", { className: cx('dg-card', on && 'is-selected', !active && 'is-inactive'), children: [_jsxs("div", { className: "dg-card__body", role: detail ? 'button' : undefined, tabIndex: detail ? 0 : undefined, "aria-label": detail ? `Ver detalhe de ${lbl}` : undefined, onClick: (e) => { if (!isInteractive(e.target))
                                    openDetail(r); }, onKeyDown: (e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                                    e.preventDefault();
                                    openDetail(r);
                                } }, children: [_jsxs("div", { className: "dg-card__hd", children: [_jsx("b", { children: head && cellContent(head, r) }), statusCol && statusCol !== head && cellContent(statusCol, r)] }), _jsx("dl", { className: "dg-card__dl", children: visibleCols.filter((c) => c !== head && c !== statusCol).map((c) => (_jsxs("div", { children: [_jsx("dt", { children: colName(c) }), _jsx("dd", { children: cellContent(c, r) || '—' })] }, c.key))) })] }), (hasSel || hasToggle || hasActions) && (_jsxs("div", { className: "dg-card__ft", children: [hasSel && (_jsxs("label", { className: "check dg-check", children: [_jsx("input", { type: "checkbox", checked: on, "aria-label": `Selecionar ${lbl}`, onChange: () => { const n = new Set(selected); if (on)
                                                    n.delete(id);
                                                else
                                                    n.add(id); setSel(n); } }), "Selecionar"] })), hasToggle && (_jsxs("label", { className: "mk-switch-label dg-card__toggle", children: [_jsx("span", { className: "switch dg-switch", children: _jsx("input", { type: "checkbox", role: "switch", checked: active, onChange: () => requestToggle([r], !active) }) }), active ? 'Ativo' : 'Inativo'] })), hasActions && actionsCell(r)] }))] }, id));
                }) })), !state && (_jsxs("div", { className: "dg-pager", children: [_jsxs("div", { className: "dg-sizes", role: "group", "aria-label": "Itens por p\u00E1gina", children: [_jsx("span", { className: "t-small dg-sizes__lbl", children: "Itens por p\u00E1gina" }), pageSizes.map((n) => (_jsx("button", { type: "button", className: cx('dg-sizes__btn', n === pageSize && 'is-on'), "aria-pressed": n === pageSize, onClick: () => setPageSize(n), disabled: grouped, children: sizeLabel(n) }, n)))] }), _jsx("select", { className: "select dg-sizes-select", "aria-label": "Itens por p\u00E1gina", value: pageSize, onChange: (e) => setPageSize(Number(e.target.value)), disabled: grouped, children: pageSizes.map((n) => _jsxs("option", { value: n, children: [n, " por p\u00E1gina"] }, n)) }), _jsxs("nav", { className: "dg-pager__nav", "aria-label": "Pagina\u00E7\u00E3o", children: [_jsxs("span", { className: "t-small dg-pager__sum", "aria-live": "polite", children: ["P\u00E1gina ", curPage, " de ", totalPages, " (", filtered.length, " ", filtered.length === 1 ? 'item' : 'itens', grouped ? ', agrupado' : '', ")"] }), _jsx("button", { type: "button", className: "dg-page", "aria-label": "P\u00E1gina anterior", disabled: curPage <= 1, onClick: () => setPage(curPage - 1), children: _jsx(Icon, { name: "chevl" }) }), pageList(curPage, totalPages).map((p, i) => (p === 'gap'
                                ? _jsx("span", { className: "dg-page dg-page--gap", "aria-hidden": true, children: "\u2026" }, `g${i}`)
                                : _jsx("button", { type: "button", className: cx('dg-page', p === curPage && 'is-on'), "aria-label": `Página ${p}`, "aria-current": p === curPage ? 'page' : undefined, onClick: () => setPage(p), children: p }, p))), _jsx("button", { type: "button", className: "dg-page", "aria-label": "Pr\u00F3xima p\u00E1gina", disabled: curPage >= totalPages, onClick: () => setPage(curPage + 1), children: _jsx(Icon, { name: "chevr" }) })] })] })), hasSel && selected.size > 0 && (_jsxs("div", { ref: bulkRef, className: "dg-bulk", role: "region", "aria-label": "A\u00E7\u00F5es em massa", children: [_jsxs("div", { className: "dg-bulk__info", children: [_jsxs("b", { "aria-live": "polite", children: [selected.size, " ", selected.size === 1 ? 'selecionado' : 'selecionados'] }), selectedRows.length < filtered.length && (_jsxs("button", { type: "button", className: "dg-bulk__all", onClick: () => setSel(new Set(filtered.map(rowId))), children: ["Selecionar todos os ", filtered.length] }))] }), _jsx("div", { className: "dg-bulk__actions", children: bulkAll.map((a) => (_jsxs("button", { type: "button", className: cx('btn btn-sm', 'destructive' in a && a.destructive ? 'btn-danger' : 'btn-secondary'), onClick: () => {
                                if (a.key === '__on')
                                    requestToggle(selectedRows, true);
                                else if (a.key === '__off')
                                    requestToggle(selectedRows, false);
                                else
                                    onBulkAction?.(a.key, selectedRows);
                            }, children: [a.icon && _jsx(Icon, { name: a.icon }), a.label] }, a.key))) }), _jsx("span", { className: "dg-bulk__div", "aria-hidden": true }), _jsx("button", { type: "button", className: "dg-icon-btn dg-bulk__close", "aria-label": "Limpar sele\u00E7\u00E3o", title: "Limpar sele\u00E7\u00E3o (Esc)", onClick: () => setSel(new Set()), children: _jsx(Icon, { name: "x" }) })] })), onBatchSave && (pendingCount > 0 || batchError) && (_jsxs("div", { className: "dg-batch", role: "region", "aria-label": "Altera\u00E7\u00F5es n\u00E3o salvas", children: [_jsxs("div", { className: "dg-batch__info", children: [_jsxs("b", { "aria-live": "polite", children: [pendingCount, " ", pendingCount === 1 ? 'alteração não salva' : 'alterações não salvas'] }), batchError && _jsxs("span", { className: "dg-batch__err", role: "alert", children: [_jsx(Icon, { name: "alert" }), batchError.msg] })] }), _jsxs("div", { className: "dg-batch__actions", children: [_jsx("button", { type: "button", className: "btn btn-ghost btn-sm", disabled: batchBusy, onClick: cancelBatch, children: "Cancelar" }), _jsxs("button", { type: "button", className: "btn btn-primary btn-sm", disabled: batchBusy || pendingCount === 0, onClick: saveBatch, children: [batchBusy && _jsx("span", { className: "spin", "aria-hidden": true }), "Salvar"] })] }), batchBusy && _jsx("span", { className: "mk-sr", role: "status", children: "Salvando" })] })), filterFor && byKey.get(filterFor.key) && (_jsx(FilterPopover, { column: byKey.get(filterFor.key), rows: rows.filter((r) => passes(r, filterFor.key)), current: filters[filterFor.key], anchor: filterFor.anchor, onClose: () => setFilterFor(null), onApply: (f) => setFilters((cur) => { const n = { ...cur }; if (f)
                    n[filterFor.key] = f;
                else
                    delete n[filterFor.key]; return n; }) })), menuFor && (_jsx(Menu, { open: true, anchor: menuFor.anchor, align: "end", onClose: () => setMenuFor(null), items: (rowActions?.(menuFor.row) ?? []).slice(2).map((a, i) => ({
                    key: a.key, label: a.label, icon: a.icon, destructive: a.destructive, disabled: !!a.disabledReason, dividerBefore: i > 0 && !!a.destructive,
                })), onSelect: (k) => onRowAction?.(k, menuFor.row) })), onExport && (_jsx(Menu, { open: !!exportAnchor, anchor: exportAnchor, align: "end", onClose: () => setExportAnchor(null), items: [
                    { key: 'csv', label: 'Exportar para CSV', icon: 'fileExport' },
                    { key: 'pdf', label: 'Exportar para PDF', icon: 'fileExport' },
                    { key: 'xlsx', label: 'Exportar para Excel', icon: 'fileExport' },
                ], onSelect: (k) => onExport(k, sorted, visibleCols) })), _jsx(ColumnPanel, { open: colPanel, onClose: () => setColPanel(false), columns: columns, state: cs, defaults: defaults, onApply: applyCols }), _jsx(SidePanel, { open: !!detailRow, onClose: () => setDetailRow(null), title: detailRow ? (detailTitle?.(detailRow) ?? labelOf(detailRow)) : '', children: detailRow && (renderDetail ? renderDetail(detailRow) : (_jsx("dl", { className: "dg-detail", children: columns.map((c) => (_jsxs("div", { children: [_jsx("dt", { children: colName(c) }), _jsx("dd", { children: cellContent(c, detailRow) || '—' })] }, c.key))) }))) }), _jsx(Modal, { open: !!confirm, onClose: () => setConfirm(null), tone: "danger", title: confirm && confirm.rows.length > 1 ? `Inativar ${confirm.rows.length} ${noun.plural}` : `Inativar ${noun.singular}`, description: confirm && (confirm.rows.length === 1
                    ? `${labelOf(confirm.rows[0])} fica inativo e pode ser ativado de novo depois.`
                    : `Os ${confirm.rows.length} ${noun.plural} selecionados ficam inativos e podem ser ativados de novo depois.`), actions: (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", className: "btn btn-ghost", onClick: () => setConfirm(null), children: "Cancelar" }), _jsx("button", { type: "button", className: "btn btn-danger", onClick: () => { if (confirm)
                                activeToggle?.onChange(confirm.rows, false); setConfirm(null); }, children: "Inativar" })] })) })] }));
}
/** Gera CSV (separador `;`, pt-BR) com o texto exibido das colunas. Útil para `onExport`. */
export function toCsv(rows, columns) {
    const esc = (s) => (/[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
    const head = columns.map((c) => esc(colName(c))).join(';');
    const body = rows.map((r) => columns.map((c) => esc(displayText(c, r))).join(';'));
    return '﻿' + [head, ...body].join('\r\n');
}

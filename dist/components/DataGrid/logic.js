/* ---------- valor e texto ---------- */
export function colType(c) {
    return c.status ? 'status' : c.type ?? 'text';
}
export function colName(c) {
    return c.fullName ?? c.header;
}
export function rawValue(c, row) {
    if (c.status)
        return c.status(row)?.label ?? null;
    return c.value ? c.value(row) : row[c.key];
}
const NUM = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
export function fmtNumber(n) { return NUM.format(n); }
function p2(n) { return String(n).padStart(2, '0'); }
/** Data de um valor cru: Date, 'AAAA-MM-DD[THH:MM]' (hora local) ou 'dd/mm/aaaa[ hh:mm]'. */
export function toDate(v) {
    if (v instanceof Date)
        return isNaN(v.getTime()) ? null : { d: v, time: !!(v.getHours() || v.getMinutes()) };
    if (typeof v !== 'string')
        return null;
    const s = v.trim();
    let m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(s);
    if (m)
        return { d: new Date(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0)), time: m[4] != null };
    m = /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?$/.exec(s);
    if (m)
        return { d: new Date(+m[3], +m[2] - 1, +m[1], +(m[4] ?? 0), +(m[5] ?? 0)), time: m[4] != null };
    return null;
}
export function fmtDate(v) {
    const x = toDate(v);
    if (!x)
        return v == null ? '' : String(v);
    const { d } = x;
    const day = `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
    return x.time ? `${day} ${p2(d.getHours())}:${p2(d.getMinutes())}` : day;
}
export function displayText(c, row) {
    const v = rawValue(c, row);
    if (c.format)
        return c.format(v, row);
    if (v == null || v === '')
        return '';
    const t = colType(c);
    if (t === 'number' && typeof v === 'number')
        return fmtNumber(v);
    if (t === 'date')
        return fmtDate(v);
    return String(v);
}
/** Sem acento e sem caixa, para busca. */
export function normalize(s) {
    return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}
/* ---------- ordenação ---------- */
const COLL = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });
function sortableOf(c, row) {
    const v = rawValue(c, row);
    if (v == null || v === '')
        return null;
    const t = colType(c);
    if (t === 'number')
        return typeof v === 'number' ? v : Number(v);
    if (t === 'date')
        return toDate(v)?.d.getTime() ?? null;
    return displayText(c, row);
}
/** Ordena sem alterar o array original. Vazio fica sempre no fim, nas duas direções. */
export function sortRows(rows, c, dir) {
    if (!c || !dir)
        return rows;
    const sign = dir === 'asc' ? 1 : -1;
    return rows
        .map((r, i) => ({ r, i, k: sortableOf(c, r) }))
        .sort((a, b) => {
        if (a.k === null && b.k === null)
            return a.i - b.i;
        if (a.k === null)
            return 1;
        if (b.k === null)
            return -1;
        const d = typeof a.k === 'number' && typeof b.k === 'number' ? a.k - b.k : COLL.compare(String(a.k), String(b.k));
        return d === 0 ? a.i - b.i : d * sign;
    })
        .map((x) => x.r);
}
/* ---------- busca e filtros ---------- */
export function matchesSearch(row, cols, term) {
    const q = normalize(term.trim());
    if (!q)
        return true;
    return cols.some((c) => normalize(displayText(c, row)).includes(q));
}
function cmpNumber(op, v, a, b) {
    switch (op) {
        case 'eq': return v === a;
        case 'ne': return v !== a;
        case 'gt': return v > a;
        case 'ge': return v >= a;
        case 'lt': return v < a;
        case 'le': return v <= a;
        case 'between': return b === undefined ? v >= a : v >= Math.min(a, b) && v <= Math.max(a, b);
    }
}
function dayOf(s) {
    const x = toDate(s);
    return x ? new Date(x.d.getFullYear(), x.d.getMonth(), x.d.getDate()).getTime() : NaN;
}
function cmpDate(op, v, a, b) {
    const A = dayOf(a);
    if (isNaN(A))
        return true;
    switch (op) {
        case 'on': return v === A;
        case 'before': return v < A;
        case 'after': return v > A;
        case 'between': {
            const B = b ? dayOf(b) : NaN;
            return isNaN(B) ? v >= A : v >= Math.min(A, B) && v <= Math.max(A, B);
        }
    }
}
export function matchesFilter(c, row, f) {
    if (f.kind === 'values')
        return f.values.includes(displayText(c, row));
    const v = rawValue(c, row);
    if (f.kind === 'number') {
        const n = typeof v === 'number' ? v : Number(v);
        return v != null && v !== '' && !isNaN(n) && cmpNumber(f.op, n, f.a, f.b);
    }
    const d = toDate(v);
    if (!d)
        return false;
    const day = new Date(d.d.getFullYear(), d.d.getMonth(), d.d.getDate()).getTime();
    return cmpDate(f.op, day, f.a, f.b);
}
export const NUMBER_OPS = [
    { op: 'eq', label: 'Igual a', short: '=' },
    { op: 'ne', label: 'Diferente de', short: '≠' },
    { op: 'gt', label: 'Maior que', short: '>' },
    { op: 'ge', label: 'Maior ou igual a', short: '≥' },
    { op: 'lt', label: 'Menor que', short: '<' },
    { op: 'le', label: 'Menor ou igual a', short: '≤' },
    { op: 'between', label: 'Entre', short: 'entre' },
];
export const DATE_OPS = [
    { op: 'on', label: 'Em' },
    { op: 'before', label: 'Antes de' },
    { op: 'after', label: 'Depois de' },
    { op: 'between', label: 'Entre' },
];
/** Texto curto do filtro para o chip da barra: "KM > 100.000". */
export function describeFilter(f) {
    if (f.kind === 'values') {
        if (f.values.length <= 2)
            return f.values.map((v) => v || '(vazio)').join(', ');
        return `${f.values.length} valores`;
    }
    if (f.kind === 'number') {
        const o = NUMBER_OPS.find((x) => x.op === f.op);
        return f.op === 'between' ? `entre ${fmtNumber(f.a)} e ${fmtNumber(f.b ?? f.a)}` : `${o.short} ${fmtNumber(f.a)}`;
    }
    const o = DATE_OPS.find((x) => x.op === f.op);
    return f.op === 'between' ? `entre ${fmtDate(f.a)} e ${fmtDate(f.b ?? f.a)}` : `${o.label.toLowerCase()} ${fmtDate(f.a)}`;
}
/* ---------- totais ---------- */
export const AGG_LABEL = {
    sum: 'Soma', avg: 'Média', min: 'Mínimo', max: 'Máximo', count: 'Contagem',
};
export function aggOf(c) {
    if (c.agg === false)
        return null;
    if (c.agg)
        return c.agg;
    return colType(c) === 'number' ? 'sum' : null;
}
export function aggregate(c, rows, agg) {
    if (agg === 'count')
        return fmtNumber(rows.filter((r) => { const v = rawValue(c, r); return v != null && v !== ''; }).length);
    const nums = rows.map((r) => rawValue(c, r)).map((v) => (typeof v === 'number' ? v : Number(v))).filter((n) => !isNaN(n));
    if (nums.length === 0)
        return '';
    const sum = nums.reduce((a, b) => a + b, 0);
    const n = agg === 'sum' ? sum : agg === 'avg' ? sum / nums.length : agg === 'min' ? Math.min(...nums) : Math.max(...nums);
    return fmtNumber(n);
}
export function buildGroups(rows, groupCols, depth = 0, parent = '') {
    const c = groupCols[depth];
    if (!c)
        return [];
    const map = new Map();
    rows.forEach((r) => {
        const k = displayText(c, r);
        map.set(k, [...(map.get(k) ?? []), r]);
    });
    return [...map.entries()]
        .sort((a, b) => (a[0] === '' ? 1 : b[0] === '' ? -1 : COLL.compare(a[0], b[0])))
        .map(([label, rs]) => {
        const path = `${parent}${parent ? '|' : ''}${c.key}=${label}`;
        return {
            path, depth, column: c, label, rows: rs,
            children: depth + 1 < groupCols.length ? buildGroups(rs, groupCols, depth + 1, path) : null,
        };
    });
}
/** Páginas com reticências: 1 … 4 5 6 … 12. */
export function pageList(page, total) {
    if (total <= 7)
        return Array.from({ length: total }, (_, i) => i + 1);
    const out = [1];
    const a = Math.max(2, page - 1), b = Math.min(total - 1, page + 1);
    if (a > 2)
        out.push('gap');
    for (let p = a; p <= b; p++)
        out.push(p);
    if (b < total - 1)
        out.push('gap');
    out.push(total);
    return out;
}

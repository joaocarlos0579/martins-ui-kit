import type { DataGridAgg, DataGridColumn, DataGridFilter, DataGridSort, DateOp, NumberOp } from './types';
export declare function colType<T>(c: DataGridColumn<T>): import("./types").DataGridColumnType;
export declare function colName<T>(c: DataGridColumn<T>): string;
export declare function rawValue<T>(c: DataGridColumn<T>, row: T): unknown;
export declare function fmtNumber(n: number): string;
/** Data de um valor cru: Date, 'AAAA-MM-DD[THH:MM]' (hora local) ou 'dd/mm/aaaa[ hh:mm]'. */
export declare function toDate(v: unknown): {
    d: Date;
    time: boolean;
} | null;
export declare function fmtDate(v: unknown): string;
export declare function displayText<T>(c: DataGridColumn<T>, row: T): string;
/** Sem acento e sem caixa, para busca. */
export declare function normalize(s: string): string;
/** Ordena sem alterar o array original. Vazio fica sempre no fim, nas duas direções. */
export declare function sortRows<T>(rows: T[], c: DataGridColumn<T> | undefined, dir: DataGridSort['dir'] | undefined): T[];
export declare function matchesSearch<T>(row: T, cols: DataGridColumn<T>[], term: string): boolean;
export declare function matchesFilter<T>(c: DataGridColumn<T>, row: T, f: DataGridFilter): boolean;
export declare const NUMBER_OPS: Array<{
    op: NumberOp;
    label: string;
    short: string;
}>;
export declare const DATE_OPS: Array<{
    op: DateOp;
    label: string;
}>;
/** Texto curto do filtro para o chip da barra: "KM > 100.000". */
export declare function describeFilter(f: DataGridFilter): string;
export declare const AGG_LABEL: Record<DataGridAgg, string>;
export declare function aggOf<T>(c: DataGridColumn<T>): DataGridAgg | null;
export declare function aggregate<T>(c: DataGridColumn<T>, rows: T[], agg: DataGridAgg): string;
export interface GroupNode<T> {
    /** Chave única do grupo, ex.: "status=Ativo|categoria=Limpeza". */
    path: string;
    depth: number;
    column: DataGridColumn<T>;
    label: string;
    rows: T[];
    children: GroupNode<T>[] | null;
}
export declare function buildGroups<T>(rows: T[], groupCols: DataGridColumn<T>[], depth?: number, parent?: string): GroupNode<T>[];
/** Páginas com reticências: 1 … 4 5 6 … 12. */
export declare function pageList(page: number, total: number): Array<number | 'gap'>;

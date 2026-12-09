import type { DataGridColumn, DataGridFilter } from './types';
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
export declare function FilterPopover<T>({ column, rows, current, anchor, onApply, onClose }: FilterPopoverProps<T>): import("react").JSX.Element;

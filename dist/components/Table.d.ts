import type { Key, ReactNode } from 'react';
export interface Column<T> {
    key: string;
    header: ReactNode;
    /** Conteúdo da célula. Padrão: `row[key]`. */
    render?: (row: T, index: number) => ReactNode;
    align?: 'left' | 'center' | 'right';
    width?: number | string;
}
export interface TableProps<T> {
    columns: Array<Column<T>>;
    rows: T[];
    rowKey: (row: T, index: number) => Key;
    /** Legenda para leitor de tela (fica oculta). */
    caption?: string;
    /** Texto quando não há linhas. */
    empty?: ReactNode;
    className?: string;
}
/** Tabela do kit (`.table-wrap` + `.tbl`): cabeçalho azul gelo, filetes finos e hover. */
export declare function Table<T>({ columns, rows, rowKey, caption, empty, className }: TableProps<T>): import("react").JSX.Element;

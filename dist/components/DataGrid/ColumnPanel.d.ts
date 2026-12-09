import type { DataGridColumn, DataGridColumnState } from './types';
export interface ColumnPanelProps<T> {
    open: boolean;
    onClose: () => void;
    columns: DataGridColumn<T>[];
    state: DataGridColumnState;
    defaults: DataGridColumnState;
    onApply: (s: DataGridColumnState) => void;
}
/** Configuração de colunas: alterações ficam em rascunho até "Aplicar". */
export declare function ColumnPanel<T>({ open, onClose, columns, state, defaults, onApply }: ColumnPanelProps<T>): import("react").JSX.Element;

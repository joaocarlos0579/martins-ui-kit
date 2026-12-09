import type { DataGridColumn, DataGridEditor } from './types';
export declare function editorOf<T>(c: DataGridColumn<T>): DataGridEditor;
export declare function isInline<T>(c: DataGridColumn<T>, row: T): boolean;
export declare function isEditable<T>(c: DataGridColumn<T>, row: T): boolean;
/** Valor cru → texto do campo. */
export declare function toInput<T>(c: DataGridColumn<T>, row: T, kind: DataGridEditor): {
    text: string;
    withTime: boolean;
};
/** Número digitado em pt-BR ("1.234,5", "1234,5", "1234.5") → number, ou NaN. */
export declare function parseNumber(s: string): number;
/** Texto do campo → valor gravado (número, 'AAAA-MM-DD[THH:MM]' ou texto), ou erro. */
export declare function fromInput(kind: DataGridEditor, text: string): {
    value?: unknown;
    error?: string;
};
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
export declare function CellEditor<T>({ column, row, rowLabel, onSave, onCancel, onMove }: CellEditorProps<T>): import("react").JSX.Element;

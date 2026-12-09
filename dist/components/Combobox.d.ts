import { type ReactNode } from 'react';
import { type FieldCommon, type SelectOption } from './Field';
interface ComboBase extends FieldCommon {
    options: SelectOption[];
    placeholder?: string;
    disabled?: boolean;
    id?: string;
    /** Texto quando a busca não acha nada. */
    emptyText?: ReactNode;
    /** Permite criar um item com o texto digitado (Enter). */
    creatable?: boolean;
}
export interface ComboboxSingleProps extends ComboBase {
    multiple?: false;
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (value: string | null) => void;
}
export interface ComboboxMultiProps extends ComboBase {
    multiple: true;
    value?: string[];
    defaultValue?: string[];
    onChange?: (value: string[]) => void;
}
export type ComboboxProps = ComboboxSingleProps | ComboboxMultiProps;
/**
 * Lista com busca (autocompletar). Digitar filtra (sem diferenciar acentos), setas navegam, Enter escolhe,
 * Esc fecha. Com `multiple`, as escolhas viram etiquetas no campo e a lista continua aberta.
 * Substitui o `<select multiple>` e o `<datalist>` nativos.
 */
export declare function Combobox(props: ComboboxProps): import("react").JSX.Element;
export {};

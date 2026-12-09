import { type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { type IconName } from './Icon';
export type FieldStatus = 'default' | 'error' | 'success';
export interface FieldShellProps {
    id: string;
    label?: ReactNode;
    hint?: ReactNode;
    /** Mensagem de erro: troca o hint, marca o campo como inválido. */
    error?: ReactNode;
    /** Mensagem de sucesso (borda verde). */
    success?: ReactNode;
    className?: string;
    children: ReactNode;
}
export declare function FieldShell({ id, label, hint, error, success, className, children }: FieldShellProps): import("react").JSX.Element;
export type FieldCommon = Pick<FieldShellProps, 'label' | 'hint' | 'error' | 'success'> & {
    fieldClassName?: string;
};
export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, FieldCommon {
    /** Ícone dentro do campo, à esquerda (`.input-wrap`). */
    icon?: IconName;
}
/** Campo de texto (`.field` + `.input`) com rótulo, dica e estado de erro/sucesso. */
export declare const Input: import("react").ForwardRefExoticComponent<InputProps & import("react").RefAttributes<HTMLInputElement>>;
export interface SelectOption {
    value: string;
    label: string;
    disabled?: boolean;
}
export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldCommon {
    options?: SelectOption[];
    /** Primeira opção vazia, ex.: "Selecione". */
    placeholder?: string;
}
/** Lista de seleção nativa (`.select`). */
export declare const Select: import("react").ForwardRefExoticComponent<SelectProps & import("react").RefAttributes<HTMLSelectElement>>;
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldCommon {
}
/** Texto longo (`.textarea`). */
export declare const Textarea: import("react").ForwardRefExoticComponent<TextareaProps & import("react").RefAttributes<HTMLTextAreaElement>>;

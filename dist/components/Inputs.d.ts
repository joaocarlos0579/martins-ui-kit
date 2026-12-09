import { type InputHTMLAttributes, type ReactNode } from 'react';
import { type FieldCommon } from './Field';
export interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'>, FieldCommon {
    /** Mostra a barra de força da senha abaixo do campo. */
    strength?: boolean;
}
/** Nota de 0 a 4: tamanho, minúscula + maiúscula, número e símbolo. */
export declare function passwordScore(v: string): 0 | 1 | 2 | 3 | 4;
/** Campo de senha com o botão mostrar/ocultar (`type="password"`). */
export declare const PasswordInput: import("react").ForwardRefExoticComponent<PasswordInputProps & import("react").RefAttributes<HTMLInputElement>>;
export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'value' | 'defaultValue' | 'onChange'>, FieldCommon {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    /** Enter na busca. */
    onSearch?: (value: string) => void;
}
/** Busca (`type="search"`): lupa à esquerda, botão limpar à direita, Enter busca e Esc limpa. */
export declare const SearchInput: import("react").ForwardRefExoticComponent<SearchInputProps & import("react").RefAttributes<HTMLInputElement>>;
export interface ColorInputProps extends FieldCommon {
    /** `#RRGGBB`. */
    value?: string;
    defaultValue?: string;
    onChange?: (hex: string) => void;
    /** Cores sugeridas, mostradas como amostras clicáveis. */
    presets?: string[];
    id?: string;
    disabled?: boolean;
    name?: string;
}
/** Cor (`type="color"`): amostra que abre o seletor do sistema, código hexadecimal editável e amostras sugeridas. */
export declare function ColorInput({ label, hint, error, success, fieldClassName, value, defaultValue, onChange, presets, id, disabled, name }: ColorInputProps): import("react").JSX.Element;
export interface FileUploadProps extends FieldCommon {
    /** Igual ao `accept` do HTML: `.pdf,image/*`. */
    accept?: string;
    multiple?: boolean;
    /** Tamanho máximo por arquivo, em bytes. */
    maxSize?: number;
    /** Quantidade máxima de arquivos. */
    maxFiles?: number;
    value?: File[];
    defaultValue?: File[];
    onChange?: (files: File[]) => void;
    disabled?: boolean;
    name?: string;
    id?: string;
    /** Texto da área de arrastar. */
    prompt?: ReactNode;
}
export declare function formatBytes(n: number): string;
/** Envio de arquivos (`type="file"`): área de arrastar e soltar, lista com tamanho, remover e validação de tipo e tamanho. */
export declare function FileUpload({ label, hint, error, success, fieldClassName, accept, multiple, maxSize, maxFiles, value, defaultValue, onChange, disabled, name, id, prompt, }: FileUploadProps): import("react").JSX.Element;
export interface TagInputProps extends FieldCommon {
    value?: string[];
    defaultValue?: string[];
    onChange?: (tags: string[]) => void;
    placeholder?: string;
    /** Quantidade máxima de etiquetas. */
    max?: number;
    /** Recusa a etiqueta devolvendo uma mensagem. */
    validate?: (tag: string) => string | undefined;
    disabled?: boolean;
    id?: string;
}
/** Etiquetas digitadas: Enter, vírgula ou Tab adicionam; Backspace no campo vazio remove a última; sem repetidas. */
export declare function TagInput({ label, hint, error, success, fieldClassName, value, defaultValue, onChange, placeholder, max, validate, disabled, id, }: TagInputProps): import("react").JSX.Element;

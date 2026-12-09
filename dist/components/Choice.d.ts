import { type InputHTMLAttributes, type ReactNode } from 'react';
type Base = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> & {
    label?: ReactNode;
};
export interface CheckboxProps extends Base {
    /** Estado parcial (ex.: "selecionar todos" com parte marcada). */
    indeterminate?: boolean;
}
/** Caixa de seleção (`.check`). */
export declare const Checkbox: import("react").ForwardRefExoticComponent<CheckboxProps & import("react").RefAttributes<HTMLInputElement>>;
export type RadioProps = Base;
/** Botão de opção (`.radio`). Agrupe vários com o mesmo `name`, ou use `RadioGroup`. */
export declare const Radio: import("react").ForwardRefExoticComponent<Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> & {
    label?: ReactNode;
} & import("react").RefAttributes<HTMLInputElement>>;
export interface RadioGroupProps {
    name: string;
    value?: string;
    onChange?: (value: string) => void;
    options: Array<{
        value: string;
        label: ReactNode;
        disabled?: boolean;
    }>;
    /** Rótulo do grupo (vira `aria-label` do `radiogroup`). */
    label: string;
    direction?: 'row' | 'column';
    className?: string;
}
/** Grupo de opções controlado. */
export declare function RadioGroup({ name, value, onChange, options, label, direction, className }: RadioGroupProps): import("react").JSX.Element;
export interface SwitchProps extends Base {
}
/** Interruptor liga/desliga (`.switch`). Laranja quando ligado. */
export declare const Switch: import("react").ForwardRefExoticComponent<SwitchProps & import("react").RefAttributes<HTMLInputElement>>;
export {};

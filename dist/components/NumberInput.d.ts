import { type InputHTMLAttributes } from 'react';
import { type FieldCommon } from './Field';
import type { FieldSize } from './DateTimeInput';
export interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'size' | 'min' | 'max' | 'step'>, FieldCommon {
    value: number | null;
    onChange: (value: number | null) => void;
    min?: number;
    max?: number;
    /** Quanto cada seta soma ou tira. Padrão 1. */
    step?: number;
    /** Casas decimais. Padrão: as do `step` (0,5 → 1 casa). */
    decimals?: number;
    /** Unidade depois do número, ex.: "un", "kg", "%". */
    suffix?: string;
    size?: FieldSize;
    locale?: string;
}
/**
 * Número com setas para cima e para baixo. Segurar a seta repete; no teclado, setas
 * somam e tiram `step`, PageUp/PageDown dez vezes mais, Home/End vão ao mínimo e ao máximo.
 * O valor digitado é ajustado ao intervalo ao sair do campo.
 */
export declare const NumberInput: import("react").ForwardRefExoticComponent<NumberInputProps & import("react").RefAttributes<HTMLInputElement>>;

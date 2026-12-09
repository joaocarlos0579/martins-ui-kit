import { type InputHTMLAttributes } from 'react';
import { type FieldCommon } from './Field';
import { type DateTimeKind } from './datetime';
export type FieldSize = 'sm' | 'md' | 'lg';
export interface DateTimeInputChange {
    /** Texto como aparece no campo. */
    text: string;
    /** true quando o campo está vazio ou traz um valor aceito. */
    valid: boolean;
    /** Mensagem de erro do texto atual (mostrada só depois do primeiro blur). */
    message?: string;
}
export interface DateTimeInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'size' | 'min' | 'max'>, FieldCommon {
    /** `date` dd/mm/aaaa · `time` hh:mm · `datetime` dd/mm/aaaa hh:mm · `month` mm/aaaa · `period` dd/mm/aaaa a dd/mm/aaaa. */
    type?: DateTimeKind;
    /**
     * Valor canônico: `aaaa-mm-dd`, `HH:MM[:SS]`, `aaaa-mm-ddTHH:MM[:SS]`, `aaaa-mm` ou
     * `aaaa-mm-dd/aaaa-mm-dd`. Vazio enquanto o texto não for um valor aceito.
     */
    value: string;
    onChange: (value: string, info: DateTimeInputChange) => void;
    /** Primeira e última data aceitas: ISO, `dd/mm/aaaa` ou `hoje`. Vale para a digitação e para o calendário. */
    min?: string;
    max?: string;
    /** Período: número máximo de dias (contando início e fim). */
    maxRange?: number;
    /** Segundos na máscara e no calendário (time, datetime). */
    seconds?: boolean;
    /** Formato 12h: digite A ou P para trocar AM/PM. O valor continua em 24h. */
    ampm?: boolean;
    /** Hora inicial do calendário e do preenchimento de `filtro` (`HH:MM[:SS]`). */
    defaultTime?: string;
    /**
     * Preenche o campo vazio ao montar: `cadastro` com o agora (data e hora reais),
     * `filtro` com hoje (a hora vem de `defaultTime`, ou 00:00).
     */
    context?: 'cadastro' | 'filtro';
    /** Botão X para limpar. */
    clearable?: boolean;
    /** Botão que abre o calendário. Padrão true. */
    calendar?: boolean;
    /** Atalhos no calendário. Padrão true. */
    presets?: boolean;
    size?: FieldSize;
    locale?: string;
}
/**
 * Campo de data e hora com máscara de digitação. O texto é sempre editável e o calendário
 * abre só pelo ícone (ou Alt+seta para baixo). H preenche hoje / agora (date, datetime).
 * A validação (data real, ano bissexto, min, max, teto do período) aparece a partir do
 * primeiro blur. Com o campo completo, digitar ou apagar sobrescreve só o dígito sob o
 * cursor, sem deslocar os outros segmentos.
 */
export declare const DateTimeInput: import("react").ForwardRefExoticComponent<DateTimeInputProps & import("react").RefAttributes<HTMLInputElement>>;

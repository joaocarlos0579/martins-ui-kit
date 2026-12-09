import { type CSSProperties } from 'react';
export interface SpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    /** Texto para leitor de tela e, com `showLabel`, ao lado. Padrão "Carregando". */
    label?: string;
    showLabel?: boolean;
    tone?: 'blue' | 'accent' | 'white';
    className?: string;
}
/** Indicador de carregamento circular (`role="status"`). */
export declare function Spinner({ size, label, showLabel, tone, className }: SpinnerProps): import("react").JSX.Element;
export interface SkeletonProps {
    variant?: 'text' | 'rect' | 'circle';
    width?: number | string;
    height?: number | string;
    /** Para `text`: quantidade de linhas (a última fica mais curta). */
    lines?: number;
    className?: string;
    style?: CSSProperties;
}
/** Bloco de espera no formato do conteúdo que vai chegar. Decorativo: anuncie o carregamento em outro lugar. */
export declare function Skeleton({ variant, width, height, lines, className, style }: SkeletonProps): import("react").JSX.Element;
export interface MeterProps {
    value: number;
    min?: number;
    max?: number;
    /** Abaixo disso é "baixo". */
    low?: number;
    /** Acima disso é "alto". */
    high?: number;
    /** Onde fica o bom: `high` (quanto mais, melhor), `low` (quanto menos, melhor) ou `mid`. Padrão `high`. */
    optimum?: 'high' | 'low' | 'mid';
    label: string;
    /** Texto do valor à direita do rótulo, ex.: "72 GB de 100 GB". */
    valueText?: string;
    className?: string;
}
/**
 * Medidor de uma grandeza dentro de uma faixa conhecida (`<meter>`): espaço em disco, ocupação, nota.
 * A cor muda conforme a faixa: verde no bom, amarelo no médio, vermelho no ruim.
 * Para andamento de uma tarefa, use `Progress`.
 */
export declare function Meter({ value, min, max, low, high, optimum, label, valueText, className }: MeterProps): import("react").JSX.Element;
export interface RatingProps {
    value?: number;
    defaultValue?: number;
    onChange?: (value: number) => void;
    max?: number;
    /** Só mostra (aceita meio ponto, ex.: 3,5). */
    readOnly?: boolean;
    label?: string;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}
/** Avaliação por estrelas. Editável: grupo de opções com setas, e clicar na nota atual zera. */
export declare function Rating({ value, defaultValue, onChange, max, readOnly, label, size, className }: RatingProps): import("react").JSX.Element;

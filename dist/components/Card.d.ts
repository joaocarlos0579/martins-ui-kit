import type { HTMLAttributes, ReactNode } from 'react';
import { type IconName } from './Icon';
export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
    /** Fundo azul gelo, sem sombra (`.card.soft`). */
    soft?: boolean;
    /** Título do cabeçalho (`.card-hd`). */
    title?: ReactNode;
    /** Conteúdo à direita do título, ex.: um `Badge`. */
    extra?: ReactNode;
}
/** Superfície branca com raio de 16px (`.card`). */
export declare function Card({ soft, title, extra, className, children, ...rest }: CardProps): import("react").JSX.Element;
export type StatTone = 'blue' | 'accent' | 'yellow' | 'success' | 'warning';
export interface StatProps {
    label: ReactNode;
    value: ReactNode;
    icon?: IconName;
    tone?: StatTone;
    /** Variação, ex.: "+6,2%". O sinal define a cor (positivo = verde). */
    delta?: string;
    /** Força a direção da variação, quando o sinal não basta (ex.: queda de custo é boa). */
    trend?: 'up' | 'down';
}
/** Indicador numérico (`.stat`): ícone, valor, rótulo e variação. Use dentro de `Card`. */
export declare function Stat({ label, value, icon, tone, delta, trend }: StatProps): import("react").JSX.Element;
export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
    /** Nome completo; as iniciais são calculadas. */
    name: string;
    /** Texto exibido no lugar das iniciais, ex.: "+4". */
    text?: string;
    tone?: 'blue' | 'accent' | 'strong' | 'soft';
    size?: number;
}
/** Avatar circular com iniciais (`.avatar`). */
export declare function Avatar({ name, text, tone, size, className, style, ...rest }: AvatarProps): import("react").JSX.Element;
export interface AvatarGroupProps {
    names: string[];
    /** Quantos mostrar antes do "+N". */
    max?: number;
}
/** Avatares sobrepostos (`.avatar-grp`). */
export declare function AvatarGroup({ names, max }: AvatarGroupProps): import("react").JSX.Element;
export interface BarsProps {
    /** Valores brutos; a maior barra ocupa 100% da altura. */
    data: Array<{
        label: string;
        value: number;
    }>;
    /** Índice da barra em destaque (laranja). Padrão: a maior. */
    highlight?: number;
    /** Unidade para o leitor de tela, ex.: "reais". */
    unit?: string;
    height?: number;
}
/** Gráfico de barras simples (`.bars`). Para gráficos com eixo e legenda, use uma biblioteca de gráficos. */
export declare function Bars({ data, highlight, unit, height }: BarsProps): import("react").JSX.Element;

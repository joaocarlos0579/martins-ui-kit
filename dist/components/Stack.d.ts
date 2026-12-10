import type { HTMLAttributes } from 'react';
/** Tags que os primitivos de layout podem renderizar no lugar da `<div>`. */
export type LayoutTag = 'div' | 'section' | 'article' | 'aside' | 'main' | 'header' | 'footer' | 'nav' | 'form' | 'ul' | 'ol' | 'li';
/** Espaço em px (número) ou qualquer medida CSS (`'1.5rem'`, `'var(--s-4)'`). */
export type Space = number | string;
export interface StackProps extends HTMLAttributes<HTMLElement> {
    as?: LayoutTag;
    /** `column` empilha (padrão); `row` põe lado a lado. */
    direction?: 'column' | 'row';
    /** Espaço entre os itens. Padrão 16px. */
    gap?: Space;
    align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
    justify?: 'start' | 'center' | 'end' | 'between';
    /** Quebra a linha quando não cabe (só em `row`). */
    wrap?: boolean;
}
/** Pilha flexível: itens em coluna ou em linha, com espaço uniforme entre eles. */
export declare function Stack({ as: Tag, direction, gap, align, justify, wrap, className, style, ...rest }: StackProps): import("react").JSX.Element;
export interface GridProps extends HTMLAttributes<HTMLElement> {
    as?: LayoutTag;
    /** Número fixo de colunas iguais. */
    columns?: number;
    /** Em vez de `columns`: quantas colunas couberem com pelo menos esta largura. */
    minItemWidth?: Space;
    /** Espaço entre as células. Padrão 16px. */
    gap?: Space;
    /** Com `columns`, vira uma coluna só no celular. Padrão true. */
    responsive?: boolean;
}
/** Grade de colunas iguais: fixa (`columns`) ou automática (`minItemWidth`). */
export declare function Grid({ as: Tag, columns, minItemWidth, gap, responsive, className, style, ...rest }: GridProps): import("react").JSX.Element;
export interface ContainerProps extends HTMLAttributes<HTMLElement> {
    as?: LayoutTag;
    /** Largura máxima: sm 640, md 960, lg 1200 (padrão), xl 1440, full sem limite. */
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}
/** Centraliza o conteúdo com largura máxima e margem lateral (16px no celular, 24px no resto). */
export declare function Container({ as: Tag, size: s, className, ...rest }: ContainerProps): import("react").JSX.Element;

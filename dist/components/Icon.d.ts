import type { SVGAttributes } from 'react';
import { type IconName } from '../icon-paths';
export type { IconName };
export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'name'> {
    /** Nome do ícone do sprite do kit (mesmos nomes de kit.js, sem o prefixo `i-`). */
    name: IconName;
    /** Preenchido (classe `.fill`) em vez de traço. */
    filled?: boolean;
    /** Texto para leitor de tela. Sem ele o ícone é decorativo (`aria-hidden`). */
    title?: string;
}
/** Ícone SVG inline (não depende do sprite de kit.js). Tamanho 1.25em, cor = currentColor. */
export declare function Icon({ name, filled, title, className, ...rest }: IconProps): import("react").JSX.Element;

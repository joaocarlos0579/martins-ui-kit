import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import { type IconName } from './Icon';
export type ButtonVariant = 'primary' | 'accent' | 'yellow' | 'gold' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Rótulo. Alternativa a `children`. */
    label?: ReactNode;
    /** Ícone à esquerda do rótulo. */
    icon?: IconName;
    /** Ícone à direita do rótulo. */
    iconRight?: IconName;
    /** Só ícone (quadrado). Exige `aria-label`. */
    iconOnly?: boolean;
    /** Ocupa a largura toda. */
    block?: boolean;
    /** Mostra o spinner, desabilita e marca `aria-busy`. */
    loading?: boolean;
}
/** Botão do kit (`.btn .btn-{variant} .btn-{size}`). Laranja (`accent`) só para a ação principal da tela. */
export declare const Button: import("react").ForwardRefExoticComponent<ButtonProps & import("react").RefAttributes<HTMLButtonElement>>;

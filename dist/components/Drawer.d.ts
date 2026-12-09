import { type ReactNode } from 'react';
import { type ButtonSize, type ButtonVariant } from './Button';
import { type MenuItem } from './DataGrid/Popover';
import { type IconName } from './Icon';
export interface DrawerProps {
    open: boolean;
    onClose: () => void;
    title: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    /** Lado de onde o painel entra. Padrão `right`. */
    side?: 'left' | 'right' | 'bottom';
    /** Largura (esquerda/direita) ou altura (baixo). Padrão 420px / 50vh. */
    size?: number | string;
    /** Fecha ao clicar fora. Padrão true. */
    closeOnBackdrop?: boolean;
}
/**
 * Gaveta: painel que entra pela esquerda, direita ou de baixo, sobre a página.
 * Prende o foco, fecha com Esc e devolve o foco. No celular, esquerda e direita ocupam a largura toda.
 */
export declare function Drawer({ open, onClose, title, children, footer, side, size, closeOnBackdrop }: DrawerProps): import("react").ReactPortal | null;
export interface DropdownProps {
    /** Texto do botão. Sem ele, o botão mostra só o ícone (exige `aria-label`). */
    label?: ReactNode;
    'aria-label'?: string;
    items: MenuItem[];
    onSelect: (key: string) => void;
    icon?: IconName;
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Alinha o menu pela esquerda (`start`) ou direita (`end`) do botão. */
    align?: 'start' | 'end';
    disabled?: boolean;
    className?: string;
}
/** Botão que abre um menu de ações (setas, Home/End, Enter, Esc). Itens podem ter ícone, divisória e ser destrutivos. */
export declare function Dropdown({ label, items, onSelect, icon, variant, size, align, disabled, className, ...rest }: DropdownProps): import("react").JSX.Element;

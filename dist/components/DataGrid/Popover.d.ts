import { type ReactNode } from 'react';
import { type IconName } from '../Icon';
export interface PopoverProps {
    anchor: HTMLElement | null;
    open: boolean;
    onClose: () => void;
    children: ReactNode;
    /** Alinha pela borda esquerda (`start`) ou direita (`end`) do gatilho. */
    align?: 'start' | 'end';
    role?: string;
    label?: string;
    className?: string;
    /** Foca o primeiro controle ao abrir. Padrão true. */
    autoFocus?: boolean;
}
/**
 * Camada flutuante presa a um gatilho (posição fixa, escapa da rolagem da grade).
 * Fecha com Esc (devolvendo o foco ao gatilho) e com clique fora.
 */
export declare function Popover({ anchor, open, onClose, children, align, role, label, className, autoFocus }: PopoverProps): import("react").ReactPortal | null;
export interface MenuItem {
    key: string;
    label: string;
    icon?: IconName;
    destructive?: boolean;
    disabled?: boolean;
    dividerBefore?: boolean;
}
export interface MenuProps extends Omit<PopoverProps, 'children' | 'role'> {
    items: MenuItem[];
    onSelect: (key: string) => void;
}
/** Menu de ações em popover: setas, Home/End, Enter. */
export declare function Menu({ items, onSelect, onClose, ...rest }: MenuProps): import("react").JSX.Element;
export interface SidePanelProps {
    open: boolean;
    onClose: () => void;
    title: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    /** Largura do painel. Padrão 440px. */
    width?: number;
}
/** Painel que desliza da direita (detalhe do registro, configuração de colunas). No celular ocupa a tela. */
export declare function SidePanel({ open, onClose, title, children, footer, width }: SidePanelProps): import("react").ReactPortal | null;

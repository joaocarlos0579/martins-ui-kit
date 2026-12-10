import { type MouseEvent, type ReactNode } from 'react';
import { type IconName } from './Icon';
interface ShellCtx {
    mobile: boolean;
    closeSidebar: () => void;
}
/** Dentro do `AppShell`: `{ mobile, closeSidebar }`. Fora dele, `null`. */
export declare function useAppShell(): ShellCtx | null;
export interface AppShellProps {
    /** Menu lateral, normalmente um `SideNav`. */
    sidebar: ReactNode;
    /** Conteúdo do cabeçalho (trilha, busca, usuário). O botão de menu do celular entra antes dele. */
    header?: ReactNode;
    children: ReactNode;
    /** No celular, o menu aberto como gaveta. Controlado com `onSidebarOpenChange`. */
    sidebarOpen?: boolean;
    defaultSidebarOpen?: boolean;
    onSidebarOpenChange?: (open: boolean) => void;
    /** Largura do menu lateral. Padrão 248px. */
    sidebarWidth?: number | string;
    /** Rótulo do botão que abre o menu no celular. */
    menuLabel?: string;
    className?: string;
}
/**
 * Esqueleto de tela de sistema: menu lateral fixo, cabeçalho e área de conteúdo.
 * Até 960px o menu sai da tela e abre como gaveta pelo botão do cabeçalho
 * (prende o foco, fecha com Esc, com clique fora e ao escolher um item do `SideNav`).
 */
export declare function AppShell({ sidebar, header, children, sidebarOpen, defaultSidebarOpen, onSidebarOpenChange, sidebarWidth, menuLabel, className, }: AppShellProps): import("react").JSX.Element;
export interface NavItem {
    key: string;
    label: ReactNode;
    icon?: IconName;
    /** Com `href`, o item é um link; sem ele, um botão. */
    href?: string;
    /** Contador ou etiqueta à direita. */
    badge?: ReactNode;
    disabled?: boolean;
}
export interface NavGroup {
    title?: ReactNode;
    items: NavItem[];
}
export interface SideNavProps {
    /** Grupos de itens. Para um grupo só, sem título, passe `[{ items }]`. */
    groups: NavGroup[];
    /** Chave do item ativo (`aria-current="page"`). */
    value?: string;
    /** Escolha de item. Em links, chame `e.preventDefault()` para navegar pelo seu roteador. */
    onSelect?: (key: string, e: MouseEvent<HTMLElement>) => void;
    /** Marca no topo (logo e nome). */
    brand?: ReactNode;
    /** Rodapé (usuário, sair). */
    footer?: ReactNode;
    /** Nome do `<nav>` para leitor de tela. Padrão "Menu principal". */
    label?: string;
    className?: string;
}
/** Menu lateral escuro com grupos, ícones e contadores. Dentro do `AppShell`, fecha a gaveta do celular ao escolher. */
export declare function SideNav({ groups, value, onSelect, brand, footer, label, className }: SideNavProps): import("react").JSX.Element;
export {};

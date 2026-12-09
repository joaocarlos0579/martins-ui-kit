import { type ReactNode } from 'react';
export interface TabsProps<T extends string> {
    value: T;
    onChange: (value: T) => void;
    items: Array<{
        value: T;
        label: ReactNode;
        disabled?: boolean;
    }>;
    /** Nome acessível da lista de abas. */
    label: string;
    /** Prefixo dos ids; o painel deve usar `id={`${idPrefix}-panel-${value}`}`. */
    idPrefix?: string;
    className?: string;
}
/** Abas com marcador laranja (`.tabs`). Setas esquerda/direita, Home e End trocam de aba. */
export declare function Tabs<T extends string>({ value, onChange, items, label, idPrefix, className }: TabsProps<T>): import("react").JSX.Element;
export interface BreadcrumbItem {
    label: ReactNode;
    href?: string;
    onClick?: () => void;
}
/** Trilha de navegação (`.crumbs`). O último item é a página atual. */
export declare function Breadcrumbs({ items, className }: {
    items: BreadcrumbItem[];
    className?: string;
}): import("react").JSX.Element;
/** Páginas visíveis com reticências: 1 … 4 5 6 … 12. */
export declare function pageRange(page: number, total: number, siblings?: number): Array<number | 'gap'>;
export interface PaginationProps {
    page: number;
    total: number;
    onChange: (page: number) => void;
    siblings?: number;
    className?: string;
}
/** Paginação (`.pager`). */
export declare function Pagination({ page, total, onChange, siblings, className }: PaginationProps): import("react").JSX.Element;

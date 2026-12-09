import { type ReactNode } from 'react';
import { type IconName } from './Icon';
export interface TreeNode {
    id: string;
    label: ReactNode;
    icon?: IconName;
    children?: TreeNode[];
    disabled?: boolean;
}
export interface TreeProps {
    nodes: TreeNode[];
    /** Ids abertos. */
    expanded?: string[];
    defaultExpanded?: string[];
    onExpandedChange?: (ids: string[]) => void;
    selected?: string | null;
    defaultSelected?: string | null;
    onSelect?: (id: string) => void;
    label: string;
    className?: string;
}
/**
 * Árvore (pastas, categorias, plano de contas). Teclado: setas para cima e para baixo andam, direita abre ou
 * desce para o filho, esquerda fecha ou sobe para o pai, Home/End, Enter ou espaço seleciona, `*` abre os irmãos.
 */
export declare function Tree({ nodes, expanded, defaultExpanded, onExpandedChange, selected, defaultSelected, onSelect, label, className, }: TreeProps): import("react").JSX.Element;

import { type FieldsetHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { type IconName } from './Icon';
export interface FieldsetProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
    legend: ReactNode;
    description?: ReactNode;
}
/** Grupo de campos (`<fieldset>` + `<legend>`). `disabled` desabilita todos os campos de dentro. */
export declare function Fieldset({ legend, description, className, children, ...rest }: FieldsetProps): import("react").JSX.Element;
export interface AccordionItem {
    key: string;
    title: ReactNode;
    content: ReactNode;
    icon?: IconName;
    disabled?: boolean;
}
export interface AccordionProps {
    items: AccordionItem[];
    /** Mais de um aberto ao mesmo tempo. */
    multiple?: boolean;
    value?: string[];
    defaultValue?: string[];
    onChange?: (open: string[]) => void;
    className?: string;
}
/** Sanfona: cabeçalhos que abrem e fecham o conteúdo. Setas, Home e End andam entre os cabeçalhos. */
export declare function Accordion({ items, multiple, value, defaultValue, onChange, className }: AccordionProps): import("react").JSX.Element;
export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
    /** Texto no meio da linha. */
    label?: ReactNode;
    vertical?: boolean;
}
/** Linha divisória (`<hr>`), com texto opcional no meio ou na vertical. */
export declare function Divider({ label, vertical, className, ...rest }: DividerProps): import("react").JSX.Element;
/** Tecla de atalho (`<kbd>`). Para combinações, passe `keys`: `['Ctrl', 'K']`. */
export declare function Kbd({ children, keys }: {
    children?: ReactNode;
    keys?: string[];
}): import("react").JSX.Element;
export interface ListItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'title' | 'onClick'> {
    title: ReactNode;
    description?: ReactNode;
    icon?: IconName;
    /** Conteúdo à esquerda no lugar do ícone (ex.: `Avatar`). */
    leading?: ReactNode;
    /** Conteúdo à direita (badge, botão, valor). */
    trailing?: ReactNode;
    /** Torna o item clicável (botão). */
    onClick?: () => void;
    selected?: boolean;
    disabled?: boolean;
}
/** Item de `List`. */
export declare function ListItem({ title, description, icon, leading, trailing, onClick, selected, disabled, className, ...rest }: ListItemProps): import("react").JSX.Element;
export interface ListProps extends HTMLAttributes<HTMLUListElement> {
    /** Com borda e fundo branco, como um card. */
    bordered?: boolean;
    /** Linhas divisórias entre os itens. Padrão true. */
    divided?: boolean;
}
/** Lista de itens com ícone, título, descrição e conteúdo à direita (`<ul>`). */
export declare function List({ bordered, divided, className, children, ...rest }: ListProps): import("react").JSX.Element;
export interface EmptyStateProps {
    icon?: IconName;
    title: ReactNode;
    description?: ReactNode;
    /** Botões de ação. */
    actions?: ReactNode;
    className?: string;
    /** Mais compacto, para dentro de cards e painéis. */
    compact?: boolean;
}
/** Estado vazio: ícone, título, explicação e o próximo passo. */
export declare function EmptyState({ icon, title, description, actions, className, compact }: EmptyStateProps): import("react").JSX.Element;
export type TimelineTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral';
export interface TimelineItem {
    key: string;
    title: ReactNode;
    /** Data e hora já formatadas. */
    time?: ReactNode;
    description?: ReactNode;
    icon?: IconName;
    tone?: TimelineTone;
}
/** Linha do tempo vertical (histórico, rastreio, auditoria), do mais antigo ao mais recente ou ao contrário. */
export declare function Timeline({ items, className }: {
    items: TimelineItem[];
    className?: string;
}): import("react").JSX.Element;
export interface Step {
    key: string;
    label: ReactNode;
    description?: ReactNode;
    /** Etapa com erro (marca em vermelho). */
    error?: boolean;
    /** Etapa opcional (texto "Opcional"). */
    optional?: boolean;
}
export interface StepperProps {
    steps: Step[];
    /** Índice da etapa atual (0 = primeira). Igual a `steps.length` = tudo concluído. */
    current: number;
    orientation?: 'horizontal' | 'vertical';
    /** Clique nas etapas já concluídas para voltar a elas. */
    onStepClick?: (index: number) => void;
    className?: string;
}
/** Etapas de um processo (assistente, checkout, cadastro em partes). */
export declare function Stepper({ steps, current, orientation, onStepClick, className }: StepperProps): import("react").JSX.Element;

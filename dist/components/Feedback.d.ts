import { type HTMLAttributes, type ReactNode } from 'react';
import { type IconName } from './Icon';
export type AlertTone = 'success' | 'info' | 'warning' | 'danger';
export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
    tone?: AlertTone;
    title?: ReactNode;
    /** Troca o ícone padrão do tom. */
    icon?: IconName;
    /** Mostra o botão de fechar e chama esta função ao clicar. */
    onClose?: () => void;
}
/** Alerta (`.alert .a-{tone}`). Erro e aviso usam `role="alert"`; os demais, `role="status"`. */
export declare function Alert({ tone, title, icon, onClose, className, children, ...rest }: AlertProps): import("react").JSX.Element;
export type BadgeTone = 'success' | 'info' | 'warning' | 'danger' | 'accent' | 'yellow' | 'neutral' | 'gold';
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    tone?: BadgeTone;
    /** Sem o ponto à esquerda. */
    noDot?: boolean;
    icon?: IconName;
}
/** Selo de status (`.badge .b-{tone}`). A cor nunca comunica sozinha: sempre com texto. */
export declare function Badge({ tone, noDot, icon, className, children, ...rest }: BadgeProps): import("react").JSX.Element;
export interface ChipProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'onChange'> {
    selected?: boolean;
    onChange?: (selected: boolean) => void;
}
/** Filtro alternável (`.chip`). */
export declare function Chip({ selected, onChange, className, children, onClick, ...rest }: ChipProps): import("react").JSX.Element;
export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
    /** 0 a 100. */
    value: number;
    tone?: 'blue' | 'accent' | 'success';
    size?: 'md' | 'lg';
    /** Nome acessível, ex.: "Compra do mês". */
    label: string;
}
/** Barra de progresso (`.progress`). */
export declare function Progress({ value, tone, size, label, className, style, ...rest }: ProgressProps): import("react").JSX.Element;
export type ToastTone = 'success' | 'danger' | 'info' | 'warning';
export interface ToastProps {
    tone?: ToastTone;
    children: ReactNode;
    /** Ação opcional, ex.: "Desfazer". */
    action?: {
        label: string;
        onClick: () => void;
    };
    className?: string;
}
/** Aviso rápido (`.toast`). Para exibir em pilha, use `ToastProvider` e `useToast`. */
export declare function Toast({ tone, children, action, className }: ToastProps): import("react").JSX.Element;
export interface ShowToast extends Omit<ToastProps, 'className'> {
    /** Milissegundos até sumir. Padrão 4000; 0 = fica até a ação. */
    duration?: number;
}
/** Pilha de toasts no canto inferior direito. Envolva a aplicação uma vez. */
export declare function ToastProvider({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
/** Retorna `toast({ children, tone, action, duration })`. Exige `ToastProvider`. */
export declare function useToast(): (t: ShowToast) => void;

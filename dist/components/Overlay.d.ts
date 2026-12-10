import { type CSSProperties, type ReactElement, type ReactNode, type RefObject } from 'react';
import { type IconName } from './Icon';
export type ModalTone = 'danger' | 'warning' | 'success' | 'info';
export interface ModalProps {
    open: boolean;
    onClose: () => void;
    title: ReactNode;
    description?: ReactNode;
    /** Ilustração no topo (ícone em quadrado colorido). */
    tone?: ModalTone;
    icon?: IconName;
    /** Botões do rodapé, alinhados à direita. */
    actions?: ReactNode;
    children?: ReactNode;
    /** Fecha ao clicar fora. Padrão true. */
    closeOnBackdrop?: boolean;
    /** Classe extra no `.modal`, para variações (ex.: largura maior). */
    className?: string;
    style?: CSSProperties;
}
/**
 * Comportamento comum de sobreposição: trava o scroll da página, foca o primeiro
 * controle, prende o Tab dentro de `box`, fecha com Esc e devolve o foco a quem abriu.
 * Usado por `Modal` e pelo painel lateral da grade de dados.
 */
export declare function useDialogFocus(open: boolean, box: RefObject<HTMLElement>, onClose: () => void): void;
/**
 * Diálogo modal (`.modal-bg` + `.modal`). Renderiza em portal, trava o scroll,
 * prende o foco dentro, fecha com Esc e devolve o foco a quem abriu.
 * No celular vira folha inferior.
 */
export declare function Modal({ open, onClose, title, description, tone, icon, actions, children, closeOnBackdrop, className, style, }: ModalProps): import("react").ReactPortal | null;
export interface TooltipProps {
    /** Texto curto, uma linha. */
    content: string;
    /** Um único elemento focável (botão, link). Recebe `aria-describedby`. */
    children: ReactElement;
    className?: string;
}
/** Dica no hover e no foco (`.tip`). Esc esconde. */
export declare function Tooltip({ content, children, className }: TooltipProps): import("react").JSX.Element;
export interface ConfirmOptions {
    title: ReactNode;
    description?: ReactNode;
    /** `danger` deixa o botão de confirmar vermelho. */
    tone?: ModalTone;
    icon?: IconName;
    /** Padrão "Confirmar". */
    confirmLabel?: ReactNode;
    /** Padrão "Cancelar". */
    cancelLabel?: ReactNode;
}
type Confirm = (opts: ConfirmOptions) => Promise<boolean>;
/** Habilita `useConfirm` nos componentes de dentro. Envolva a aplicação uma vez. */
export declare function ConfirmProvider({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
/**
 * Retorna `confirm(opções)`, que abre um diálogo e resolve `true` (confirmou) ou `false`
 * (cancelou, Esc ou clique fora). O foco começa em Cancelar. Exige `ConfirmProvider`.
 *
 *     if (await confirm({ title: 'Excluir o pedido?', tone: 'danger', confirmLabel: 'Excluir' })) excluir();
 */
export declare function useConfirm(): Confirm;
export {};

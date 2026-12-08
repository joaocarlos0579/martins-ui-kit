import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../cx';
import { Icon, type IconName } from './Icon';

export type ButtonVariant =
  | 'primary' | 'accent' | 'yellow' | 'gold' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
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
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', label, icon, iconRight, iconOnly, block, loading, disabled, type = 'button', className, children, ...rest },
  ref,
) {
  if (iconOnly && !rest['aria-label']) {
    console.warn('[Button] iconOnly exige aria-label.');
  }
  return (
    <button
      ref={ref}
      type={type}
      className={cx('btn', `btn-${variant}`, size !== 'md' && `btn-${size}`, iconOnly && 'btn-icon', block && 'btn-block', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      title={iconOnly ? (rest['aria-label'] as string | undefined) : undefined}
      {...rest}
    >
      {loading ? <span className="spin" aria-hidden /> : icon && <Icon name={icon} />}
      {!iconOnly && (label ?? children)}
      {!iconOnly && !loading && iconRight && <Icon name={iconRight} />}
    </button>
  );
});

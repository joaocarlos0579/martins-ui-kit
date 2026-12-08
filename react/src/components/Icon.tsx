import type { SVGAttributes } from 'react';
import { ICON_PATHS, type IconName } from '../icon-paths';
import { cx } from '../cx';

export type { IconName };

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'name'> {
  /** Nome do ícone do sprite do kit (mesmos nomes de kit.js, sem o prefixo `i-`). */
  name: IconName;
  /** Preenchido (classe `.fill`) em vez de traço. */
  filled?: boolean;
  /** Texto para leitor de tela. Sem ele o ícone é decorativo (`aria-hidden`). */
  title?: string;
}

/** Ícone SVG inline (não depende do sprite de kit.js). Tamanho 1.25em, cor = currentColor. */
export function Icon({ name, filled, title, className, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cx('i', filled && 'fill', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
      {...rest}
      dangerouslySetInnerHTML={{ __html: (title ? `<title>${title}</title>` : '') + ICON_PATHS[name] }}
    />
  );
}

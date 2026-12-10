import type { CSSProperties, HTMLAttributes } from 'react';
import { cx } from '../cx';

/** Tags que os primitivos de layout podem renderizar no lugar da `<div>`. */
export type LayoutTag = 'div' | 'section' | 'article' | 'aside' | 'main' | 'header' | 'footer' | 'nav' | 'form' | 'ul' | 'ol' | 'li';

/** Espaço em px (número) ou qualquer medida CSS (`'1.5rem'`, `'var(--s-4)'`). */
export type Space = number | string;

const size = (v: Space) => (typeof v === 'number' ? `${v}px` : v);

/** Junta as variáveis de dado definidas, para o `style`. */
function vars(v: Record<string, Space | undefined>, style?: CSSProperties): CSSProperties | undefined {
  const out: Record<string, string> = {};
  for (const [k, x] of Object.entries(v)) if (x !== undefined) out[k] = typeof x === 'number' && k !== '--grid-cols' ? size(x) : String(x);
  return Object.keys(out).length || style ? { ...style, ...out } as CSSProperties : undefined;
}

/* ---------------- Stack ---------------- */

export interface StackProps extends HTMLAttributes<HTMLElement> {
  as?: LayoutTag;
  /** `column` empilha (padrão); `row` põe lado a lado. */
  direction?: 'column' | 'row';
  /** Espaço entre os itens. Padrão 16px. */
  gap?: Space;
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between';
  /** Quebra a linha quando não cabe (só em `row`). */
  wrap?: boolean;
}

/** Pilha flexível: itens em coluna ou em linha, com espaço uniforme entre eles. */
export function Stack({ as: Tag = 'div', direction = 'column', gap, align, justify, wrap, className, style, ...rest }: StackProps) {
  return (
    <Tag
      className={cx('mk-stack', direction === 'row' && 'is-row', align && `is-align-${align}`, justify && `is-justify-${justify}`, wrap && 'is-wrap', className)}
      style={vars({ '--stack-gap': gap }, style)}
      {...rest}
    />
  );
}

/* ---------------- Grid ---------------- */

export interface GridProps extends HTMLAttributes<HTMLElement> {
  as?: LayoutTag;
  /** Número fixo de colunas iguais. */
  columns?: number;
  /** Em vez de `columns`: quantas colunas couberem com pelo menos esta largura. */
  minItemWidth?: Space;
  /** Espaço entre as células. Padrão 16px. */
  gap?: Space;
  /** Com `columns`, vira uma coluna só no celular. Padrão true. */
  responsive?: boolean;
}

/** Grade de colunas iguais: fixa (`columns`) ou automática (`minItemWidth`). */
export function Grid({ as: Tag = 'div', columns, minItemWidth, gap, responsive = true, className, style, ...rest }: GridProps) {
  const auto = minItemWidth !== undefined;
  return (
    <Tag
      className={cx('mk-grid', auto && 'is-auto', !auto && !responsive && 'is-fixed', className)}
      style={vars({ '--grid-cols': auto ? undefined : columns, '--grid-min': minItemWidth, '--grid-gap': gap }, style)}
      {...rest}
    />
  );
}

/* ---------------- Container ---------------- */

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  as?: LayoutTag;
  /** Largura máxima: sm 640, md 960, lg 1200 (padrão), xl 1440, full sem limite. */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

/** Centraliza o conteúdo com largura máxima e margem lateral (16px no celular, 24px no resto). */
export function Container({ as: Tag = 'div', size: s = 'lg', className, ...rest }: ContainerProps) {
  return <Tag className={cx('mk-container', `is-${s}`, className)} {...rest} />;
}

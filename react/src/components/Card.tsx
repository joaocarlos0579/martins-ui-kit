import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../cx';
import { Icon, type IconName } from './Icon';

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Fundo azul gelo, sem sombra (`.card.soft`). */
  soft?: boolean;
  /** Título do cabeçalho (`.card-hd`). */
  title?: ReactNode;
  /** Conteúdo à direita do título, ex.: um `Badge`. */
  extra?: ReactNode;
}

/** Superfície branca com raio de 16px (`.card`). */
export function Card({ soft, title, extra, className, children, ...rest }: CardProps) {
  return (
    <div className={cx('card', soft && 'soft', className)} {...rest}>
      {(title || extra) && (
        <div className="card-hd">
          {typeof title === 'string' ? <b className="t-h3">{title}</b> : title}
          {extra}
        </div>
      )}
      {children}
    </div>
  );
}

export type StatTone = 'blue' | 'accent' | 'yellow' | 'success' | 'warning';
const TONE_CLASS: Record<StatTone, string> = {
  blue: 'ico-blue', accent: 'ico-acc', yellow: 'ico-yellow', success: 'ico-ok', warning: 'ico-warn',
};

export interface StatProps {
  label: ReactNode;
  value: ReactNode;
  icon?: IconName;
  tone?: StatTone;
  /** Variação, ex.: "+6,2%". O sinal define a cor (positivo = verde). */
  delta?: string;
  /** Força a direção da variação, quando o sinal não basta (ex.: queda de custo é boa). */
  trend?: 'up' | 'down';
}

/** Indicador numérico (`.stat`): ícone, valor, rótulo e variação. Use dentro de `Card`. */
export function Stat({ label, value, icon, tone = 'blue', delta, trend }: StatProps) {
  const dir = trend ?? (delta?.trim().startsWith('-') ? 'down' : 'up');
  return (
    <div className="stat">
      {icon && <div className={cx('ico', TONE_CLASS[tone])}><Icon name={icon} /></div>}
      <span className="val">{value}</span>
      <span className="lbl">{label}</span>
      {delta && <span><span className={cx('delta', dir === 'up' ? 'up' : 'dn')}>{delta}</span></span>}
    </div>
  );
}

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  /** Nome completo; as iniciais são calculadas. */
  name: string;
  /** Texto exibido no lugar das iniciais, ex.: "+4". */
  text?: string;
  tone?: 'blue' | 'accent' | 'strong' | 'soft';
  size?: number;
}

function initials(name: string) {
  const p = name.trim().split(/\s+/);
  return ((p[0]?.[0] ?? '') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}

/** Avatar circular com iniciais (`.avatar`). */
export function Avatar({ name, text, tone = 'blue', size, className, style, ...rest }: AvatarProps) {
  const toneStyle: CSSProperties =
    tone === 'strong' ? { background: 'var(--blue-500)', color: '#fff' }
      : tone === 'soft' ? { background: 'var(--blue-100)' } : {};
  const sizeStyle: CSSProperties = size ? { width: size, height: size, fontSize: Math.round(size * 0.35) } : {};
  return (
    <div
      className={cx('avatar', tone === 'accent' && 'acc', className)}
      role="img"
      aria-label={name}
      title={name}
      style={{ ...toneStyle, ...sizeStyle, ...style }}
      {...rest}
    >
      {text ?? initials(name)}
    </div>
  );
}

export interface AvatarGroupProps {
  names: string[];
  /** Quantos mostrar antes do "+N". */
  max?: number;
}

/** Avatares sobrepostos (`.avatar-grp`). */
export function AvatarGroup({ names, max = 3 }: AvatarGroupProps) {
  const tones: AvatarProps['tone'][] = ['blue', 'accent', 'strong'];
  const rest = names.length - max;
  return (
    <div className="avatar-grp">
      {names.slice(0, max).map((n, i) => <Avatar key={n + i} name={n} tone={tones[i % tones.length]} />)}
      {rest > 0 && <Avatar name={`Mais ${rest}`} text={`+${rest}`} tone="soft" />}
    </div>
  );
}

export interface BarsProps {
  /** Valores brutos; a maior barra ocupa 100% da altura. */
  data: Array<{ label: string; value: number }>;
  /** Índice da barra em destaque (laranja). Padrão: a maior. */
  highlight?: number;
  /** Unidade para o leitor de tela, ex.: "reais". */
  unit?: string;
  height?: number;
}

/** Gráfico de barras simples (`.bars`). Para gráficos com eixo e legenda, use uma biblioteca de gráficos. */
export function Bars({ data, highlight, unit = '', height }: BarsProps) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const hi = highlight ?? data.findIndex((d) => d.value === max);
  return (
    <div className="bars" role="list" style={height ? { height } : undefined}>
      {data.map((d, i) => (
        <i
          key={d.label}
          role="listitem"
          className={cx(i === hi && 'hi')}
          style={{ height: `${(d.value / max) * 100}%` }}
          title={`${d.label}: ${d.value} ${unit}`.trim()}
          aria-label={`${d.label}: ${d.value} ${unit}`.trim()}
        />
      ))}
    </div>
  );
}

import { useId, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { cx } from '../cx';
import { Icon } from './Icon';
import { useControlled } from './controlled';

/* ---------------- Spinner ---------------- */

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  /** Texto para leitor de tela e, com `showLabel`, ao lado. Padrão "Carregando". */
  label?: string;
  showLabel?: boolean;
  tone?: 'blue' | 'accent' | 'white';
  className?: string;
}

/** Indicador de carregamento circular (`role="status"`). */
export function Spinner({ size = 'md', label = 'Carregando', showLabel, tone = 'blue', className }: SpinnerProps) {
  return (
    <span role="status" className={cx('mk-spinner', `is-${size}`, `tone-${tone}`, className)}>
      <span className="mk-spinner-c" aria-hidden />
      {showLabel ? <span className="mk-spinner-l">{label}</span> : <span className="mk-sr">{label}</span>}
    </span>
  );
}

/* ---------------- Skeleton ---------------- */

export interface SkeletonProps {
  variant?: 'text' | 'rect' | 'circle';
  width?: number | string;
  height?: number | string;
  /** Para `text`: quantidade de linhas (a última fica mais curta). */
  lines?: number;
  className?: string;
  style?: CSSProperties;
}

const css = (v: number | string) => (typeof v === 'number' ? `${v}px` : v);
/** Medidas vão por variável (`--skel-w`, `--skel-h`); o CSS do kit decide o padrão de cada variante. */
function dims(w?: number | string, h?: number | string): CSSProperties {
  return { ...(w !== undefined && { '--skel-w': css(w) }), ...(h !== undefined && { '--skel-h': css(h) }) } as CSSProperties;
}

/** Bloco de espera no formato do conteúdo que vai chegar. Decorativo: anuncie o carregamento em outro lugar. */
export function Skeleton({ variant = 'text', width, height, lines = 1, className, style }: SkeletonProps) {
  if (variant === 'text' && lines > 1) {
    return (
      <span className={cx('mk-skel-lines', width !== undefined && 'has-w', className)} style={{ ...dims(width), ...style }} aria-hidden>
        {Array.from({ length: lines }, (_, i) => <span key={i} className="mk-skel is-text" />)}
      </span>
    );
  }
  return (
    <span
      aria-hidden
      className={cx('mk-skel', `is-${variant}`, width !== undefined && 'has-w', variant !== 'circle' && height !== undefined && 'has-h', className)}
      style={{ ...dims(width, variant === 'circle' ? width : height), ...style }}
    />
  );
}

/* ---------------- Meter ---------------- */

export interface MeterProps {
  value: number;
  min?: number;
  max?: number;
  /** Abaixo disso é "baixo". */
  low?: number;
  /** Acima disso é "alto". */
  high?: number;
  /** Onde fica o bom: `high` (quanto mais, melhor), `low` (quanto menos, melhor) ou `mid`. Padrão `high`. */
  optimum?: 'high' | 'low' | 'mid';
  label: string;
  /** Texto do valor à direita do rótulo, ex.: "72 GB de 100 GB". */
  valueText?: string;
  className?: string;
}

/**
 * Medidor de uma grandeza dentro de uma faixa conhecida (`<meter>`): espaço em disco, ocupação, nota.
 * A cor muda conforme a faixa: verde no bom, amarelo no médio, vermelho no ruim.
 * Para andamento de uma tarefa, use `Progress`.
 */
export function Meter({ value, min = 0, max = 100, low, high, optimum = 'high', label, valueText, className }: MeterProps) {
  const id = useId();
  const v = Math.max(min, Math.min(max, value));
  const pct = ((v - min) / (max - min)) * 100;
  const zone = low !== undefined && v < low ? 'low' : high !== undefined && v > high ? 'high' : 'mid';
  const tone = zone === optimum ? 'ok' : (optimum === 'mid' || zone === 'mid') ? 'warn' : 'bad';
  return (
    <div className={cx('mk-meter', `tone-${low === undefined && high === undefined ? 'neutral' : tone}`, className)}>
      <div className="mk-meter-hd"><span id={id}>{label}</span><b>{valueText ?? `${Math.round(pct)}%`}</b></div>
      <div
        className="mk-meter-bar"
        role="meter"
        aria-labelledby={id}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={v}
        aria-valuetext={valueText}
      >
        <i style={{ '--pct': `${pct}%` } as CSSProperties} />
      </div>
    </div>
  );
}

/* ---------------- Rating ---------------- */

export interface RatingProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  max?: number;
  /** Só mostra (aceita meio ponto, ex.: 3,5). */
  readOnly?: boolean;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/** Avaliação por estrelas. Editável: grupo de opções com setas, e clicar na nota atual zera. */
export function Rating({ value, defaultValue = 0, onChange, max = 5, readOnly, label = 'Avaliação', size = 'md', className }: RatingProps) {
  const [v, setV] = useControlled(value, defaultValue, onChange);
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? v;

  if (readOnly) {
    const txt = `${String(v).replace('.', ',')} de ${max}`;
    return (
      <span className={cx('mk-rating is-ro', `is-${size}`, className)} role="img" aria-label={`${label}: ${txt}`}>
        {Array.from({ length: max }, (_, i) => {
          const fill = Math.max(0, Math.min(1, v - i));
          return (
            <span key={i} className="mk-star">
              <Icon name="star" />
              <span className="mk-star-fill" style={{ '--fill': `${fill * 100}%` } as CSSProperties}><Icon name="star" filled /></span>
            </span>
          );
        })}
      </span>
    );
  }

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    let n: number | undefined;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') n = Math.min(max, v + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') n = Math.max(0, v - 1);
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = max;
    if (n === undefined) return;
    e.preventDefault();
    setV(n);
    (e.currentTarget.querySelector(`[data-n="${Math.max(1, n)}"]`) as HTMLElement | null)?.focus();
  }

  return (
    <div className={cx('mk-rating', `is-${size}`, className)} role="radiogroup" aria-label={label} onKeyDown={onKey} onMouseLeave={() => setHover(null)}>
      {Array.from({ length: max }, (_, i) => {
        const n = i + 1;
        const on = n <= shown;
        return (
          <button
            key={n}
            type="button"
            role="radio"
            data-n={n}
            aria-checked={n === v}
            aria-label={`${n} de ${max}`}
            tabIndex={n === Math.max(1, v) ? 0 : -1}
            className={cx('mk-star', on && 'on')}
            onMouseEnter={() => setHover(n)}
            onClick={() => setV(n === v ? 0 : n)}
          >
            <Icon name="star" filled={on} />
          </button>
        );
      })}
    </div>
  );
}

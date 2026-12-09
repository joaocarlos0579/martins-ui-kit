import { forwardRef, useEffect, useId, useRef, useState, type InputHTMLAttributes, type CSSProperties } from 'react';
import { cx } from '../cx';
import { FieldShell, type FieldCommon } from './Field';
import { Icon } from './Icon';
import type { FieldSize } from './DateTimeInput';

export interface NumberInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'size' | 'min' | 'max' | 'step'>,
    FieldCommon {
  value: number | null;
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  /** Quanto cada seta soma ou tira. Padrão 1. */
  step?: number;
  /** Casas decimais. Padrão: as do `step` (0,5 → 1 casa). */
  decimals?: number;
  /** Unidade depois do número, ex.: "un", "kg", "%". */
  suffix?: string;
  size?: FieldSize;
  locale?: string;
}

const decimalsOf = (n: number) => (String(n).split('.')[1] ?? '').length;

/**
 * Número com setas para cima e para baixo. Segurar a seta repete; no teclado, setas
 * somam e tiram `step`, PageUp/PageDown dez vezes mais, Home/End vão ao mínimo e ao máximo.
 * O valor digitado é ajustado ao intervalo ao sair do campo.
 */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  {
    label, hint, error, success, id, className, fieldClassName, value, onChange, min, max, step = 1, decimals, suffix,
    size = 'md', locale = 'pt-BR', disabled, readOnly, onBlur, onKeyDown, style, ...rest
  },
  ref,
) {
  const auto = useId();
  const fid = id ?? auto;
  const places = decimals ?? decimalsOf(step);
  const fmt = (n: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: places, maximumFractionDigits: places, useGrouping: false }).format(n);
  const [text, setText] = useState(value === null ? '' : fmt(value));
  const latest = useRef(value);
  latest.current = value;
  const timer = useRef<number>();

  const parse = (t: string): number | null => {
    const s = t.trim().replace(',', '.');
    if (!s || s === '-' || s === '.') return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  };
  const clamp = (n: number) => {
    let v = Number(n.toFixed(places));
    if (min !== undefined) v = Math.max(min, v);
    if (max !== undefined) v = Math.min(max, v);
    return v;
  };

  // Valor mudou por fora (ou pelas setas): reescreve o texto.
  useEffect(() => {
    if (parse(text) !== value) setText(value === null ? '' : fmt(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => () => clearTimeout(timer.current), []);

  function stepBy(dir: number, times = 1) {
    const base = latest.current ?? (min !== undefined && min > 0 ? min - step * dir : 0);
    const v = clamp(base + dir * step * times);
    latest.current = v;
    setText(fmt(v));
    onChange(v);
    return v;
  }

  const atMin = value !== null && min !== undefined && value <= min;
  const atMax = value !== null && max !== undefined && value >= max;
  const blocked = disabled || readOnly;

  // Segurar o botão repete: espera 400 ms e depois um passo a cada 70 ms, até soltar ou chegar ao limite.
  function hold(dir: number) {
    if (blocked) return;
    const v = stepBy(dir);
    if ((dir > 0 && max !== undefined && v >= max) || (dir < 0 && min !== undefined && v <= min)) return;
    const tick = (delay: number) => {
      timer.current = window.setTimeout(() => {
        const n = stepBy(dir);
        if ((dir > 0 && max !== undefined && n >= max) || (dir < 0 && min !== undefined && n <= min)) return;
        tick(70);
      }, delay);
    };
    tick(400);
  }
  const release = () => clearTimeout(timer.current);

  return (
    <FieldShell id={fid} label={label} hint={hint} error={error} success={error ? undefined : success} className={fieldClassName}>
      <div className={cx('mk-num', `mk-sz-${size}`, suffix && 'has-suffix')}>
        <input
          ref={ref}
          id={fid}
          type="text"
          role="spinbutton"
          inputMode={places ? 'decimal' : 'numeric'}
          autoComplete="off"
          className={cx('input', error ? 'is-error' : success ? 'is-ok' : undefined, className)}
          style={suffix ? { '--suffix-len': suffix.length, ...style } as CSSProperties : style}
          value={text}
          disabled={disabled}
          readOnly={readOnly}
          aria-valuenow={value ?? undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuetext={value === null ? undefined : `${fmt(value)}${suffix ? ` ${suffix}` : ''}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || success || hint ? `${fid}-hint` : undefined}
          onChange={(e) => {
            const t = e.target.value.replace(/[^\d,.-]/g, '').replace(/(?!^)-/g, '');
            setText(t);
            const n = parse(t);
            if (n !== null || !t) onChange(n);
          }}
          onBlur={(e) => {
            const n = parse(text);
            const v = n === null ? null : clamp(n);
            setText(v === null ? '' : fmt(v));
            if (v !== value) onChange(v);
            onBlur?.(e);
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (e.defaultPrevented || blocked) return;
            const k = e.key;
            if (k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault(); stepBy(k === 'ArrowUp' ? 1 : -1); }
            else if (k === 'PageUp' || k === 'PageDown') { e.preventDefault(); stepBy(k === 'PageUp' ? 1 : -1, 10); }
            else if (k === 'Home' && min !== undefined) { e.preventDefault(); latest.current = min; setText(fmt(min)); onChange(min); }
            else if (k === 'End' && max !== undefined) { e.preventDefault(); latest.current = max; setText(fmt(max)); onChange(max); }
          }}
          {...rest}
        />
        {suffix && <span className="mk-num-suffix" aria-hidden="true">{suffix}</span>}
        <div className="mk-num-btns">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Aumentar"
            title="Aumentar"
            disabled={disabled || atMax}
            aria-disabled={readOnly || undefined}
            onPointerDown={(e) => { e.preventDefault(); hold(1); }}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
          >
            <Icon name="chevu" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Diminuir"
            title="Diminuir"
            disabled={disabled || atMin}
            aria-disabled={readOnly || undefined}
            onPointerDown={(e) => { e.preventDefault(); hold(-1); }}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
          >
            <Icon name="chevd" />
          </button>
        </div>
      </div>
    </FieldShell>
  );
});

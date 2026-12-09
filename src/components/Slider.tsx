import { forwardRef, type CSSProperties, type InputHTMLAttributes } from 'react';
import { cx } from '../cx';

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange'> {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

/** Controle deslizante (`.slider`). Preenche a trilha até o valor via `--v`. */
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  { value, onChange, min = 0, max = 100, step = 1, className, style, ...rest }, ref,
) {
  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;
  return (
    <input
      ref={ref}
      type="range"
      className={cx('slider', className)}
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{ ...style, '--v': `${pct}%` } as CSSProperties}
      {...rest}
    />
  );
});

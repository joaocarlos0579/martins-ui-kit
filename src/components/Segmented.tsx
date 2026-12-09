import type { ReactNode } from 'react';
import { cx } from '../cx';

export interface SegmentedProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: ReactNode }>;
  /** Nome acessível do grupo. */
  label: string;
  className?: string;
}

/** Controle segmentado (`.segmented`): escolha única entre poucas opções. */
export function Segmented<T extends string>({ value, onChange, options, label, className }: SegmentedProps<T>) {
  return (
    <div className={cx('segmented', className)} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={cx(o.value === value && 'on')}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

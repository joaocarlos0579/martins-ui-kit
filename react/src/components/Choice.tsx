import { forwardRef, useEffect, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../cx';

type Base = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> & { label?: ReactNode };

export interface CheckboxProps extends Base {
  /** Estado parcial (ex.: "selecionar todos" com parte marcada). */
  indeterminate?: boolean;
}

/** Caixa de seleção (`.check`). */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, indeterminate, className, ...rest }, ref,
) {
  const inner = useRef<HTMLInputElement | null>(null);
  useEffect(() => { if (inner.current) inner.current.indeterminate = !!indeterminate; }, [indeterminate]);
  return (
    <label className={cx('check', className)}>
      <input
        type="checkbox"
        ref={(el) => { inner.current = el; if (typeof ref === 'function') ref(el); else if (ref) ref.current = el; }}
        {...rest}
      />
      {label}
    </label>
  );
});

export type RadioProps = Base;

/** Botão de opção (`.radio`). Agrupe vários com o mesmo `name`, ou use `RadioGroup`. */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio({ label, className, ...rest }, ref) {
  return (
    <label className={cx('radio', className)}>
      <input type="radio" ref={ref} {...rest} />
      {label}
    </label>
  );
});

export interface RadioGroupProps {
  name: string;
  value?: string;
  onChange?: (value: string) => void;
  options: Array<{ value: string; label: ReactNode; disabled?: boolean }>;
  /** Rótulo do grupo (vira `aria-label` do `radiogroup`). */
  label: string;
  direction?: 'row' | 'column';
  className?: string;
}

/** Grupo de opções controlado. */
export function RadioGroup({ name, value, onChange, options, label, direction = 'row', className }: RadioGroupProps) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={className}
      style={{ display: 'flex', flexDirection: direction, flexWrap: 'wrap', gap: direction === 'row' ? 20 : 12 }}
    >
      {options.map((o) => (
        <Radio
          key={o.value}
          name={name}
          value={o.value}
          label={o.label}
          disabled={o.disabled}
          checked={value === undefined ? undefined : value === o.value}
          onChange={() => onChange?.(o.value)}
        />
      ))}
    </div>
  );
}

export interface SwitchProps extends Base {}

/** Interruptor liga/desliga (`.switch`). Laranja quando ligado. */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch({ label, className, ...rest }, ref) {
  const sw = (
    <span className={cx('switch', className)}>
      <input type="checkbox" role="switch" ref={ref} aria-label={label ? undefined : rest['aria-label']} {...rest} />
    </span>
  );
  return label ? <label className="mk-switch-label">{sw}{label}</label> : sw;
});

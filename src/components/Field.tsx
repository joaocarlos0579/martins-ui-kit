import {
  forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from 'react';
import { cx } from '../cx';
import { Icon, type IconName } from './Icon';

export type FieldStatus = 'default' | 'error' | 'success';

export interface FieldShellProps {
  id: string;
  label?: ReactNode;
  hint?: ReactNode;
  /** Mensagem de erro: troca o hint, marca o campo como inválido. */
  error?: ReactNode;
  /** Mensagem de sucesso (borda verde). */
  success?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function FieldShell({ id, label, hint, error, success, className, children }: FieldShellProps) {
  const msg = error ?? success ?? hint;
  return (
    <div className={cx('field', className)}>
      {label && <label htmlFor={id}>{label}</label>}
      {children}
      {msg && (
        <span id={`${id}-hint`} className={cx('hint', error ? 'err' : success ? 'ok' : undefined)} role={error ? 'alert' : undefined}>
          {msg}
        </span>
      )}
    </div>
  );
}

export type FieldCommon = Pick<FieldShellProps, 'label' | 'hint' | 'error' | 'success'> & { fieldClassName?: string };

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, FieldCommon {
  /** Ícone dentro do campo, à esquerda (`.input-wrap`). */
  icon?: IconName;
}

/** Campo de texto (`.field` + `.input`) com rótulo, dica e estado de erro/sucesso. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, success, icon, id, className, fieldClassName, ...rest }, ref,
) {
  const auto = useId();
  const fid = id ?? auto;
  const input = (
    <input
      ref={ref}
      id={fid}
      className={cx('input', error ? 'is-error' : success ? 'is-ok' : undefined, className)}
      aria-invalid={error ? true : undefined}
      aria-describedby={error || success || hint ? `${fid}-hint` : undefined}
      {...rest}
    />
  );
  return (
    <FieldShell id={fid} label={label} hint={hint} error={error} success={success} className={fieldClassName}>
      {icon ? <div className="input-wrap"><Icon name={icon} />{input}</div> : input}
    </FieldShell>
  );
});

export interface SelectOption { value: string; label: string; disabled?: boolean }

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldCommon {
  options?: SelectOption[];
  /** Primeira opção vazia, ex.: "Selecione". */
  placeholder?: string;
}

/** Lista de seleção nativa (`.select`). */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, success, options, placeholder, id, className, fieldClassName, children, ...rest }, ref,
) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <FieldShell id={fid} label={label} hint={hint} error={error} success={success} className={fieldClassName}>
      <select
        ref={ref}
        id={fid}
        className={cx('select', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || success || hint ? `${fid}-hint` : undefined}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options?.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}
        {children}
      </select>
    </FieldShell>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldCommon {}

/** Texto longo (`.textarea`). */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, success, id, className, fieldClassName, ...rest }, ref,
) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <FieldShell id={fid} label={label} hint={hint} error={error} success={success} className={fieldClassName}>
      <textarea
        ref={ref}
        id={fid}
        className={cx('textarea', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || success || hint ? `${fid}-hint` : undefined}
        {...rest}
      />
    </FieldShell>
  );
});

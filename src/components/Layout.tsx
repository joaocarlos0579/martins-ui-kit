import { useId, type FieldsetHTMLAttributes, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../cx';
import { Icon, type IconName } from './Icon';
import { useControlled } from './controlled';

/* ---------------- Fieldset ---------------- */

export interface FieldsetProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  legend: ReactNode;
  description?: ReactNode;
}

/** Grupo de campos (`<fieldset>` + `<legend>`). `disabled` desabilita todos os campos de dentro. */
export function Fieldset({ legend, description, className, children, ...rest }: FieldsetProps) {
  return (
    <fieldset className={cx('mk-fieldset', className)} {...rest}>
      <legend>{legend}</legend>
      {description && <p className="t-small mk-fieldset-desc">{description}</p>}
      <div className="mk-fieldset-body">{children}</div>
    </fieldset>
  );
}

/* ---------------- Accordion ---------------- */

export interface AccordionItem {
  key: string;
  title: ReactNode;
  content: ReactNode;
  icon?: IconName;
  disabled?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** Mais de um aberto ao mesmo tempo. */
  multiple?: boolean;
  value?: string[];
  defaultValue?: string[];
  onChange?: (open: string[]) => void;
  className?: string;
}

/** Sanfona: cabeçalhos que abrem e fecham o conteúdo. Setas, Home e End andam entre os cabeçalhos. */
export function Accordion({ items, multiple, value, defaultValue = [], onChange, className }: AccordionProps) {
  const id = useId();
  const [open, setOpen] = useControlled(value, defaultValue, onChange);
  function toggle(k: string) {
    const isOpen = open.includes(k);
    setOpen(isOpen ? open.filter((x) => x !== k) : multiple ? [...open, k] : [k]);
  }
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const btns = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('.mk-acc-hd:not(:disabled)'));
    const i = btns.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    let n: number | undefined;
    if (e.key === 'ArrowDown') n = (i + 1) % btns.length;
    else if (e.key === 'ArrowUp') n = (i - 1 + btns.length) % btns.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = btns.length - 1;
    if (n === undefined) return;
    e.preventDefault();
    btns[n].focus();
  }
  return (
    <div className={cx('mk-acc', className)} onKeyDown={onKey}>
      {items.map((it) => {
        const on = open.includes(it.key);
        return (
          <div key={it.key} className={cx('mk-acc-item', on && 'is-open')}>
            <h3 className="mk-acc-h">
              <button
                type="button"
                className="mk-acc-hd"
                id={`${id}-${it.key}-h`}
                aria-expanded={on}
                aria-controls={`${id}-${it.key}-p`}
                disabled={it.disabled}
                onClick={() => toggle(it.key)}
              >
                {it.icon && <Icon name={it.icon} />}
                <span>{it.title}</span>
                <Icon name="chevd" className="mk-acc-chev" />
              </button>
            </h3>
            <div id={`${id}-${it.key}-p`} role="region" aria-labelledby={`${id}-${it.key}-h`} className="mk-acc-panel" hidden={!on}>
              {it.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Divider e Kbd ---------------- */

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  /** Texto no meio da linha. */
  label?: ReactNode;
  vertical?: boolean;
}

/** Linha divisória (`<hr>`), com texto opcional no meio ou na vertical. */
export function Divider({ label, vertical, className, ...rest }: DividerProps) {
  if (vertical) return <div role="separator" aria-orientation="vertical" className={cx('mk-divider-v', className)} {...rest} />;
  if (!label) return <hr className={cx('mk-divider', className)} />;
  return <div role="separator" className={cx('mk-divider-l', className)} {...rest}><span>{label}</span></div>;
}

/** Tecla de atalho (`<kbd>`). Para combinações, passe `keys`: `['Ctrl', 'K']`. */
export function Kbd({ children, keys }: { children?: ReactNode; keys?: string[] }) {
  if (keys) return <span className="mk-kbds">{keys.map((k, i) => <span key={k}>{i > 0 && <span aria-hidden>+</span>}<kbd className="mk-kbd">{k}</kbd></span>)}</span>;
  return <kbd className="mk-kbd">{children}</kbd>;
}

/* ---------------- Lista ---------------- */

export interface ListItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'title' | 'onClick'> {
  title: ReactNode;
  description?: ReactNode;
  icon?: IconName;
  /** Conteúdo à esquerda no lugar do ícone (ex.: `Avatar`). */
  leading?: ReactNode;
  /** Conteúdo à direita (badge, botão, valor). */
  trailing?: ReactNode;
  /** Torna o item clicável (botão). */
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
}

/** Item de `List`. */
export function ListItem({ title, description, icon, leading, trailing, onClick, selected, disabled, className, ...rest }: ListItemProps) {
  const body = (
    <>
      {leading ?? (icon && <span className="mk-list-ico"><Icon name={icon} /></span>)}
      <span className="mk-list-txt"><b>{title}</b>{description && <span className="t-small">{description}</span>}</span>
      {trailing && <span className="mk-list-end">{trailing}</span>}
    </>
  );
  return (
    <li className={cx('mk-list-item', selected && 'is-sel', className)} {...rest}>
      {onClick
        ? <button type="button" className="mk-list-row" aria-current={selected || undefined} disabled={disabled} onClick={onClick}>{body}</button>
        : <div className="mk-list-row">{body}</div>}
    </li>
  );
}

export interface ListProps extends HTMLAttributes<HTMLUListElement> {
  /** Com borda e fundo branco, como um card. */
  bordered?: boolean;
  /** Linhas divisórias entre os itens. Padrão true. */
  divided?: boolean;
}

/** Lista de itens com ícone, título, descrição e conteúdo à direita (`<ul>`). */
export function List({ bordered, divided = true, className, children, ...rest }: ListProps) {
  return <ul className={cx('mk-list', bordered && 'is-bordered', divided && 'is-divided', className)} {...rest}>{children}</ul>;
}

/* ---------------- Estado vazio ---------------- */

export interface EmptyStateProps {
  icon?: IconName;
  title: ReactNode;
  description?: ReactNode;
  /** Botões de ação. */
  actions?: ReactNode;
  className?: string;
  /** Mais compacto, para dentro de cards e painéis. */
  compact?: boolean;
}

/** Estado vazio: ícone, título, explicação e o próximo passo. */
export function EmptyState({ icon = 'inbox', title, description, actions, className, compact }: EmptyStateProps) {
  return (
    <div className={cx('mk-empty', compact && 'is-compact', className)}>
      <span className="mk-empty-ico"><Icon name={icon} /></span>
      <b className="t-h3">{title}</b>
      {description && <p className="t-small">{description}</p>}
      {actions && <div className="row mk-empty-actions">{actions}</div>}
    </div>
  );
}

/* ---------------- Linha do tempo ---------------- */

export type TimelineTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

export interface TimelineItem {
  key: string;
  title: ReactNode;
  /** Data e hora já formatadas. */
  time?: ReactNode;
  description?: ReactNode;
  icon?: IconName;
  tone?: TimelineTone;
}

/** Linha do tempo vertical (histórico, rastreio, auditoria), do mais antigo ao mais recente ou ao contrário. */
export function Timeline({ items, className }: { items: TimelineItem[]; className?: string }) {
  return (
    <ol className={cx('mk-tl', className)}>
      {items.map((it) => (
        <li key={it.key} className={`mk-tl-item tone-${it.tone ?? 'info'}`}>
          <span className="mk-tl-dot">{it.icon ? <Icon name={it.icon} /> : <i />}</span>
          <div className="mk-tl-body">
            <div className="mk-tl-hd"><b>{it.title}</b>{it.time && <span className="t-small">{it.time}</span>}</div>
            {it.description && <div className="t-small">{it.description}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ---------------- Etapas ---------------- */

export interface Step {
  key: string;
  label: ReactNode;
  description?: ReactNode;
  /** Etapa com erro (marca em vermelho). */
  error?: boolean;
  /** Etapa opcional (texto "Opcional"). */
  optional?: boolean;
}

export interface StepperProps {
  steps: Step[];
  /** Índice da etapa atual (0 = primeira). Igual a `steps.length` = tudo concluído. */
  current: number;
  orientation?: 'horizontal' | 'vertical';
  /** Clique nas etapas já concluídas para voltar a elas. */
  onStepClick?: (index: number) => void;
  className?: string;
}

/** Etapas de um processo (assistente, checkout, cadastro em partes). */
export function Stepper({ steps, current, orientation = 'horizontal', onStepClick, className }: StepperProps) {
  return (
    <ol className={cx('mk-steps', orientation === 'vertical' && 'is-vertical', className)}>
      {steps.map((s, i) => {
        const state = s.error ? 'error' : i < current ? 'done' : i === current ? 'current' : 'todo';
        const clickable = onStepClick && i < current;
        const marker = state === 'done' ? <Icon name="check" /> : state === 'error' ? <Icon name="x" /> : i + 1;
        const inner = (
          <>
            <span className="mk-step-n">{marker}</span>
            <span className="mk-step-txt">
              <b>{s.label}</b>
              {(s.description || s.optional) && <span className="t-small">{s.description ?? 'Opcional'}</span>}
            </span>
          </>
        );
        return (
          <li key={s.key} className={`mk-step is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            {clickable
              ? <button type="button" className="mk-step-in" onClick={() => onStepClick(i)}>{inner}</button>
              : <div className="mk-step-in">{inner}</div>}
            <span className="mk-sr">{state === 'done' ? 'concluída' : state === 'error' ? 'com erro' : state === 'current' ? 'atual' : 'pendente'}</span>
          </li>
        );
      })}
    </ol>
  );
}

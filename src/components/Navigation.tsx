import { Fragment, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../cx';
import { Icon } from './Icon';

/* ---------------- Tabs ---------------- */

export interface TabsProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  items: Array<{ value: T; label: ReactNode; disabled?: boolean }>;
  /** Nome acessível da lista de abas. */
  label: string;
  /** Prefixo dos ids; o painel deve usar `id={`${idPrefix}-panel-${value}`}`. */
  idPrefix?: string;
  className?: string;
}

/** Abas com marcador laranja (`.tabs`). Setas esquerda/direita, Home e End trocam de aba. */
export function Tabs<T extends string>({ value, onChange, items, label, idPrefix = 'tab', className }: TabsProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const enabled = items.map((it, i) => (it.disabled ? -1 : i)).filter((i) => i >= 0);

  function onKey(e: KeyboardEvent, i: number) {
    const pos = enabled.indexOf(i);
    let next: number | undefined;
    if (e.key === 'ArrowRight') next = enabled[(pos + 1) % enabled.length];
    else if (e.key === 'ArrowLeft') next = enabled[(pos - 1 + enabled.length) % enabled.length];
    else if (e.key === 'Home') next = enabled[0];
    else if (e.key === 'End') next = enabled[enabled.length - 1];
    if (next === undefined) return;
    e.preventDefault();
    refs.current[next]?.focus();
    onChange(items[next].value);
  }

  return (
    <div className={cx('tabs', className)} role="tablist" aria-label={label}>
      {items.map((it, i) => {
        const on = it.value === value;
        return (
          <button
            key={it.value}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="tab"
            id={`${idPrefix}-${it.value}`}
            aria-selected={on}
            aria-controls={`${idPrefix}-panel-${it.value}`}
            tabIndex={on ? 0 : -1}
            disabled={it.disabled}
            onClick={() => onChange(it.value)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {it.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- Breadcrumbs ---------------- */

export interface BreadcrumbItem { label: ReactNode; href?: string; onClick?: () => void }

/** Trilha de navegação (`.crumbs`). O último item é a página atual. */
export function Breadcrumbs({ items, className }: { items: BreadcrumbItem[]; className?: string }) {
  return (
    <nav className={cx('crumbs', className)} aria-label="Trilha de navegação">
      <ol>
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i}>
              {last ? (
                <b aria-current="page">{it.label}</b>
              ) : it.href || it.onClick ? (
                <a href={it.href ?? '#'} onClick={it.onClick && ((e) => { e.preventDefault(); it.onClick!(); })}>{it.label}</a>
              ) : (
                <span>{it.label}</span>
              )}
              {!last && <Icon name="chevr" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------------- Pagination ---------------- */

/** Páginas visíveis com reticências: 1 … 4 5 6 … 12. */
export function pageRange(page: number, total: number, siblings = 1): Array<number | 'gap'> {
  const first = Math.max(2, page - siblings);
  const last = Math.min(total - 1, page + siblings);
  const out: Array<number | 'gap'> = [1];
  if (first > 2) out.push('gap');
  for (let p = first; p <= last; p++) out.push(p);
  if (last < total - 1) out.push('gap');
  if (total > 1) out.push(total);
  return out;
}

export interface PaginationProps {
  page: number;
  total: number;
  onChange: (page: number) => void;
  siblings?: number;
  className?: string;
}

/** Paginação (`.pager`). */
export function Pagination({ page, total, onChange, siblings = 1, className }: PaginationProps) {
  return (
    <nav className={cx('pager', className)} aria-label="Paginação">
      <button type="button" aria-label="Página anterior" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <Icon name="chevl" />
      </button>
      {pageRange(page, total, siblings).map((p, i) => (
        <Fragment key={p === 'gap' ? `g${i}` : p}>
          {p === 'gap' ? (
            <span className="mk-gap" aria-hidden>…</span>
          ) : (
            <button
              type="button"
              aria-label={`Página ${p}`}
              aria-current={p === page ? 'page' : undefined}
              onClick={() => onChange(p)}
            >
              {p}
            </button>
          )}
        </Fragment>
      ))}
      <button type="button" aria-label="Próxima página" disabled={page >= total} onClick={() => onChange(page + 1)}>
        <Icon name="chevr" />
      </button>
    </nav>
  );
}

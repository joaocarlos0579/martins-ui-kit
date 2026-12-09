import type { Key, ReactNode, CSSProperties } from 'react';
import { cx } from '../cx';

export interface Column<T> {
  key: string;
  header: ReactNode;
  /** Conteúdo da célula. Padrão: `row[key]`. */
  render?: (row: T, index: number) => ReactNode;
  align?: 'left' | 'center' | 'right';
  width?: number | string;
}

export interface TableProps<T> {
  columns: Array<Column<T>>;
  rows: T[];
  rowKey: (row: T, index: number) => Key;
  /** Legenda para leitor de tela (fica oculta). */
  caption?: string;
  /** Texto quando não há linhas. */
  empty?: ReactNode;
  className?: string;
}

/** Tabela do kit (`.table-wrap` + `.tbl`): cabeçalho azul gelo, filetes finos e hover. */
export function Table<T>({ columns, rows, rowKey, caption, empty = 'Nenhum registro encontrado.', className }: TableProps<T>) {
  return (
    <div className={cx('table-wrap', className)}>
      <table className="tbl">
        {caption && <caption className="mk-sr">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cx(c.align && `is-${c.align}`, c.width !== undefined && 'has-w')} style={c.width !== undefined ? { '--col-w': typeof c.width === 'number' ? `${c.width}px` : c.width } as CSSProperties : undefined}>
                {c.header === '' ? <span className="mk-sr">Ações</span> : c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="mk-tbl-empty">{empty}</td></tr>
          ) : rows.map((r, i) => (
            <tr key={rowKey(r, i)}>
              {columns.map((c) => (
                <td key={c.key} className={c.align && `is-${c.align}`}>
                  {c.render ? c.render(r, i) : String((r as Record<string, unknown>)[c.key] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

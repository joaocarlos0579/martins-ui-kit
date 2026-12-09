import { useMemo, useState, type KeyboardEvent, type ReactNode, type CSSProperties } from 'react';
import { cx } from '../cx';
import { Icon, type IconName } from './Icon';
import { useControlled } from './controlled';

export interface TreeNode {
  id: string;
  label: ReactNode;
  icon?: IconName;
  children?: TreeNode[];
  disabled?: boolean;
}

export interface TreeProps {
  nodes: TreeNode[];
  /** Ids abertos. */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string) => void;
  label: string;
  className?: string;
}

interface Flat { node: TreeNode; level: number; parent: string | null }

/**
 * Árvore (pastas, categorias, plano de contas). Teclado: setas para cima e para baixo andam, direita abre ou
 * desce para o filho, esquerda fecha ou sobe para o pai, Home/End, Enter ou espaço seleciona, `*` abre os irmãos.
 */
export function Tree({
  nodes, expanded, defaultExpanded = [], onExpandedChange, selected, defaultSelected = null, onSelect, label, className,
}: TreeProps) {
  const [open, setOpen] = useControlled(expanded, defaultExpanded, onExpandedChange);
  const [sel, setSel] = useControlled<string | null>(selected, defaultSelected, onSelect as ((v: string | null) => void) | undefined);
  const [focus, setFocus] = useState<string | null>(null);

  // Só os nós visíveis, na ordem da tela.
  const visible = useMemo(() => {
    const out: Flat[] = [];
    const walk = (list: TreeNode[], level: number, parent: string | null) => list.forEach((n) => {
      out.push({ node: n, level, parent });
      if (n.children?.length && open.includes(n.id)) walk(n.children, level + 1, n.id);
    });
    walk(nodes, 1, null);
    return out;
  }, [nodes, open]);
  const current = focus && visible.some((v) => v.node.id === focus) ? focus : sel && visible.some((v) => v.node.id === sel) ? sel : visible[0]?.node.id;

  const toggle = (id: string) => setOpen(open.includes(id) ? open.filter((x) => x !== id) : [...open, id]);
  const move = (id: string | undefined, tree: HTMLElement) => {
    if (!id) return;
    setFocus(id);
    (tree.querySelector(`[data-id="${CSS.escape(id)}"]`) as HTMLElement | null)?.focus();
  };

  function onKey(e: KeyboardEvent<HTMLUListElement>) {
    const i = visible.findIndex((v) => v.node.id === current);
    if (i < 0) return;
    const { node, parent } = visible[i];
    const hasKids = !!node.children?.length;
    const isOpen = open.includes(node.id);
    const tree = e.currentTarget;
    switch (e.key) {
      case 'ArrowDown': move(visible[i + 1]?.node.id, tree); break;
      case 'ArrowUp': move(visible[i - 1]?.node.id, tree); break;
      case 'Home': move(visible[0]?.node.id, tree); break;
      case 'End': move(visible[visible.length - 1]?.node.id, tree); break;
      case 'ArrowRight':
        if (hasKids && !isOpen) toggle(node.id);
        else if (hasKids) move(node.children![0].id, tree);
        break;
      case 'ArrowLeft':
        if (hasKids && isOpen) toggle(node.id);
        else if (parent) move(parent, tree);
        break;
      case 'Enter': case ' ':
        if (!node.disabled) setSel(node.id);
        break;
      case '*': {
        const sibs = visible.filter((v) => v.parent === parent && v.node.children?.length).map((v) => v.node.id);
        setOpen([...new Set([...open, ...sibs])]);
        break;
      }
      default: return;
    }
    e.preventDefault();
  }

  function render(list: TreeNode[], level: number): ReactNode {
    return list.map((n) => {
      const hasKids = !!n.children?.length;
      const isOpen = open.includes(n.id);
      return (
        <li
          key={n.id}
          role="treeitem"
          data-id={n.id}
          aria-level={level}
          aria-expanded={hasKids ? isOpen : undefined}
          aria-selected={sel === n.id}
          aria-disabled={n.disabled || undefined}
          tabIndex={current === n.id ? 0 : -1}
          className="mk-tree-item"
          onFocus={(e) => { if (e.target === e.currentTarget) setFocus(n.id); }}
        >
          <div
            className={cx('mk-tree-row', sel === n.id && 'is-sel', n.disabled && 'is-disabled')}
            style={{ '--level': level } as CSSProperties}
            onClick={() => { setFocus(n.id); if (!n.disabled) setSel(n.id); }}
          >
            <span
              className={cx('mk-tree-tg', !hasKids && 'is-leaf')}
              aria-hidden
              onClick={(e) => { if (hasKids) { e.stopPropagation(); toggle(n.id); } }}
            >
              {hasKids && <Icon name={isOpen ? 'chevd' : 'chevr'} />}
            </span>
            {(n.icon ?? (hasKids ? 'folder' : undefined)) && <Icon name={n.icon ?? 'folder'} className="mk-tree-ico" />}
            <span className="mk-tree-lbl">{n.label}</span>
          </div>
          {hasKids && isOpen && <ul role="group">{render(n.children!, level + 1)}</ul>}
        </li>
      );
    });
  }

  return (
    <ul role="tree" aria-label={label} className={cx('mk-tree', className)} onKeyDown={onKey}>
      {render(nodes, 1)}
    </ul>
  );
}

import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { cx } from '../cx';
import { Icon } from './Icon';
import { useControlled } from './controlled';
/**
 * Árvore (pastas, categorias, plano de contas). Teclado: setas para cima e para baixo andam, direita abre ou
 * desce para o filho, esquerda fecha ou sobe para o pai, Home/End, Enter ou espaço seleciona, `*` abre os irmãos.
 */
export function Tree({ nodes, expanded, defaultExpanded = [], onExpandedChange, selected, defaultSelected = null, onSelect, label, className, }) {
    const [open, setOpen] = useControlled(expanded, defaultExpanded, onExpandedChange);
    const [sel, setSel] = useControlled(selected, defaultSelected, onSelect);
    const [focus, setFocus] = useState(null);
    // Só os nós visíveis, na ordem da tela.
    const visible = useMemo(() => {
        const out = [];
        const walk = (list, level, parent) => list.forEach((n) => {
            out.push({ node: n, level, parent });
            if (n.children?.length && open.includes(n.id))
                walk(n.children, level + 1, n.id);
        });
        walk(nodes, 1, null);
        return out;
    }, [nodes, open]);
    const current = focus && visible.some((v) => v.node.id === focus) ? focus : sel && visible.some((v) => v.node.id === sel) ? sel : visible[0]?.node.id;
    const toggle = (id) => setOpen(open.includes(id) ? open.filter((x) => x !== id) : [...open, id]);
    const move = (id, tree) => {
        if (!id)
            return;
        setFocus(id);
        tree.querySelector(`[data-id="${CSS.escape(id)}"]`)?.focus();
    };
    function onKey(e) {
        const i = visible.findIndex((v) => v.node.id === current);
        if (i < 0)
            return;
        const { node, parent } = visible[i];
        const hasKids = !!node.children?.length;
        const isOpen = open.includes(node.id);
        const tree = e.currentTarget;
        switch (e.key) {
            case 'ArrowDown':
                move(visible[i + 1]?.node.id, tree);
                break;
            case 'ArrowUp':
                move(visible[i - 1]?.node.id, tree);
                break;
            case 'Home':
                move(visible[0]?.node.id, tree);
                break;
            case 'End':
                move(visible[visible.length - 1]?.node.id, tree);
                break;
            case 'ArrowRight':
                if (hasKids && !isOpen)
                    toggle(node.id);
                else if (hasKids)
                    move(node.children[0].id, tree);
                break;
            case 'ArrowLeft':
                if (hasKids && isOpen)
                    toggle(node.id);
                else if (parent)
                    move(parent, tree);
                break;
            case 'Enter':
            case ' ':
                if (!node.disabled)
                    setSel(node.id);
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
    function render(list, level) {
        return list.map((n) => {
            const hasKids = !!n.children?.length;
            const isOpen = open.includes(n.id);
            return (_jsxs("li", { role: "treeitem", "data-id": n.id, "aria-level": level, "aria-expanded": hasKids ? isOpen : undefined, "aria-selected": sel === n.id, "aria-disabled": n.disabled || undefined, tabIndex: current === n.id ? 0 : -1, className: "mk-tree-item", onFocus: (e) => { if (e.target === e.currentTarget)
                    setFocus(n.id); }, children: [_jsxs("div", { className: cx('mk-tree-row', sel === n.id && 'is-sel', n.disabled && 'is-disabled'), style: { '--level': level }, onClick: () => { setFocus(n.id); if (!n.disabled)
                            setSel(n.id); }, children: [_jsx("span", { className: cx('mk-tree-tg', !hasKids && 'is-leaf'), "aria-hidden": true, onClick: (e) => { if (hasKids) {
                                    e.stopPropagation();
                                    toggle(n.id);
                                } }, children: hasKids && _jsx(Icon, { name: isOpen ? 'chevd' : 'chevr' }) }), (n.icon ?? (hasKids ? 'folder' : undefined)) && _jsx(Icon, { name: n.icon ?? 'folder', className: "mk-tree-ico" }), _jsx("span", { className: "mk-tree-lbl", children: n.label })] }), hasKids && isOpen && _jsx("ul", { role: "group", children: render(n.children, level + 1) })] }, n.id));
        });
    }
    return (_jsx("ul", { role: "tree", "aria-label": label, className: cx('mk-tree', className), onKeyDown: onKey, children: render(nodes, 1) }));
}

import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { cx } from '../../cx';
import { Icon } from '../Icon';
import { colName, colType } from './logic';
import { SidePanel } from '../Popover';
const ZONES = [
    { zone: 'groupBy', title: 'Agrupamentos', hint: 'Arraste colunas para cá para agrupar as linhas. A ordem define os níveis.', empty: 'Arraste uma coluna para agrupar' },
    { zone: 'visible', title: 'Colunas visíveis', hint: 'Arraste para reordenar.', empty: 'Todas as colunas estão ocultas' },
    { zone: 'hidden', title: 'Colunas ocultas', hint: 'Arraste de volta para "Colunas visíveis" para exibir.', empty: 'Nenhuma coluna oculta' },
];
/** Configuração de colunas: alterações ficam em rascunho até "Aplicar". */
export function ColumnPanel({ open, onClose, columns, state, defaults, onApply }) {
    const [draft, setDraft] = useState(state);
    const [drag, setDrag] = useState(null);
    const [over, setOver] = useState(null);
    useEffect(() => { if (open)
        setDraft(state); }, [open, state]);
    const byKey = new Map(columns.map((c) => [c.key, c]));
    const canGroup = (k) => {
        const c = byKey.get(k);
        if (!c)
            return false;
        return c.groupable ?? !['id', 'number'].includes(colType(c));
    };
    function move(key, from, to, index) {
        setDraft((d) => {
            const n = { visible: [...d.visible], hidden: [...d.hidden], groupBy: [...d.groupBy] };
            if (to === 'groupBy' && (!canGroup(key) || (from !== 'groupBy' && n.groupBy.includes(key))))
                return d;
            // Agrupar não tira a coluna das visíveis: só a acrescenta aos níveis.
            if (to === 'groupBy' && from !== 'groupBy') {
                n.groupBy.splice(index ?? n.groupBy.length, 0, key);
                return n;
            }
            const oldIdx = n[from].indexOf(key);
            n[from].splice(oldIdx, 1);
            if (from === 'groupBy' && to !== 'groupBy')
                return n; // remover nível de grupo
            let i = index ?? n[to].length;
            if (from === to && index !== undefined && oldIdx < index)
                i -= 1;
            n[to].splice(Math.max(0, i), 0, key);
            if (to === 'hidden')
                n.groupBy = n.groupBy.filter((g) => g !== key);
            return n;
        });
    }
    function step(zone, key, delta) {
        const i = draft[zone].indexOf(key);
        const j = i + delta;
        if (j < 0 || j >= draft[zone].length)
            return;
        setDraft((d) => {
            const arr = [...d[zone]];
            [arr[i], arr[j]] = [arr[j], arr[i]];
            return { ...d, [zone]: arr };
        });
    }
    function onDrop(e, zone) {
        e.preventDefault();
        if (drag)
            move(drag.key, drag.from, zone, over?.zone === zone ? over.index : undefined);
        setDrag(null);
        setOver(null);
    }
    return (_jsx(SidePanel, { open: open, onClose: onClose, title: "Configura\u00E7\u00E3o de colunas", footer: (_jsxs(_Fragment, { children: [_jsxs("button", { type: "button", className: "btn btn-ghost", onClick: () => setDraft(defaults), children: [_jsx(Icon, { name: "refresh" }), "Restaurar padr\u00E3o"] }), _jsx("span", { className: "mk-spacer" }), _jsx("button", { type: "button", className: "btn btn-ghost", onClick: onClose, children: "Cancelar" }), _jsx("button", { type: "button", className: "btn btn-primary", onClick: () => { onApply(draft); onClose(); }, children: "Aplicar" })] })), children: ZONES.map(({ zone, title, hint, empty }) => (_jsxs("section", { className: "dg-cc__sec", children: [_jsx("h3", { className: "dg-cc__title", children: title }), _jsx("p", { className: "t-small dg-cc__hint", children: hint }), _jsxs("ul", { className: cx('dg-cc__zone', over?.zone === zone && 'is-over'), "aria-label": title, onDragOver: (e) => { if (drag && (zone !== 'groupBy' || canGroup(drag.key))) {
                        e.preventDefault();
                        if (over?.zone !== zone)
                            setOver({ zone, index: draft[zone].length });
                    } }, onDragLeave: (e) => { if (!e.currentTarget.contains(e.relatedTarget))
                        setOver(null); }, onDrop: (e) => onDrop(e, zone), children: [draft[zone].length === 0 && _jsx("li", { className: "dg-cc__empty", children: empty }), draft[zone].map((k, i) => {
                            const c = byKey.get(k);
                            if (!c)
                                return null;
                            const nm = colName(c);
                            return (_jsxs("li", { className: cx('dg-cc__item', drag?.key === k && drag.from === zone && 'is-drag', over?.zone === zone && over.index === i && 'is-before'), draggable: true, onDragStart: (e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', k); setDrag({ key: k, from: zone }); }, onDragEnd: () => { setDrag(null); setOver(null); }, onDragOver: (e) => {
                                    if (!drag)
                                        return;
                                    e.preventDefault();
                                    e.stopPropagation();
                                    const r = e.currentTarget.getBoundingClientRect();
                                    const idx = e.clientY < r.top + r.height / 2 ? i : i + 1;
                                    if (over?.zone !== zone || over.index !== idx)
                                        setOver({ zone, index: idx });
                                }, onDrop: (e) => { e.stopPropagation(); onDrop(e, zone); }, children: [_jsx(Icon, { name: "grip", className: "dg-cc__grip" }), zone === 'groupBy' && _jsx("span", { className: "dg-cc__lvl", children: i + 1 }), _jsx("span", { className: "dg-cc__name", children: nm }), _jsxs("span", { className: "dg-cc__btns", children: [_jsx("button", { type: "button", className: "dg-icon-btn", "aria-label": `Mover ${nm} para cima`, title: "Mover para cima", disabled: i === 0, onClick: () => step(zone, k, -1), children: _jsx(Icon, { name: "chevu" }) }), _jsx("button", { type: "button", className: "dg-icon-btn", "aria-label": `Mover ${nm} para baixo`, title: "Mover para baixo", disabled: i === draft[zone].length - 1, onClick: () => step(zone, k, 1), children: _jsx(Icon, { name: "chevd" }) }), zone === 'visible' && canGroup(k) && !draft.groupBy.includes(k) && (_jsx("button", { type: "button", className: "dg-icon-btn", "aria-label": `Agrupar por ${nm}`, title: "Agrupar", onClick: () => move(k, 'visible', 'groupBy'), children: _jsx(Icon, { name: "layers" }) })), zone === 'visible' && (_jsx("button", { type: "button", className: "dg-icon-btn", "aria-label": `Ocultar ${nm}`, title: "Ocultar", onClick: () => move(k, 'visible', 'hidden'), children: _jsx(Icon, { name: "eyeOff" }) })), zone === 'hidden' && (_jsx("button", { type: "button", className: "dg-icon-btn", "aria-label": `Exibir ${nm}`, title: "Exibir", onClick: () => move(k, 'hidden', 'visible'), children: _jsx(Icon, { name: "eye" }) })), zone === 'groupBy' && (_jsx("button", { type: "button", className: "dg-icon-btn", "aria-label": `Remover agrupamento ${nm}`, title: "Remover agrupamento", onClick: () => move(k, 'groupBy', 'visible'), children: _jsx(Icon, { name: "x" }) }))] })] }, k));
                        })] })] }, zone))) }));
}

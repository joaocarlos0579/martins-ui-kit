import { useEffect, useState, type DragEvent } from 'react';
import { cx } from '../../cx';
import { Icon } from '../Icon';
import { colName, colType } from './logic';
import { SidePanel } from '../Popover';
import type { DataGridColumn, DataGridColumnState } from './types';

type Zone = 'groupBy' | 'visible' | 'hidden';

const ZONES: Array<{ zone: Zone; title: string; hint: string; empty: string }> = [
  { zone: 'groupBy', title: 'Agrupamentos', hint: 'Arraste colunas para cá para agrupar as linhas. A ordem define os níveis.', empty: 'Arraste uma coluna para agrupar' },
  { zone: 'visible', title: 'Colunas visíveis', hint: 'Arraste para reordenar.', empty: 'Todas as colunas estão ocultas' },
  { zone: 'hidden', title: 'Colunas ocultas', hint: 'Arraste de volta para "Colunas visíveis" para exibir.', empty: 'Nenhuma coluna oculta' },
];

export interface ColumnPanelProps<T> {
  open: boolean;
  onClose: () => void;
  columns: DataGridColumn<T>[];
  state: DataGridColumnState;
  defaults: DataGridColumnState;
  onApply: (s: DataGridColumnState) => void;
}

/** Configuração de colunas: alterações ficam em rascunho até "Aplicar". */
export function ColumnPanel<T>({ open, onClose, columns, state, defaults, onApply }: ColumnPanelProps<T>) {
  const [draft, setDraft] = useState(state);
  const [drag, setDrag] = useState<{ key: string; from: Zone } | null>(null);
  const [over, setOver] = useState<{ zone: Zone; index: number } | null>(null);
  useEffect(() => { if (open) setDraft(state); }, [open, state]);

  const byKey = new Map(columns.map((c) => [c.key, c]));
  const canGroup = (k: string) => {
    const c = byKey.get(k);
    if (!c) return false;
    return c.groupable ?? !['id', 'number'].includes(colType(c));
  };

  function move(key: string, from: Zone, to: Zone, index?: number) {
    setDraft((d) => {
      const n: DataGridColumnState = { visible: [...d.visible], hidden: [...d.hidden], groupBy: [...d.groupBy] };
      if (to === 'groupBy' && (!canGroup(key) || (from !== 'groupBy' && n.groupBy.includes(key)))) return d;
      // Agrupar não tira a coluna das visíveis: só a acrescenta aos níveis.
      if (to === 'groupBy' && from !== 'groupBy') {
        n.groupBy.splice(index ?? n.groupBy.length, 0, key);
        return n;
      }
      const oldIdx = n[from].indexOf(key);
      n[from].splice(oldIdx, 1);
      if (from === 'groupBy' && to !== 'groupBy') return n; // remover nível de grupo
      let i = index ?? n[to].length;
      if (from === to && index !== undefined && oldIdx < index) i -= 1;
      n[to].splice(Math.max(0, i), 0, key);
      if (to === 'hidden') n.groupBy = n.groupBy.filter((g) => g !== key);
      return n;
    });
  }

  function step(zone: Zone, key: string, delta: number) {
    const i = draft[zone].indexOf(key);
    const j = i + delta;
    if (j < 0 || j >= draft[zone].length) return;
    setDraft((d) => {
      const arr = [...d[zone]];
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return { ...d, [zone]: arr };
    });
  }

  function onDrop(e: DragEvent, zone: Zone) {
    e.preventDefault();
    if (drag) move(drag.key, drag.from, zone, over?.zone === zone ? over.index : undefined);
    setDrag(null); setOver(null);
  }

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Configuração de colunas"
      footer={(
        <>
          <button type="button" className="btn btn-ghost" onClick={() => setDraft(defaults)}><Icon name="refresh" />Restaurar padrão</button>
          <span className="mk-spacer" />
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="button" className="btn btn-primary" onClick={() => { onApply(draft); onClose(); }}>Aplicar</button>
        </>
      )}
    >
      {ZONES.map(({ zone, title, hint, empty }) => (
        <section key={zone} className="dg-cc__sec">
          <h3 className="dg-cc__title">{title}</h3>
          <p className="t-small dg-cc__hint">{hint}</p>
          <ul
            className={cx('dg-cc__zone', over?.zone === zone && 'is-over')}
            aria-label={title}
            onDragOver={(e) => { if (drag && (zone !== 'groupBy' || canGroup(drag.key))) { e.preventDefault(); if (over?.zone !== zone) setOver({ zone, index: draft[zone].length }); } }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null); }}
            onDrop={(e) => onDrop(e, zone)}
          >
            {draft[zone].length === 0 && <li className="dg-cc__empty">{empty}</li>}
            {draft[zone].map((k, i) => {
              const c = byKey.get(k);
              if (!c) return null;
              const nm = colName(c);
              return (
                <li
                  key={k}
                  className={cx('dg-cc__item', drag?.key === k && drag.from === zone && 'is-drag', over?.zone === zone && over.index === i && 'is-before')}
                  draggable
                  onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', k); setDrag({ key: k, from: zone }); }}
                  onDragEnd={() => { setDrag(null); setOver(null); }}
                  onDragOver={(e) => {
                    if (!drag) return;
                    e.preventDefault(); e.stopPropagation();
                    const r = e.currentTarget.getBoundingClientRect();
                    const idx = e.clientY < r.top + r.height / 2 ? i : i + 1;
                    if (over?.zone !== zone || over.index !== idx) setOver({ zone, index: idx });
                  }}
                  onDrop={(e) => { e.stopPropagation(); onDrop(e, zone); }}
                >
                  <Icon name="grip" className="dg-cc__grip" />
                  {zone === 'groupBy' && <span className="dg-cc__lvl">{i + 1}</span>}
                  <span className="dg-cc__name">{nm}</span>
                  <span className="dg-cc__btns">
                    <button type="button" className="dg-icon-btn" aria-label={`Mover ${nm} para cima`} title="Mover para cima" disabled={i === 0} onClick={() => step(zone, k, -1)}><Icon name="chevu" /></button>
                    <button type="button" className="dg-icon-btn" aria-label={`Mover ${nm} para baixo`} title="Mover para baixo" disabled={i === draft[zone].length - 1} onClick={() => step(zone, k, 1)}><Icon name="chevd" /></button>
                    {zone === 'visible' && canGroup(k) && !draft.groupBy.includes(k) && (
                      <button type="button" className="dg-icon-btn" aria-label={`Agrupar por ${nm}`} title="Agrupar" onClick={() => move(k, 'visible', 'groupBy')}><Icon name="layers" /></button>
                    )}
                    {zone === 'visible' && (
                      <button type="button" className="dg-icon-btn" aria-label={`Ocultar ${nm}`} title="Ocultar" onClick={() => move(k, 'visible', 'hidden')}><Icon name="eyeOff" /></button>
                    )}
                    {zone === 'hidden' && (
                      <button type="button" className="dg-icon-btn" aria-label={`Exibir ${nm}`} title="Exibir" onClick={() => move(k, 'hidden', 'visible')}><Icon name="eye" /></button>
                    )}
                    {zone === 'groupBy' && (
                      <button type="button" className="dg-icon-btn" aria-label={`Remover agrupamento ${nm}`} title="Remover agrupamento" onClick={() => move(k, 'groupBy', 'visible')}><Icon name="x" /></button>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </SidePanel>
  );
}

import { useEffect, useState } from 'react';
import { Icon, type DataGridDensity } from '../../src';
import { DEFAULT_PROPS, TealGrid, type GridProps } from './TealGrid';

const FULL = '#/tela-cheia';

function useHash() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}

/** Página de exemplo: painel de propriedades + grade, ou só a grade (tela cheia). */
export function TealPage() {
  const hash = useHash();
  if (hash === FULL) {
    return (
      <main className="tkp-full">
        <h1 className="mk-sr">Despensa</h1>
        <TealGrid p={DEFAULT_PROPS} />
      </main>
    );
  }
  return <Playground />;
}

const CHECKS: Array<{ group: string; items: Array<{ key: keyof GridProps; label: string }> }> = [
  { group: 'Colunas de comando', items: [{ key: 'selection', label: 'Seleção' }, { key: 'toggle', label: 'Ativo' }, { key: 'actions', label: 'Ações' }] },
  { group: 'Visual', items: [{ key: 'editable', label: 'Edição inline' }, { key: 'tint', label: 'Tom por status' }, { key: 'stripes', label: 'Listras' }, { key: 'totals', label: 'Totais' }] },
];

function Playground() {
  const [p, setP] = useState<GridProps>(DEFAULT_PROPS);

  function set(key: keyof GridProps, value: boolean) {
    setP((cur) => {
      const n = { ...cur, [key]: value };
      // Tom por status e listras não combinam: ligar um desliga o outro.
      if (key === 'tint' && value) n.stripes = false;
      if (key === 'stripes' && value) n.tint = false;
      return n;
    });
  }

  return (
    <article className="tkp-page">
      <header className="tkp-header">
        <p className="tkp-kicker"><a href="./index.html#/grade">Arte de Programar UI Kit</a> · tema Teal</p>
        <h1 className="tkp-title">Grade de dados</h1>
        <p className="tkp-summary">
          A despensa de uma casa em uma grade: procure um produto, filtre pela categoria, ordene pela validade,
          marque o que acabou e ajuste onde comprar cada item. Use o painel ao lado para ligar e desligar cada recurso.
        </p>
      </header>

      <section className="tkp-block" aria-labelledby="tkp-pg">
        <h2 className="tkp-block-title" id="tkp-pg">Experimente</h2>
        <p className="tkp-intro">
          30 produtos de exemplo. As mudanças no painel valem na hora.
        </p>
        <div className="tkp-pg">
          <div className="tkp-pg-controls" role="group" aria-label="Propriedades da grade">
            {CHECKS.map((g) => (
              <fieldset className="tkp-ctrl-group" key={g.group}>
                <legend className="tkp-ctrl-label">{g.group}</legend>
                {g.items.map((it) => (
                  <label className="check tkp-ctrl-check" key={it.key}>
                    <input type="checkbox" checked={p[it.key] as boolean} onChange={(e) => set(it.key, e.target.checked)} />
                    <span>{it.label}</span>
                  </label>
                ))}
              </fieldset>
            ))}
            <div className="tkp-ctrl-group">
              <span className="tkp-ctrl-label" id="tkp-dens">Densidade</span>
              <div className="tkp-btn-group" role="group" aria-labelledby="tkp-dens">
                {(['sm', 'md', 'lg'] as DataGridDensity[]).map((d) => (
                  <button key={d} type="button" aria-pressed={p.density === d} onClick={() => setP((c) => ({ ...c, density: d }))}>{d}</button>
                ))}
              </div>
            </div>
          </div>
          <div className="tkp-pg-preview" role="region" aria-label="Prévia da grade" tabIndex={-1}>
            <TealGrid p={p} />
          </div>
        </div>
        <div className="tkp-preview-actions">
          <a className="btn btn-outline btn-sm" href={`./teal.html${FULL}`} target="_blank" rel="noopener">
            <Icon name="layoutTop" />
            Abrir em tela cheia
          </a>
        </div>
      </section>
    </article>
  );
}

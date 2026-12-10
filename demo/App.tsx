import { useEffect, useMemo, useRef, useState } from 'react';
import { Badge, Breadcrumbs, Button, Icon, Segmented } from '../src';
import { SECTIONS } from './sections';
import logo from '../image/martim-pescador-logo.svg';

/** Seção atual a partir do hash: `#/botoes` → `botoes`. */
function hashId() {
  return location.hash.replace(/^#\/?/, '') || SECTIONS[0].id;
}

export function App() {
  const [active, setActive] = useState(hashId);
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [shadow, setShadow] = useState<'on' | 'off'>('on');
  const [theme, setTheme] = useState<'martins' | 'escuro'>(() => (localStorage.getItem('mk-demo-theme') === 'escuro' ? 'escuro' : 'martins'));
  const search = useRef<HTMLInputElement>(null);

  // Sombra global, como o seletor do kit.
  useEffect(() => { document.documentElement.setAttribute('data-shadow', shadow); }, [shadow]);

  // Tema: Escuro liga a classe dark no <html> e troca as cores de todos os componentes.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'escuro');
    localStorage.setItem('mk-demo-theme', theme);
  }, [theme]);

  // Endereço por hash: rola até a seção.
  useEffect(() => {
    const go = (smooth: boolean) => document.getElementById(hashId())?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
    const onHash = () => go(true);
    window.addEventListener('hashchange', onHash);
    (document.fonts?.ready ?? Promise.resolve()).then(() => setTimeout(() => go(false), 60));
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Marca no menu a seção visível.
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-20% 0px -70% 0px' },
    );
    SECTIONS.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  // Ctrl + K foca a busca.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); search.current?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map = new Map<string, typeof SECTIONS>();
    SECTIONS.filter((s) => s.title.toLowerCase().includes(q)).forEach((s) => {
      map.set(s.group, [...(map.get(s.group) ?? []), s]);
    });
    return [...map.entries()];
  }, [query]);

  const current = SECTIONS.find((s) => s.id === active) ?? SECTIONS[0];

  return (
    <div className="app">
      <aside className={menuOpen ? 'side open' : 'side'}>
        <div className="brand">
          <img src={logo} width={44} height={44} alt="" />
          <div><span className="name">Arte de Programar</span><small>Design System · React</small></div>
        </div>
        <label className="search">
          <Icon name="search" />
          <input ref={search} placeholder="Buscar..." autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Buscar seção" />
          <span className="kbd">Ctrl + K</span>
        </label>
        <div className="ver"><span>v0.2.0</span><Badge tone="accent" noDot>React</Badge></div>
        <nav className="nav" aria-label="Seções">
          {groups.map(([g, items]) => (
            <div key={g}>
              <h6>{g}</h6>
              {items.map((s) => (
                <a
                  key={s.id}
                  href={`#/${s.id}`}
                  className={s.id === active ? 'on' : undefined}
                  aria-current={s.id === active ? 'location' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {s.title}
                </a>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="main">
        <header className="top">
          <Button variant="secondary" iconOnly icon="menu" aria-label="Menu" className="menu-btn" onClick={() => setMenuOpen((o) => !o)} />
          <Breadcrumbs items={[{ label: 'Kit' }, { label: current.title }]} />
          <div className="row" style={{ gap: 12 }}>
            <span className="t-small" style={{ fontWeight: 600 }}>Tema</span>
            <Segmented
              label="Tema"
              value={theme}
              onChange={setTheme}
              options={[{ value: 'martins', label: 'Arte de Programar' }, { value: 'escuro', label: 'Escuro' }]}
            />
            <span className="t-small" style={{ fontWeight: 600 }}>Sombras</span>
            <Segmented
              label="Sombras"
              value={shadow}
              onChange={setShadow}
              options={[{ value: 'on', label: 'Com sombra' }, { value: 'off', label: 'Sem sombra' }]}
            />
          </div>
        </header>

        <div className="content">
          {SECTIONS.map(({ id, title, lead, Body }) => (
            <section key={id} id={id}>
              {id !== 'inicio' && <h2>{title}</h2>}
              {lead && <p className="lead">{lead}</p>}
              <Body />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

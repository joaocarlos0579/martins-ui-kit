import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from '../src';
import { Sub } from './frame';
import logo from '../../image/martim-pescador-logo.svg';
// Telas mobile do kit estático: kit.js cria o sprite #i-* e window.ic; phones.js cria window.PH.
import '../../phone.css';
import '../../kit.js';
import '../../phones.js';

/* Seções de referência visual, portadas de ../../index.html e ../../mobile.html. Mantenha em sincronia. */

declare global {
  interface Window { PH: { phone: (cls: string, inner: string, light?: boolean) => string; app: string[]; game: string[] } }
}

/* ---------- contraste (WCAG) ---------- */

function lum(h: string) {
  const c = [1, 3, 5].map((i) => {
    const v = parseInt(h.substr(i, 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function ratio(a: string, b: string) {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

type Swatch = [nome: string, hex: string, uso: string];

function Swatches({ items }: { items: Swatch[] }) {
  return (
    <div className="grid g4">
      {items.map(([nome, hex, uso]) => {
        const fg = ratio(hex, '#12324A') >= ratio(hex, '#FFFFFF') ? '#12324A' : '#FFFFFF';
        return (
          <div className="sw" key={hex + nome}>
            <i style={{ background: hex, color: fg }}>Aa · {ratio(hex, fg).toFixed(1)}:1</i>
            <div><b>{nome}</b><code>{hex}</code><br /><span className="t-small" style={{ fontSize: 12 }}>{uso}</span></div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Cores ---------- */

const AZUIS: Swatch[] = [['Azul Névoa', '#F2F8FD', 'Fundo geral'], ['Azul Gelo', '#E1F0FB', 'Superfícies, campos'], ['Azul Bruma', '#C5DFF3', 'Bordas, divisores'], ['Azul Céu', '#8EC9F2', 'Secundária, realces'], ['Azul Aqua', '#4BA3E3', 'Principal, informação'], ['Azul Oceano', '#2478B5', 'Ação, links, botão primário'], ['Azul Marinho', '#12324A', 'Texto e títulos']];
const LARANJAS: Swatch[] = [['Laranja Pêssego', '#FFE3CC', 'Fundo de destaque'], ['Laranja Vivo', '#FF8A3D', 'Ação principal (CTA)'], ['Laranja Intenso', '#F26B1D', 'Hover e estado ativo']];
const AMARELOS: Swatch[] = [['Amarelo Creme', '#FFF4C7', 'Fundo de destaque, selos'], ['Amarelo Sol', '#FFDF6B', 'Ilustrações, realces'], ['Amarelo Vivo', '#FFC72C', 'Moedas, estrelas, destaque'], ['Amarelo Mel', '#F5B400', 'Hover e estado ativo'], ['Amarelo Âmbar', '#7A5A00', 'Texto sobre amarelo suave']];
const PASTEL: Swatch[] = [['Pastel Céu', '#D4EAFB', 'Fundos azulados'], ['Pastel Água', '#C8F0F0', 'Tags, ilustrações'], ['Pastel Menta', '#CFF1E3', 'Sucesso suave, compras feitas'], ['Pastel Limão', '#EEF5C2', 'Realces, tags'], ['Pastel Creme', '#FFF1BF', 'Avaliações, novidades'], ['Pastel Pêssego', '#FFD9BF', 'Cozinha, calor'], ['Pastel Rosa', '#FFD6E2', 'Favoritos, campanhas'], ['Pastel Lavanda', '#E2DAFA', 'Pessoas, categorias']];
const VIBRANTE: Swatch[] = [['Vibrante Azul', '#1E7BFF', 'Dados, links em campanha'], ['Vibrante Ciano', '#00C8E6', 'Dados, ilustrações'], ['Vibrante Verde', '#1ECB8B', 'Dados, conquistas'], ['Vibrante Lima', '#A6E22E', 'Dados, jogos'], ['Vibrante Amarelo', '#FFC800', 'Moedas, destaque'], ['Vibrante Laranja', '#FF7A00', 'Campanhas, jogos'], ['Vibrante Rosa', '#FF3D8B', 'Campanhas, jogos'], ['Vibrante Violeta', '#7C4DFF', 'Dados, jogos']];
const SEMANTICAS: Swatch[] = [['Sucesso', '#2FB586', 'Confirmações'], ['Sucesso suave', '#DDF5EC', 'Fundo do alerta'], ['Aviso', '#F2B01E', 'Atenção'], ['Aviso suave', '#FFF2D1', 'Fundo do alerta'], ['Erro', '#E5555D', 'Falhas, exclusão'], ['Erro forte', '#C93A42', 'Botão destrutivo (texto branco)'], ['Erro suave', '#FDE3E4', 'Fundo do alerta'], ['Informação', '#4BA3E3', 'Avisos neutros'], ['Info suave', '#E1F0FB', 'Fundo do alerta']];

const TILES = [['--pastel-sky', 'bag', 'Despensa'], ['--pastel-mint', 'checkc', 'Compras'], ['--pastel-lavender', 'user', 'Família'], ['--pastel-peach', 'cart', 'Mercado'], ['--pastel-rose', 'heart', 'Favoritos'], ['--pastel-cream', 'star', 'Avaliações']] as const;
const VIVOS = [['blue', 'Azul', 48], ['cyan', 'Ciano', 72], ['green', 'Verde', 60], ['lime', 'Lima', 88], ['yellow', 'Amarelo', 40], ['orange', 'Laranja', 66], ['pink', 'Rosa', 52], ['violet', 'Violeta', 80]] as const;

export function Cores() {
  return (
    <>
      <Sub>Azuis</Sub><Swatches items={AZUIS} />
      <Sub>Laranja (acento)</Sub><Swatches items={LARANJAS} />
      <Sub>Amarelo (destaque secundário)</Sub><Swatches items={AMARELOS} />
      <Sub>Paleta pastel</Sub><Swatches items={PASTEL} />
      <Sub>Paleta vibrante</Sub><Swatches items={VIBRANTE} />
      <Sub>Aplicação das paletas</Sub>
      <div className="grid g2">
        <div className="demo">
          <div className="t-cap" style={{ marginBottom: 12 }}>Pastel · categorias, fundos e ilustrações</div>
          <div className="grid g2" style={{ gap: 10 }}>
            {TILES.map(([cor, ic, txt]) => (
              <div key={txt} className="ptile" style={{ background: `var(${cor})` }}><Icon name={ic} />{txt}</div>
            ))}
          </div>
          <div className="row" style={{ marginTop: 14, gap: 8 }}>
            {['aqua', 'lime', 'lavender', 'rose'].map((c) => (
              <span key={c} className="badge nodot" style={{ background: `var(--pastel-${c})` }}>Tag</span>
            ))}
          </div>
        </div>
        <div className="demo">
          <div className="t-cap" style={{ marginBottom: 12 }}>Vibrante · gráficos, jogos e campanhas</div>
          <div className="vchart">
            {VIVOS.map(([c, , h]) => <i key={c} style={{ height: `${h}%`, background: `var(--vivid-${c})` }} />)}
          </div>
          <div className="vleg">
            {VIVOS.map(([c, nome]) => <span key={c}><b style={{ background: `var(--vivid-${c})` }} />{nome}</span>)}
          </div>
        </div>
      </div>
      <div className="alert a-info" style={{ marginTop: 16 }}>
        <Icon name="info" />
        <div><b>Como usar as paletas estendidas</b>Pastel: fundos, categorias e ilustrações, sempre com texto azul marinho. Vibrante: dados, jogos e campanhas, com texto azul marinho ou branco conforme o contraste exibido na amostra. Em telas de ação, mantenha o laranja como único destaque.</div>
      </div>
      <Sub>Semânticas — alertas</Sub><Swatches items={SEMANTICAS} />
      <Sub>Regras</Sub>
      <div className="grid g2">
        <div className="alert a-info"><Icon name="info" /><div><b>Proporção 60 / 30 / 10</b>60% azuis claros (fundos), 30% azul principal e marinho (estrutura e texto), 10% laranja (ação).</div></div>
        <div className="alert a-warning"><Icon name="alert" /><div><b>Texto sobre laranja, amarelo e alertas</b>Use sempre o azul marinho <code>#12324A</code>. Texto branco não atinge contraste sobre laranja, amarelo ou verde.</div></div>
        <div className="alert a-info" style={{ gridColumn: 'span 2', background: 'var(--yellow-100)', borderColor: 'var(--yellow-500)', color: 'var(--yellow-700)' }}>
          <Icon name="star" />
          <div><b>Quando usar o amarelo</b>Recompensas, avaliações, novidades e destaques de comunicação. O laranja continua reservado à ação principal da tela. O amarelo sobre azul oceano serve a gráficos e textos grandes (cerca de 3:1); sobre azul marinho o contraste é de cerca de 8,5:1.</div>
        </div>
      </div>
    </>
  );
}

/* ---------- Tipografia ---------- */

const ESCALA = [
  ['t-display', 'Display 40', 'Space Grotesk · 600 · -2%'],
  ['t-h1', 'Título 1 — 32', 'Space Grotesk · 600 · -1,5%'],
  ['t-h2', 'Título 2 — 24', 'Space Grotesk · 600'],
  ['t-h3', 'Título 3 — 18', 'Space Grotesk · 600'],
  ['t-body', 'Corpo — 16. Compras da casa simples, rápidas e organizadas.', 'Manrope · 500'],
  ['t-small', 'Texto de apoio — 14', 'Manrope · 500 · #5C7285'],
  ['t-cap', 'Legenda — 11', 'Manrope · 600 · caixa alta · 0,18em'],
];
const PRE: CSSProperties = { fontSize: 12, lineHeight: 1.6, overflow: 'auto', whiteSpace: 'pre' };

function Familia({ cap, nome, display }: { cap: string; nome: string; display?: boolean }) {
  const ff: CSSProperties = display ? { fontFamily: 'var(--font-display)' } : {};
  return (
    <div className="demo">
      <div className="t-cap">{cap}</div>
      <div style={{ ...ff, fontSize: 56, fontWeight: 600, lineHeight: 1.1, margin: '10px 0 4px' }}>Aa 0123</div>
      <div style={{ ...ff, fontSize: 20, fontWeight: 600 }}>{nome}</div>
      <div className="row" style={{ ...ff, gap: 20, marginTop: 10, fontSize: 22 }}>
        <span style={{ fontWeight: 500 }}>500 Medium</span><span style={{ fontWeight: 600 }}>600 SemiBold</span>
      </div>
    </div>
  );
}

export function Tipografia() {
  return (
    <>
      <div className="grid g2">
        <Familia cap="Títulos e números" nome="Space Grotesk" display />
        <Familia cap="Corpo e rótulos" nome="Manrope" />
      </div>
      <Sub>Escala</Sub>
      <div className="demo">
        {ESCALA.map(([cls, txt, spec]) => (
          <div className="tok" key={cls}><span className={cls} style={{ flex: 1 }}>{txt}</span><code>{spec}</code></div>
        ))}
      </div>
      <Sub>Rótulos pequenos</Sub>
      <div className="demo grid g2" style={{ alignItems: 'center' }}>
        <div className="grid" style={{ gap: 16 }}>
          <div className="t-cap">Legenda · Nome do time</div>
          <div className="tabs"><a className="on">Fichas</a><a>Ranking</a><a>Histórico</a></div>
          <div className="row"><span className="badge b-success">Em estoque</span><span className="badge b-yellow">Novo</span><span className="badge b-accent">Fichas</span></div>
        </div>
        <div className="t-small">Legendas, nomes de time, "FICHAS", abas e selos usam <b>CAIXA ALTA</b> com espaçamento entre letras de <code>0,18em</code>, peso 600 e tamanho de 10 a 12px.</div>
      </div>
      <Sub>Placar e contadores</Sub>
      <div className="demo grid g2" style={{ alignItems: 'center' }}>
        <div className="grid" style={{ gap: 10, maxWidth: 340 }}>
          {[['Time Azul', '1.111'], ['Time Laranja', '8.888'], ['Fichas', '0.427']].map(([l, v]) => (
            <div key={l} className="row" style={{ justifyContent: 'space-between' }}><span className="t-cap">{l}</span><span className="num" style={{ fontSize: 40 }}>{v}</span></div>
          ))}
        </div>
        <div className="t-small">Algarismos tabulares (<code>font-variant-numeric: tabular-nums</code>; no Android, <code>fontFeatureSettings = "tnum"</code>) mantêm os dígitos alinhados quando o valor muda.</div>
      </div>
      <Sub>Regras</Sub>
      <div className="grid g2">
        <div className="alert a-success"><Icon name="checkc" /><div><b>Pode</b>Space Grotesk e Manrope; pesos 500 e 600; tamanhos e tracking da escala; fallback <code>system-ui, sans-serif</code>.</div></div>
        <div className="alert a-danger"><Icon name="xc" /><div><b>Proibido</b>Pesos 400 e 700; itálico; negrito sintético; <code>text-shadow</code>, brilho (glow) e gradiente em texto.</div></div>
      </div>
      <Sub>Implementação</Sub>
      <div className="grid g2">
        <div className="demo"><div className="t-cap" style={{ marginBottom: 8 }}>Web · woff2 em fonts/</div>
          <pre style={PRE}>{`@font-face{
  font-family:"Space Grotesk";
  font-weight:500;
  src:url("fonts/space-grotesk-latin-500-normal.woff2")
      format("woff2");
}
/* repetir para 600 e para Manrope */
html{font-synthesis:none}
body{font-family:"Manrope",system-ui,sans-serif;
     font-weight:500}`}</pre></div>
        <div className="demo"><div className="t-cap" style={{ marginBottom: 8 }}>Android · res/font/ (ttf)</div>
          <pre style={PRE}>{`<!-- res/font/manrope.xml -->
<font-family xmlns:android="...">
  <font android:font="@font/manrope_medium"
        android:fontWeight="500"/>
  <font android:font="@font/manrope_semibold"
        android:fontWeight="600"/>
</font-family>

// Compose
TextStyle(fontFamily = Manrope,
  fontFeatureSettings = "tnum")`}</pre></div>
      </div>
    </>
  );
}

/* ---------- Raio e espaçamento ---------- */

export function Forma() {
  return (
    <div className="grid g2">
      <div className="demo">
        <h4 className="t-cap" style={{ marginBottom: 8 }}>Raio</h4>
        {([['sm', 8], ['md', 12], ['lg', 16], ['xl', 24], ['pill', 999]] as const).map(([n, r]) => (
          <div className="tok" key={n}><div className="box" style={{ width: 56, height: 36, borderRadius: r }} /><b>{n}</b><code style={{ marginLeft: 'auto' }}>{r}px</code></div>
        ))}
      </div>
      <div className="demo">
        <h4 className="t-cap" style={{ marginBottom: 8 }}>Espaçamento</h4>
        {[4, 8, 12, 16, 24, 32, 48].map((s, i) => (
          <div className="tok" key={s}><div className="box" style={{ width: s, height: 20, borderRadius: 4 }} /><b>space-{i + 1}</b><code style={{ marginLeft: 'auto' }}>{s}px</code></div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Sombras ---------- */

function Comparacao({ cls, cap, card, cardTxt, alerta }: { cls: string; cap: string; card: string; cardTxt: ReactNode; alerta: string }) {
  return (
    <div className={`cmp ${cls}`}>
      <span className="t-cap">{cap}</span>
      <div className="row"><button className="btn btn-primary">Primário</button><button className="btn btn-accent">Ação</button><button className="btn btn-yellow">Destaque</button></div>
      <div className="card"><b>{card}</b><div className="t-small">{cardTxt}</div></div>
      <div className="field"><label>Campo</label><input className="input" placeholder="Digite aqui" /></div>
      <div className="alert a-success"><Icon name="checkc" /><div><b>Operação concluída</b>{alerta}</div></div>
    </div>
  );
}

export function Sombras() {
  return (
    <>
      <div className="grid g2">
        <Comparacao cls="sh" cap="Com sombra" card="Card elevado" cardTxt={<>Sombra <code>0 4px 14px</code> a 13% de azul oceano.</>} alerta="Alerta com sombra mínima." />
        <Comparacao cls="fl" cap="Sem sombra" card="Card contornado" cardTxt={<>Contorno de 2px em <code>#C5DFF3</code>, sem elevação.</>} alerta="Alerta contornado." />
      </div>
      <Sub>Níveis de elevação (versão com sombra)</Sub>
      <div className="grid g4 sh" style={{ background: 'var(--bg)', padding: 24, borderRadius: 'var(--r-lg)' }}>
        <div className="shbox" style={{ boxShadow: 'var(--sh1)' }}>sh1 · cartões</div>
        <div className="shbox" style={{ boxShadow: 'var(--sh2)' }}>sh2 · destaque</div>
        <div className="shbox" style={{ boxShadow: 'var(--sh3)' }}>sh3 · modal</div>
        <div className="shbox" style={{ boxShadow: 'var(--shb-accent)', background: 'var(--accent)' }}>botão acento</div>
      </div>
    </>
  );
}

/* ---------- Variante amarela (gold) ---------- */

const GOLD_TOKENS = ['gold', 'gold-hover', 'gold-press', 'on-gold', 'gold-soft'];
const GOLD_ESTADOS = [['Normal', ''], ['Hover', 'is-hover'], ['Pressed', 'is-press'], ['Desabilitado', 'is-disabled'], ['Foco', 'is-focus']] as const;

/** Lê os tokens do tema (data-theme) já aplicados e calcula o contraste, como o kit estático. */
function GoldPainel({ theme, cap }: { theme: 'dark' | 'light'; cap: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [v, setV] = useState<Record<string, string>>({});
  useLayoutEffect(() => {
    const cs = getComputedStyle(ref.current!);
    const out: Record<string, string> = {};
    [...GOLD_TOKENS, 'surface-0', 'surface-1'].forEach((n) => { out[n] = cs.getPropertyValue(`--${n}`).trim().toUpperCase(); });
    setV(out);
  }, []);
  const f = (a: string, b: string) => {
    if (!a || !b) return null;
    const r = ratio(a, b);
    return <><b>{r.toFixed(1).replace('.', ',')}:1</b> {r >= 4.5 ? '(ok)' : '(falha)'}</>;
  };
  return (
    <div className="gp" data-theme={theme} ref={ref}>
      <div className="t-cap">{cap}</div>
      <div className="gp-tokens">
        {GOLD_TOKENS.map((t) => (
          <div className="gp-tok" key={t}><i style={{ background: `var(--${t})` }} /><div><b>{t}</b><span>{v[t]}</span></div></div>
        ))}
      </div>
      <div className="gp-ratios">
        Contraste de on-gold sobre gold {f(v['on-gold'], v.gold)} · gold-hover {f(v['on-gold'], v['gold-hover'])} · gold-press {f(v['on-gold'], v['gold-press'])}<br />
        gold (texto) sobre gold-soft {f(v.gold, v['gold-soft'])} · surface-0 {f(v.gold, v['surface-0'])} · surface-1 {f(v.gold, v['surface-1'])}
      </div>
      <div className="gp-states">
        {GOLD_ESTADOS.map(([nome, cls]) => (
          <div className="gp-state" key={nome}>
            <span className="t-cap">{nome}</span>
            <div className="row" style={{ gap: 10 }}>
              {['btn-sm', '', 'btn-lg'].map((tam) => (
                <button key={tam} className={['btn btn-gold', tam, cls].filter(Boolean).join(' ')} disabled={cls === 'is-disabled'}>Resgatar</button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="gp-card">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <b style={{ fontFamily: 'var(--font-display)', fontSize: 18 }}>Recompensa diária</b>
          <span className="badge badge-gold nodot"><Icon name="star" style={{ fontSize: 12 }} />+320 fichas</span>
        </div>
        <span className="t-small" style={{ color: 'var(--ink-muted)' }}>Colete hoje e mantenha a sequência de 4 dias.</span>
        <div className="row"><button className="btn btn-gold"><Icon name="coin" />Resgatar</button><button className="btn sec" style={{ background: 'transparent', color: 'var(--ink-muted)' }}>Depois</button></div>
      </div>
    </div>
  );
}

export function Gold() {
  return (
    <>
      <p className="t-small" style={{ marginBottom: 14, maxWidth: 720 }}>
        Fundo <code>gold</code>, texto <code>on-gold</code>, hover <code>gold-hover</code>, pressed <code>gold-press</code>. Desabilitado usa <code>surface-2</code> e <code>ink-muted</code>; foco é um anel sólido de 3px em <code>focus</code> com 2px de afastamento. Quando for a ação principal da tela, ocupa o lugar do azul: uma única ação primary por tela.
      </p>
      <div className="grid g2">
        <GoldPainel theme="dark" cap="Tema escuro" />
        <GoldPainel theme="light" cap="Tema claro" />
      </div>
      <div className="grid g2" style={{ marginTop: 16 }}>
        <div className="alert a-info"><Icon name="info" /><div><b>Regras de uso</b><code>gold</code> como cor de texto só sobre <code>surface-0</code> e <code>surface-1</code>. Texto sobre preenchimento amarelo usa sempre <code>on-gold</code>. A cor não comunica sozinha: todo elemento amarelo traz ícone, palavra ou número.</div></div>
        <div className="demo" style={{ padding: 16 }}>
          <div className="t-cap" style={{ marginBottom: 8 }}>Android · nomes dos tokens</div>
          <pre style={PRE}>{`<!-- values/colors.xml (claro) e values-night/colors.xml (escuro) -->
<color name="gold">
<color name="on_gold">
<color name="gold_soft">
<color name="gold_hover">
<color name="gold_press">
// Compose: MartinsColors.Gold.hover / .press
// pressed = troca para gold_press, sem ripple`}</pre>
        </div>
      </div>
    </>
  );
}

/* ---------- Site e redes sociais ---------- */

export function Social() {
  return (
    <div className="soc">
      <div className="post">
        <span className="badge b-accent nodot" style={{ alignSelf: 'flex-start' }}>Casa</span>
        <div><div className="t-h1" style={{ lineHeight: 1.05 }}>Sua despensa<br />sempre<br />em dia.</div></div>
        <span style={{ fontWeight: 600, fontSize: 14 }}>martins.com.br</span>
      </div>
      <div className="grid" style={{ gap: 16, alignContent: 'start' }}>
        <div className="banner"><div>
          <span className="badge b-yellow nodot" style={{ marginBottom: 6 }}>Novidade</span>
          <div className="t-h2" style={{ margin: '4px 0 12px' }}>Avisos de validade da despensa</div>
          <button className="btn btn-accent">Saiba mais</button>
        </div></div>
        <div className="card row" style={{ gap: 16 }}>
          <div className="avatar" style={{ width: 64, height: 64, fontSize: 22, background: 'var(--blue-700)', color: '#fff', border: '4px solid var(--orange-500)' }}>M</div>
          <div><b className="t-h3">@martins</b><div className="t-small">Perfil · avatar com aro laranja</div></div>
          <button className="btn btn-primary btn-sm" style={{ marginLeft: 'auto' }}>Seguir</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Telas: web, Windows e mobile ---------- */

function Phones({ cls, telas }: { cls: string; telas: string[] }) {
  return <>{telas.map((t, i) => <div key={i} style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: window.PH.phone(cls, t) }} />)}</>;
}

const PRODUTOS = [
  ['Leite integral', 'João Martins', 'b-success', 'Em estoque'],
  ['Café torrado', 'Ana Lima', 'b-yellow', 'Acabando'],
  ['Arroz 5 kg', 'Rafael Souza', 'b-danger', 'Em falta'],
  ['Banana prata', 'Marina Reis', 'b-info', 'Na lista'],
];

export function Telas() {
  const PH = window.PH;
  return (
    <>
      <Sub>Web — site institucional</Sub>
      <div className="browser">
        <div className="bar"><i /><i /><i /><div className="url"><Icon name="lock" style={{ fontSize: 13 }} />martins.com.br</div></div>
        <div className="site-h">
          <div className="brand"><img src={logo} width={34} height={34} alt="" /><span className="name" style={{ fontSize: 22 }}>Martins</span></div>
          <nav><b>Início</b><span>Soluções</span><span>Planos</span><span>Clientes</span><span>Contato</span></nav>
          <span style={{ flex: 1 }} /><button className="btn btn-ghost btn-sm">Entrar</button><button className="btn btn-accent btn-sm">Teste grátis</button>
        </div>
        <div className="site-hero">
          <div>
            <span className="badge b-yellow nodot" style={{ marginBottom: 14 }}>Novidade · Avisos de validade</span>
            <div className="t-display" style={{ fontSize: 44 }}>Compras da casa<br />simples e rápidas.</div>
            <p className="t-body" style={{ color: 'var(--text-2)', margin: '14px 0 24px', maxWidth: 440 }}>Acompanhe despensa, listas e gastos em um só lugar, com avisos antes de faltar alguma coisa.</p>
            <div className="row"><button className="btn btn-accent btn-lg">Começar agora</button><button className="btn btn-outline btn-lg"><Icon name="play" />Ver demonstração</button></div>
          </div>
          <div className="site-art"><i className="c1" /><i className="c2" /><i className="c3" />
            <div className="card"><div className="card-hd"><b>Compras no orçamento</b><span className="badge b-success">Este mês</span></div><div className="stat"><span className="val">97%</span><div className="progress ok" style={{ '--w': '97%' } as CSSProperties}><i /></div></div></div>
            <div className="card card2"><div className="row" style={{ gap: 10 }}><div className="ico ico-yellow" style={{ width: 36, height: 36, borderRadius: 12, display: 'grid', placeContent: 'center' }}><Icon name="star" /></div><div><b>4,8</b><div className="t-small" style={{ fontSize: 12 }}>Avaliação</div></div></div></div>
          </div>
        </div>
        <div className="site-feat">
          <div className="card soft"><div className="stat"><div className="ico ico-blue"><Icon name="pin" /></div><b className="t-h3">Lojas por perto</b><span className="t-small">Mercados e feiras perto de você.</span></div></div>
          <div className="card soft"><div className="stat"><div className="ico ico-yellow"><Icon name="clock" /></div><b className="t-h3">Validade</b><span className="t-small">Avisos antes de o produto vencer.</span></div></div>
          <div className="card soft"><div className="stat"><div className="ico ico-acc"><Icon name="chart" /></div><b className="t-h3">Relatórios</b><span className="t-small">Gastos por categoria e por mês.</span></div></div>
        </div>
      </div>

      <Sub>Windows — aplicativo desktop</Sub>
      <div className="win">
        <div className="tb">
          <img src={logo} width={18} height={18} alt="" /><span>Martins — Casa em dia</span><span className="sp" />
          <div className="ctl">
            <span><svg viewBox="0 0 14 14"><path d="M2 7h10" /></svg></span>
            <span><svg viewBox="0 0 14 14"><rect x="2.5" y="2.5" width="9" height="9" rx="1" /></svg></span>
            <span><svg viewBox="0 0 14 14"><path d="M2 2l10 10M12 2L2 12" /></svg></span>
          </div>
        </div>
        <div className="win-body">
          <div className="win-nav">
            <a className="on"><Icon name="home" />Início</a><a><Icon name="bag" />Despensa</a><a><Icon name="user" />Família</a><a><Icon name="cart" />Listas</a><a><Icon name="clock" />Validade</a><a><Icon name="chart" />Relatórios</a>
            <span style={{ flex: 1 }} /><a><Icon name="sliders" />Configurações</a>
          </div>
          <div className="win-main">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <div><b className="t-h2">Despensa</b><div className="t-small">128 itens</div></div>
              <div className="input-wrap" style={{ width: 260 }}><Icon name="search" /><input className="input" placeholder="Pesquisar" style={{ height: 38 }} /></div>
            </div>
            <div className="cmd">
              <button className="btn btn-primary btn-sm"><Icon name="plus" />Novo</button><button className="btn btn-secondary btn-sm">Editar</button><button className="btn btn-outline btn-sm">Exportar</button>
              <span style={{ flex: 1 }} /><div className="segmented"><button className="on">Todos</button><button>Na lista</button><button>Acabando</button></div>
            </div>
            <div className="win-split">
              <div className="table-wrap" style={{ boxShadow: 'none', borderColor: 'var(--blue-200)' }}>
                <table className="tbl"><thead><tr><th>Produto</th><th>Quem compra</th><th>Status</th></tr></thead>
                  <tbody>{PRODUTOS.map(([p, q, cls, st]) => <tr key={p}><td><b>{p}</b></td><td>{q}</td><td><span className={`badge ${cls}`}>{st}</span></td></tr>)}</tbody>
                </table>
              </div>
              <div className="card" style={{ boxShadow: 'none', border: '2px solid var(--blue-200)' }}>
                <div className="card-hd"><b className="t-h3">Leite integral</b><span className="badge b-success">Em estoque</span></div>
                <div className="t-small" style={{ marginBottom: 10 }}>Laticínios · 1 L</div>
                <div className="t-small" style={{ marginBottom: 4 }}>Estoque: 62%</div>
                <div className="progress acc" style={{ '--w': '62%', marginBottom: 14 } as CSSProperties}><i /></div>
                <div className="alert a-warning" style={{ padding: '8px 10px', fontSize: 12, marginBottom: 14 }}><Icon name="alert" /><div>Vence em 5 dias</div></div>
                <button className="btn btn-accent btn-block btn-sm">Abrir detalhes</button>
              </div>
            </div>
          </div>
        </div>
        <div className="sbar">
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success-500)', display: 'block' }} />Sincronizado</span>
          <span>128 itens</span><span style={{ flex: 1 }} /><span>v2.0.0</span>
        </div>
      </div>

      <Sub>Mobile — aplicativo e jogo</Sub>
      <div className="phones-row"><Phones cls="sh" telas={[PH.app[0], PH.app[1], PH.game[1]]} /></div>
      <div className="row" style={{ marginTop: 16 }}>
        <a className="btn btn-accent" href="#/mobile">Ver todas as telas mobile, com e sem sombra <Icon name="arrow" /></a>
      </div>
    </>
  );
}

/* ---------- Telas mobile (mobile.html) ---------- */

function Palco({ titulo, lead, telas, game }: { titulo: string; lead: string; telas: string[]; game?: boolean }) {
  return (
    <>
      <h3 className="t-h2" style={{ marginTop: 32 }}>{titulo}</h3>
      <p className="lead" style={{ color: 'var(--text-2)' }}>{lead}</p>
      <div className="m-rowlbl"><span className="badge b-info">Com sombra</span></div>
      <div className="m-stage sh"><div className={game ? 'm-phones game' : 'm-phones'}><Phones cls="sh" telas={telas} /></div></div>
      <div className="m-rowlbl"><span className="badge b-neutral">Sem sombra</span></div>
      <div className="m-stage fl"><div className={game ? 'm-phones game' : 'm-phones'}><Phones cls="fl" telas={telas} /></div></div>
    </>
  );
}

export function Mobile() {
  const PH = window.PH;
  return (
    <>
      <Palco titulo="Aplicativo — Compras da casa" lead="Tela inicial, despensa e acompanhamento do pedido." telas={PH.app} />
      <Palco
        titulo="Jogo — Cart Rush"
        lead="Menu principal, partida em andamento e tela de resultado. Botões do jogo usam a borda inferior de 5px (Flat 2.0); na versão sem sombra ela é removida."
        telas={PH.game}
        game
      />
    </>
  );
}

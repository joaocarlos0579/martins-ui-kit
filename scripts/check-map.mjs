// Confere se 100% dos componentes React estão mapeados no UI kit (src/components.map.ts).
// Falha (código 1) se:
//  1. um componente exportado por src/index.ts não está no mapa, ou o mapa cita um que não existe;
//  2. uma classe do mapa não existe no CSS do kit;
//  3. o componente aplica uma classe que não está no mapa;
//  4. o componente tem estilo fixo: `style` com propriedade que não é variável CSS (`--x`), ou cor no código;
//  5. o CSS dos componentes tem cor fixa em vez de token;
//  6. o componente não aparece no demo, ou a seção indicada não existe;
//  7. um token de cor usado pelos componentes não é redefinido pelo tema Teal.
// Com --doc, também escreve docs/mapa-de-componentes.md.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const read = (p) => readFileSync(join(root, p), 'utf8');
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const errors = [];
const fail = (grupo, msg) => errors.push(`[${grupo}] ${msg}`);

// ---------- carrega o mapa (TypeScript → JS em memória) ----------
const mapTs = read('src/components.map.ts');
const js = ts.transpileModule(mapTs, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
const { COMPONENT_MAP: MAP } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);

const classesOf = (e) => [
  e.root, ...(e.parts ?? []), ...(e.states ?? []),
  ...Object.values(e.variants ?? {}).flatMap((v) => Object.values(v)),
].filter(Boolean);

// ---------- CSS do kit ----------
const KIT_CSS = ['src/styles/kit.css', 'src/styles/type.css', 'src/react.css', 'src/datagrid.css', 'src/extras.css'];
const COMPONENT_CSS = ['src/react.css', 'src/datagrid.css', 'src/extras.css'];
const stripCss = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
const selectorsOf = (css) => [...stripCss(css).replace(/url\([^)]*\)/g, '').matchAll(/([^{}]+)\{/g)].map((m) => m[1]);
const classesIn = (css) => new Set(selectorsOf(css).flatMap((sel) => [...sel.matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map((m) => m[1])));
const cssClasses = new Set(KIT_CSS.flatMap((f) => [...classesIn(read(f))]));
const typeUtilities = classesIn(read('src/styles/type.css'));

// ---------- 1. exportações x mapa ----------
const index = read('src/index.ts');
const exported = new Map();
for (const m of index.matchAll(/export \{([^}]*)\} from '\.\/components\/([^']+)'/g)) {
  for (const n of m[1].split(',').map((s) => s.trim()).filter((s) => /^[A-Z][a-z]/.test(s))) exported.set(n, `${m[2]}.tsx`);
}
for (const [n, file] of exported) {
  if (!MAP[n]) fail('mapa', `${n} é exportado por src/index.ts e não está em src/components.map.ts`);
  else if (MAP[n].file !== file) fail('mapa', `${n}: o mapa diz ${MAP[n].file}, mas o componente está em ${file}`);
}
for (const n of Object.keys(MAP)) if (!exported.has(n)) fail('mapa', `${n} está no mapa e não é exportado por src/index.ts`);
if (!/export \{ COMPONENT_MAP \}/.test(index)) fail('mapa', 'src/index.ts não exporta COMPONENT_MAP');

// ---------- 2. classes do mapa existem no CSS ----------
for (const [n, e] of Object.entries(MAP)) {
  for (const c of classesOf(e)) if (!cssClasses.has(c)) fail('css', `${n}: a classe .${c} não existe no CSS do kit`);
  for (const f of e.css) if (!walk(src).some((p) => relative(src, p).replace(/\\/g, '/') === f)) fail('css', `${n}: arquivo CSS ${f} não existe`);
}

// ---------- 3 e 4. o que os componentes aplicam ----------
const mapped = new Set(Object.values(MAP).flatMap(classesOf));
// Tira de uma expressão o que não é nome de classe: o miolo de ${...} e as strings comparadas (tone === 'accent').
function cleanExpr(s) {
  let out = s.replace(/\$\{[^{}]*(\{[^{}]*\}[^{}]*)*\}/g, '${}');
  out = out.replace(/(===|!==|==|!=)\s*'[^']*'/g, '$1 _').replace(/'[^']*'\s*(===|!==|==|!=)/g, '_ $1');
  return out.replace(/'[^']*'\s+in\s/g, '_ in ');
}
const HEX_OK = { 'Inputs.tsx': ['#2478B5'] }; // valor inicial do ColorInput (dado, não estilo)
for (const abs of walk(join(src, 'components')).filter((p) => p.endsWith('.tsx'))) {
  const file = relative(join(src, 'components'), abs).replace(/\\/g, '/');
  const code = readFileSync(abs, 'utf8');
  // classes literais em className="..." e em strings dentro de className={...}
  const used = new Set();
  const templates = new Set();
  for (const m of code.matchAll(/className="([^"]*)"/g)) m[1].split(/\s+/).forEach((c) => c && used.add(c));
  for (const m of code.matchAll(/className=\{/g)) {
    let depth = 1; let i = m.index + m[0].length; const start = i;
    while (depth && i < code.length) { if (code[i] === '{') depth++; else if (code[i] === '}') depth--; i++; }
    const expr = cleanExpr(code.slice(start, i - 1));
    for (const q of expr.matchAll(/'([^']*)'/g)) q[1].split(/\s+/).forEach((c) => c && /^[a-z][\w-]*$/.test(c) && used.add(c));
    for (const q of expr.matchAll(/`([^`]*)`/g)) {
      q[1].split(/\s+/).forEach((c) => { if (!c) return; if (c.includes('${')) templates.add(c.split('${')[0]); else used.add(c); });
    }
  }
  // cx('...') fora de className (ex.: const tdClass = ...)
  for (const m of code.matchAll(/cx\(([^)]*)\)/g)) {
    m[1] = cleanExpr(m[1]);
    for (const q of m[1].matchAll(/'([^']*)'/g)) q[1].split(/\s+/).forEach((c) => c && /^[a-z][\w-]*$/.test(c) && used.add(c));
    for (const q of m[1].matchAll(/`([^`$]*)\$\{/g)) if (q[1]) templates.add(q[1].split(/\s+/).pop());
  }
  for (const c of used) {
    if (!mapped.has(c) && !typeUtilities.has(c)) fail('classe', `${file}: aplica .${c}, que não está no mapa`);
  }
  for (const t of templates) {
    if (t && ![...mapped].some((c) => c.startsWith(t))) fail('classe', `${file}: classe gerada "${t}…" sem variação no mapa`);
  }
  // style só com variáveis CSS: chave de objeto literal dentro de style={...} tem de começar com --
  for (const m of code.matchAll(/style=\{/g)) {
    let depth = 1; let i = m.index + m[0].length; const start = i;
    while (depth && i < code.length) { if (code[i] === '{') depth++; else if (code[i] === '}') depth--; i++; }
    const expr = code.slice(start, i - 1);
    for (const k of expr.matchAll(/[{,]\s*([a-zA-Z_]\w*)\s*:/g)) {
      const line = code.slice(0, m.index).split('\n').length;
      fail('estilo', `${file}:${line}: style define "${k[1]}"; use uma classe do kit ou uma variável CSS (--x)`);
    }
  }
  for (const m of code.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\(/g)) {
    if ((HEX_OK[file] ?? []).includes(m[0])) continue;
    const line = code.slice(0, m.index).split('\n').length;
    fail('estilo', `${file}:${line}: cor fixa ${m[0]} no componente; use um token do kit`);
  }
}

// ---------- 5. CSS dos componentes sem cor fixa ----------
for (const f of COMPONENT_CSS) {
  const css = stripCss(read(f));
  for (const m of css.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g)) {
    const line = css.slice(0, m.index).split('\n').length;
    fail('token', `${f}:${line}: cor fixa ${m[0]}; use um token de src/styles/kit.css`);
  }
}

// ---------- 6. demo ----------
const demoFiles = walk(join(root, 'demo')).filter((p) => /\.tsx$/.test(p)).map((p) => readFileSync(p, 'utf8')).join('\n');
const sectionIds = new Set([...read('demo/sections.tsx').matchAll(/\{\s*id: '([\w-]+)', title:/g)].map((m) => m[1]));
sectionIds.add('grade');
const shown = new Set(Object.keys(MAP).filter((n) => new RegExp(`<${n}[\\s>/]`).test(demoFiles)));
let grew = true;
while (grew) { // conta como demonstrado o que um componente demonstrado usa por dentro
  grew = false;
  for (const n of [...shown]) for (const u of MAP[n].uses ?? []) if (!shown.has(u)) { shown.add(u); grew = true; }
}
for (const [n, e] of Object.entries(MAP)) {
  if (!shown.has(n)) fail('demo', `${n} não aparece no demo`);
  if (!sectionIds.has(e.demo)) fail('demo', `${n}: a seção #/${e.demo} não existe em demo/sections.tsx`);
}

// ---------- 7. tema Teal cobre os tokens de cor ----------
const kit = stripCss(read('src/styles/kit.css'));
const rootBlock = kit.match(/:root\{([\s\S]*?)\}/)[1];
const colorTokens = [...rootBlock.matchAll(/(--[\w-]+):([^;]+);/g)]
  .filter(([, , v]) => /#|rgba?\(|var\(--(blue|orange|yellow|white)/.test(v))
  .map(([, k]) => k);
const usedByComponents = new Set(COMPONENT_CSS.flatMap((f) => [...read(f).matchAll(/var\((--[\w-]+)/g)].map((m) => m[1])));
const teal = stripCss(read('src/themes/teal/teal.css'));
const tealDefined = new Set([...teal.matchAll(/html\.tk\{([\s\S]*?)\}/g)].flatMap((b) => [...b[1].matchAll(/(--[\w-]+):/g)].map((m) => m[1])));
for (const t of colorTokens) {
  if (usedByComponents.has(t) && !tealDefined.has(t) && t !== '--white') {
    fail('teal', `o token ${t} é usado pelos componentes e o tema Teal não o redefine (html.tk{...})`);
  }
}

// ---------- resultado ----------
const total = Object.keys(MAP).length;
if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} problema(s). ${total} componentes no mapa.`);
  process.exitCode = 1;
} else {
  console.log(`Mapa OK: ${total} de ${exported.size} componentes mapeados (100%), classes no CSS do kit, sem estilo fixo, todos no demo e no tema Teal.`);
}

// ---------- documento ----------
if (process.argv.includes('--doc')) {
  const allCss = Object.fromEntries(KIT_CSS.concat('src/themes/teal/teal.css').map((f) => [f, stripCss(read(f))]));
  const tokensOf = (e) => {
    const cls = classesOf(e);
    const out = new Set();
    for (const f of e.css) {
      const css = allCss[`src/${f}`] ?? '';
      for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        if (!cls.some((c) => new RegExp(`\\.${c.replace(/[-]/g, '\\-')}(?![\\w-])`).test(m[1]))) continue;
        for (const v of m[2].matchAll(/var\((--[\w-]+)/g)) if (!(e.vars ?? {})[v[1]]) out.add(v[1]);
      }
    }
    return [...out].sort();
  };
  const groups = {};
  for (const [n, e] of Object.entries(MAP)) (groups[e.group] ??= []).push([n, e]);
  const code = (a) => a.map((x) => `\`${x}\``).join(' ');
  let md = '# Mapa de componentes\n\n';
  md += 'Gerado por `npm run map:doc` a partir de `src/components.map.ts`. Não edite à mão.\n\n';
  md += 'Para customizar um componente, sobrescreva as classes abaixo (ou os tokens que elas usam) num CSS carregado depois de `styles.css`,\n';
  md += 'como faz o tema Teal (`src/themes/teal/teal.css`, ligado por `<html class="tk">`). Os componentes não têm estilo fixo no código:\n';
  md += 'o `style` só leva as variáveis de dado listadas em cada um.\n\n';
  md += `${total} componentes.\n`;
  for (const [g, items] of Object.entries(groups)) {
    md += `\n## ${g}\n`;
    for (const [n, e] of items) {
      md += `\n### ${n}\n\n`;
      md += `- Arquivo: \`src/components/${e.file}\` · CSS: ${code(e.css.map((f) => `src/${f}`))} · Demo: \`#/${e.demo}\`\n`;
      md += `- Raiz: \`.${e.root}\``;
      if (e.parts?.length) md += ` · Partes: ${code(e.parts.map((c) => `.${c}`))}`;
      md += '\n';
      for (const [p, vals] of Object.entries(e.variants ?? {})) {
        md += `- Variação \`${p}\`: ${Object.entries(vals).map(([v, c]) => `${v} → ${c ? `\`.${c}\`` : '(padrão)'}`).join(', ')}\n`;
      }
      if (e.states?.length) md += `- Estados: ${code(e.states.map((c) => `.${c}`))}\n`;
      for (const [v, d] of Object.entries(e.vars ?? {})) md += `- Variável \`${v}\`: ${d}\n`;
      const tk = tokensOf(e);
      const kitTk = tk.filter((t) => !t.startsWith('--tk-'));
      const tealTk = tk.filter((t) => t.startsWith('--tk-'));
      if (kitTk.length) md += `- Tokens do kit: ${code(kitTk)}\n`;
      if (tealTk.length) md += `- Tokens do tema Teal: ${code(tealTk)}\n`;
      if (e.uses?.length) md += `- Usa: ${e.uses.join(', ')}\n`;
    }
  }
  mkdirSync(join(root, 'docs'), { recursive: true });
  writeFileSync(join(root, 'docs/mapa-de-componentes.md'), md);
  console.log('docs/mapa-de-componentes.md gerado.');
}

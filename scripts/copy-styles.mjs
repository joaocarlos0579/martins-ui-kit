// Junta o CSS do kit (src/styles/kit.css + type.css) com o CSS dos componentes em dist/styles.css e copia as fontes.
import { cpSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, '../src');
const dist = resolve(here, '../dist');
mkdirSync(dist, { recursive: true });
cpSync(resolve(src, 'styles/fonts'), resolve(dist, 'fonts'), { recursive: true });
const css = [
  readFileSync(resolve(src, 'styles/kit.css'), 'utf8'),
  readFileSync(resolve(src, 'styles/type.css'), 'utf8'),
  readFileSync(resolve(src, 'react.css'), 'utf8'),
  readFileSync(resolve(src, 'datagrid.css'), 'utf8'),
  readFileSync(resolve(src, 'extras.css'), 'utf8'),
].join('\n');
writeFileSync(resolve(dist, 'styles.css'), css);
// Tema Escuro: carregar depois de styles.css, com <html class="dark">.
cpSync(resolve(src, 'themes/escuro'), resolve(dist, 'themes/escuro'), { recursive: true });
console.log('dist/styles.css, dist/fonts/ e dist/themes/escuro/ gerados.');

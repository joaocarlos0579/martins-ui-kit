// Copia o CSS canônico do kit (kit.css + type.css + fontes) para dist/, junto com o CSS próprio do port React.
import { cpSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const kit = resolve(here, '../..');
const dist = resolve(here, '../dist');
mkdirSync(dist, { recursive: true });
cpSync(resolve(kit, 'fonts'), resolve(dist, 'fonts'), {
  recursive: true,
  filter: (p) => !p.includes('android'),
});
const css = [
  readFileSync(resolve(kit, 'kit.css'), 'utf8'),
  readFileSync(resolve(kit, 'type.css'), 'utf8'),
  readFileSync(resolve(here, '../src/react.css'), 'utf8'),
  readFileSync(resolve(here, '../src/datagrid.css'), 'utf8'),
].join('\n');
writeFileSync(resolve(dist, 'styles.css'), css);
// Tema Teal: carregar depois de styles.css, com <html class="tk">.
cpSync(resolve(here, '../src/themes/teal'), resolve(dist, 'themes/teal'), { recursive: true });
console.log('dist/styles.css, dist/fonts/ e dist/themes/teal/ gerados.');

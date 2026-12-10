# Arte de Programar UI Kit — Flat 2.0 (React)

Componentes do Arte de Programar UI Kit em React + TypeScript (pacote `@martins/ui-kit-react`). O visual vem das classes
canônicas de `src/styles/kit.css` e `src/styles/type.css`. O projeto roda só em React: não há mais páginas HTML estáticas.

## Rodar os exemplos

    npm install
    npm run dev          # http://localhost:5174/#/inicio

Mesmas rotas do kit: `#/inicio`, `#/cores`, `#/tipografia`, `#/forma`, `#/sombras`, `#/botoes`, `#/gold`, `#/formularios`, `#/alertas`, `#/cards`, `#/navegacao`,
`#/tabela`, `#/modal`, `#/dashboard`, `#/social`, `#/telas`, `#/mobile` e `#/grade` (grade de dados), mais `#/layout` e `#/app-shell`
(estrutura de tela). Cada exemplo tem o botão **Ver código**.

`npm run build:demo` gera a demo em `demo-dist/`, pronta para qualquer servidor de arquivos estáticos (IIS, nginx, Apache); os caminhos são relativos.
Se o servidor não conhecer a extensão `.woff2`, associe-a ao tipo `font/woff2`.

## Usar em uma aplicação

    npm run build        # gera dist/ (JS, tipos, styles.css e fontes)

```tsx
import '@martins/ui-kit-react/styles.css';
import { Button, Card, Stat, ToastProvider, useToast } from '@martins/ui-kit-react';
```

`useToast` e `useConfirm` precisam dos providers na raiz:

```tsx
<ToastProvider>
  <ConfirmProvider>
    <App />
  </ConfirmProvider>
</ToastProvider>

const confirm = useConfirm();
if (await confirm({ title: 'Excluir o pedido?', tone: 'danger', confirmLabel: 'Excluir' })) excluir();
```

## Testes

    npm test             # Vitest + Testing Library (jsdom), uma vez
    npm run test:watch   # observando

Os testes ficam em `tests/`: funções auxiliares (paginação, datas, CSV) e o comportamento dos componentes
(teclado, foco, Esc, providers, gaveta do `AppShell` no celular).

## Componentes

| Grupo | Componentes |
| --- | --- |
| Base | `Icon`, `Button` |
| Layout | `Stack` (pilha em coluna ou linha), `Grid` (colunas fixas ou automáticas), `Container` (largura máxima), `AppShell` (menu lateral, cabeçalho e conteúdo; gaveta no celular), `SideNav` |
| Formulários | `Input`, `Select`, `Textarea`, `Checkbox`, `Radio`, `RadioGroup`, `Switch`, `Segmented`, `Slider` |
| Campos especiais | `DateTimeInput` (data, hora, data e hora, competência, período), `Calendar`, `MoneyInput` + `RateDialog` (moeda e cotação), `NumberInput` (número com setas) |
| Feedback | `Alert`, `Toast`, `ToastProvider` + `useToast`, `Badge`, `Chip`, `Progress` |
| Cards | `Card`, `Stat`, `Avatar`, `AvatarGroup`, `Bars` |
| Navegação | `Tabs`, `Breadcrumbs`, `Pagination` |
| Dados | `DataGrid` (grade completa), `Table` (tabela simples, só leitura) |
| Sobreposição | `Modal`, `ConfirmProvider` + `useConfirm` (confirmação por código), `Tooltip`, `Drawer` (esquerda, direita, baixo), `Dropdown` (botão com menu), `Popover`, `Menu`, `SidePanel` |
| Campos nativos | `PasswordInput` (mostrar/ocultar e força), `SearchInput`, `ColorInput`, `FileUpload` (arrastar e soltar), `Fieldset`; e-mail, telefone e site pelo `type` do `Input`; `Select multiple` |
| Seleção | `Combobox` (autocompletar, uma ou várias escolhas, criar item), `TagInput` (etiquetas), `Rating` (estrelas) |
| Estrutura | `Accordion`, `Divider`, `Kbd`, `List` + `ListItem`, `EmptyState`, `Stepper` (etapas), `Timeline`, `Tree` (árvore) |
| Carregamento | `Spinner`, `Skeleton`, `Meter` (medidor com faixas de cor) |

Seções do kit que são referência visual e não viram componente (cores, tipografia, raio e espaçamento,
sombras, botão gold, site e redes sociais, telas web/Windows/mobile) ficam em `demo/referencia.tsx` (as telas mobile usam `demo/mobile/kit.js`, `phones.js` e `phone.css`).

## Mapa de componentes e customização

Os 66 componentes estão mapeados em `src/components.map.ts` (exportado como `COMPONENT_MAP`). Para cada um, o mapa traz:
- a classe raiz e as partes;
- as variações (prop → valor → classe), os estados e as variáveis CSS de dado;
- os componentes que ele usa e a seção do demo.

A versão legível, com os tokens que cada componente usa, fica em `docs/mapa-de-componentes.md`, gerado por `npm run map:doc`.

Regras que o kit segue:

- **Sem estilo fixo no componente.** A aparência vem só de classes e tokens de `kit.css`. O `style` leva apenas dados em variáveis CSS
  (ex.: `--avatar-size`, `--depth`, `--pct`), e o CSS decide como usá-los.
- **Cores por papel.** O CSS dos componentes não tem cor fixa. Superfícies, texto sobre fundo forte, fundo de sobreposição e demais papéis
  usam tokens (`--paper`, `--on-strong`, `--overlay`, `--text-3`...).
- **Variação sempre com classe.** Toda variação tem classe, inclusive a padrão (ex.: `.mk-sz-md`, `.dg--md`), para um tema mudar só aquela.
  Quando o kit não estiliza a variação à parte, a classe fica declarada como gancho vazio no CSS.

Para customizar, carregue um CSS depois de `styles.css` que sobrescreva os tokens (todos os componentes acompanham) ou as classes do mapa.
O tema Teal é o exemplo: liga a paleta do kit aos tokens dele e afina componente por componente.

`npm run check:map` falha se:
- algum componente exportado ficar fora do mapa;
- uma classe do mapa não existir no CSS, ou o componente aplicar classe fora do mapa;
- houver estilo ou cor fixa no componente ou no CSS dos componentes;
- algum componente faltar no demo;
- algum token de cor usado pelos componentes não tiver valor no tema Teal.

## Grade de dados (`DataGrid`)

Para listas de cadastro e consulta. Recebe todas as linhas (`rows`) e faz no navegador:

- busca na barra, em todas as colunas ou em uma só; filtros por coluna (lista de valores, número com operador, data) com chips removíveis e "Limpar filtros";
- ordenação pelo cabeçalho (crescente, decrescente, sem ordem; vazios sempre no fim);
- agrupamento em vários níveis, arrastando o cabeçalho para a barra ou pelo painel de colunas, com contagem e soma por grupo;
- painel de colunas (exibir, ocultar, reordenar, agrupar), guardado no navegador com `storageKey`;
- seleção com "selecionar todos", barra de ações em massa e Esc para limpar;
- situação Ativo/Inativo com confirmação ao inativar (linha ou em massa);
- ações por linha: 2 botões e o resto no menu "Mais ações"; ação bloqueada mostra o motivo;
- linha de totais, cor por situação com legenda, listras, 3 densidades, cabeçalho fixo (`maxHeight`);
- paginação com itens por página; detalhe em painel lateral ao clicar na linha;
- estados carregando, vazio, sem resultado e erro (com "Tentar novamente");
- cards no lugar da tabela em telas de até 768px;
- edição de célula: coluna com `editable` (pode depender da linha), `validate` e editor de texto, número (pt-BR), data (com hora, se o valor tiver) ou lista (`options`). Clique, Enter ou F2 abre; Enter grava, Esc cancela, Tab e Shift+Tab gravam e vão para a próxima célula editável; clique fora cancela. A gravação fica em `onCellEdit`, que pode ser assíncrona e devolver uma mensagem para recusar o valor (o campo continua aberto, com o texto digitado).

- campos sempre visíveis: coluna com `inline` mostra o campo (texto, número, data ou lista) em todas as linhas. As mudanças ficam pendentes, marcadas na célula, e a barra "N alterações não salvas" grava tudo junto em `onBatchSave` (pode recusar com uma mensagem; Cancelar volta os valores);
- `actionsColumn="start"` põe as ações junto das colunas de comando; `activeToggle.header` troca o título da coluna; `footer` na coluna escreve um texto na linha de totais (ex.: "30 produtos").

Ainda não tem: vistas salvas com nome, linha mestre-detalhe, navegação por setas entre células e edição nos cards do celular (no celular, o toque abre o detalhe).

## Data e hora, calendário, moeda e número

- **`DateTimeInput`** (`type`: `date`, `time`, `datetime`, `month`, `period`): máscara de digitação, sempre editável; o calendário abre pelo ícone (ou Alt+seta para baixo). H preenche hoje / agora. Com o campo completo, digitar ou apagar sobrescreve só o dígito sob o cursor. Valida data real (mês, ano bissexto), `min` / `max` (ISO, `dd/mm/aaaa` ou `hoje`) e `maxRange` do período, com a mensagem a partir do primeiro blur. Opcionais: `seconds`, `ampm` (A e P trocam), `clearable`, `context="cadastro"` (nasce no agora) ou `"filtro"` (nasce hoje, hora de `defaultTime`), `size`. O valor é canônico: `aaaa-mm-dd`, `HH:MM[:SS]`, `aaaa-mm-ddTHH:MM[:SS]`, `aaaa-mm` ou `aaaa-mm-dd/aaaa-mm-dd`.
- **`Calendar`**: o painel que o campo abre, também usável sozinho. Modos `date`, `month`, `range` (dois meses lado a lado, seleção em dois cliques), `time` e `datetime`; semana começando na segunda; título que alterna dias → meses → anos; atalhos (Hoje, Ontem, Há uma semana... ou Esta semana, Mês passado, Este trimestre...) que respeitam os limites; seletores de hora com segundos e AM/PM; Cancelar e Aplicar. No celular vira folha inferior.
- **`MoneyInput`**: valor digitado como em caixa registradora (1234 → 12,34). Sem catálogo, mostra R$ fixo. Com `currencies` (ex.: `CURRENCIES`), ganha o seletor de moeda com busca (nome, código ou símbolo), o botão de cotação e, abaixo do campo, quanto o valor dá na moeda padrão. A cotação é informada no `RateDialog` (cotação decimal livre até 10 casas, data e hora, conferência da conta, caixa "Guardar para todos os campos"); a guardada vale para os campos do mesmo `rateGroup`. A conversão é feita em inteiros (BigInt), com 2 casas arredondando para longe do zero. `onChange(valor, detalhe)` traz moeda, cotação, data, convertido e origem (`own` ou `saved`).
- **`NumberInput`**: setas para cima e para baixo (segurar repete), `min`, `max`, `step`, `decimals` e `suffix` ("un", "kg", "%"). Teclado: setas, PageUp/PageDown (×10), Home e End.

## Tema Teal (`teal.html`)

Segundo visual para os mesmos componentes: paleta própria em verde-pinho (primária `#0F5C57`) e âmbar (secundária `#F2B84B`), neutros em tons de pedra,
Nunito e Poppins (fontes locais), bordas de 1px. Liga com `<html class="tk">` e o CSS
`src/themes/teal/teal.css` (no pacote: `@martins/ui-kit-react/themes/teal.css`, carregado depois de `styles.css`).

No demo principal, o seletor **Tema** do topo troca entre Arte de Programar e Teal em todas as seções.

`npm run dev` → http://localhost:5174/teal.html: página da grade com o painel de propriedades (Seleção, Ativo,
Ações, Edição inline, Tom por status, Listras, Totais e Densidade sm/md/lg), 30 produtos de despensa de exemplo e
"Abrir em tela cheia" (`teal.html#/tela-cheia`).

## Arquivos

- `src/` — componentes; `src/react.css` complementa o kit.css (overlay do modal, pilha de toasts, foco, layout e `AppShell`); `src/datagrid.css` é o visual da grade; `src/extras.css` é o visual dos componentes complementares (campos nativos, seleção, estrutura e carregamento).
- `src/styles/` — `kit.css` (tokens de cor, forma e sombra, e classes dos componentes), `type.css` (Space Grotesk e Manrope) e `fonts/` (woff2).
- `demo/` — página de exemplos; `demo/demo.css` é o layout da página; `demo/mobile/` traz as telas mobile e o sprite de ícones (`kit.js`).
- `image/` — logo (martim-pescador), variantes e animações SVG.
- `src/themes/teal/` — tema Teal (CSS e fontes); `demo/teal/` — página do playground no tema Teal.
- `scripts/copy-styles.mjs` — junta kit.css, type.css, react.css, datagrid.css e extras.css em `dist/styles.css` e copia as fontes.
- `src/components.map.ts` — mapa dos componentes; `scripts/check-map.mjs` confere e gera `docs/mapa-de-componentes.md`.
- `tests/` — testes (Vitest, configurados em `vitest.config.ts`).
- `CHANGELOG.md` — mudanças por versão.

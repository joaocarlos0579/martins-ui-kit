# Mudanças

## Não lançado

### Novos
- **Tema Escuro** (`src/themes/escuro/escuro.css`, no pacote `@martins/ui-kit-react/themes/escuro.css`): grafite neutro,
  ligado por `<html class="dark">`. O seletor **Tema** do demo passa a ser Arte de Programar | Escuro.

### Removidos
- **Tema Teal:** saem `src/themes/teal/` (CSS e fontes Nunito e Poppins), a página `teal.html` (`demo/teal/`) e a exportação
  `@martins/ui-kit-react/themes/teal.css`. O `check:map` passa a conferir a cobertura de tokens no tema Escuro.

## 0.2.0

### Novos
- **Layout:** `Stack`, `Grid` e `Container`, para montar telas sem CSS próprio. Aceitam `as` para trocar a tag.
- **`AppShell` e `SideNav`:** menu lateral com grupos, ícones e contadores, cabeçalho e conteúdo. Até 960px o menu
  vira gaveta (foco preso, Esc e clique fora fecham, escolher um item fecha). `useAppShell()` dá `{ mobile, closeSidebar }`.
- **`ConfirmProvider` e `useConfirm`:** `await confirm({ title, tone, confirmLabel })` resolve `true` ou `false`.
- **Testes:** Vitest + Testing Library em `tests/` (`npm test`).
- Seções do demo `#/layout` e `#/app-shell`; exemplo de `useConfirm` em `#/modal`.
- Demo com `favicon.ico` (16, 32 e 48px) de reserva para navegadores sem SVG e `apple-touch-icon.png` (180px)
  para a tela de início do iPhone e iPad, gerados a partir de `image/martim-pescador-logo.svg`.

### Mudanças
- `Popover`, `Menu` e `SidePanel` saíram de `src/components/DataGrid/` para `src/components/Popover.tsx`.
  A importação pelo pacote (`@martins/ui-kit-react`) não muda; as classes CSS (`dg-pop`, `dg-menu`, `dg-panel`) também não.

## 0.1.0

- Primeira versão: 60 componentes, grade de dados, campos de data, moeda e número, tema Teal e mapa de componentes.

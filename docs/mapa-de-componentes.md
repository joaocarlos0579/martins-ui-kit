# Mapa de componentes

Gerado por `npm run map:doc` a partir de `src/components.map.ts`. Não edite à mão.

Para customizar um componente, sobrescreva as classes abaixo (ou os tokens que elas usam) num CSS carregado depois de `styles.css`,
como faz o tema Teal (`src/themes/teal/teal.css`, ligado por `<html class="tk">`). Os componentes não têm estilo fixo no código:
o `style` só leva as variáveis de dado listadas em cada um.

66 componentes.

## Base

### Icon

- Arquivo: `src/components/Icon.tsx` · CSS: `src/styles/kit.css` · Demo: `#/inicio`
- Raiz: `.i`
- Variação `filled`: true → `.fill`
- Tokens do kit: `--text-2`

### Button

- Arquivo: `src/components/Button.tsx` · CSS: `src/styles/kit.css` `src/themes/teal/teal.css` · Demo: `#/botoes`
- Raiz: `.btn` · Partes: `.spin`
- Variação `variant`: primary → `.btn-primary`, accent → `.btn-accent`, yellow → `.btn-yellow`, gold → `.btn-gold`, secondary → `.btn-secondary`, outline → `.btn-outline`, ghost → `.btn-ghost`, danger → `.btn-danger`, success → `.btn-success`
- Variação `size`: sm → `.btn-sm`, md → (padrão), lg → `.btn-lg`
- Variação `iconOnly`: true → `.btn-icon`
- Variação `block`: true → `.btn-block`
- Tokens do kit: `--accent` `--accent-hover` `--blue-100` `--blue-200` `--blue-300` `--blue-700` `--danger-600` `--focus` `--font-display` `--gold` `--gold-hover` `--gold-press` `--ink-muted` `--on-gold` `--orange-500` `--primary` `--r-lg` `--r-md` `--r-sm` `--shb-accent` `--shb-blue` `--shb-danger` `--shb-success` `--shb-yellow` `--success-500` `--surface-2` `--text` `--yellow-500` `--yellow-600`
- Tokens do tema Teal: `--tk-bg` `--tk-border` `--tk-ease` `--tk-error-strong` `--tk-error-stronger` `--tk-error-subtle` `--tk-fg` `--tk-focus` `--tk-font-body` `--tk-on-primary` `--tk-on-secondary` `--tk-primary` `--tk-primary-strong` `--tk-r-md` `--tk-secondary` `--tk-secondary-strong`
- Usa: Icon

## Formulários

### FieldShell

- Arquivo: `src/components/Field.tsx` · CSS: `src/styles/kit.css` · Demo: `#/campos-nativos`
- Raiz: `.field` · Partes: `.hint`
- Estados: `.err` `.ok`
- Tokens do kit: `--danger-800` `--success-500` `--success-800` `--text-2`

### Input

- Arquivo: `src/components/Field.tsx` · CSS: `src/styles/kit.css` `src/themes/teal/teal.css` · Demo: `#/formularios`
- Raiz: `.input` · Partes: `.input-wrap`
- Estados: `.is-error` `.is-ok`
- Tokens do kit: `--blue-200` `--blue-300` `--blue-500` `--danger-500` `--r-md` `--success-500` `--text-2`
- Tokens do tema Teal: `--tk-bg-lowest` `--tk-border` `--tk-border-strong` `--tk-error` `--tk-error-fg` `--tk-error-subtle` `--tk-fg` `--tk-fg-highest` `--tk-primary` `--tk-r-md`
- Usa: FieldShell, Icon

### Select

- Arquivo: `src/components/Field.tsx` · CSS: `src/styles/kit.css` `src/extras.css` · Demo: `#/formularios`
- Raiz: `.select`
- Tokens do kit: `--blue-200` `--blue-300` `--blue-500` `--r-md`
- Usa: FieldShell

### Textarea

- Arquivo: `src/components/Field.tsx` · CSS: `src/styles/kit.css` · Demo: `#/formularios`
- Raiz: `.textarea`
- Tokens do kit: `--blue-200` `--blue-300` `--blue-500` `--r-md`
- Usa: FieldShell

### Checkbox

- Arquivo: `src/components/Choice.tsx` · CSS: `src/styles/kit.css` `src/themes/teal/teal.css` · Demo: `#/formularios`
- Raiz: `.check`
- Tokens do kit: `--blue-300` `--primary`
- Tokens do tema Teal: `--tk-bg-lowest` `--tk-fg-highest` `--tk-focus` `--tk-primary` `--tk-r-sm`

### Radio

- Arquivo: `src/components/Choice.tsx` · CSS: `src/styles/kit.css` · Demo: `#/campos-nativos`
- Raiz: `.radio`
- Tokens do kit: `--blue-300` `--primary`

### RadioGroup

- Arquivo: `src/components/Choice.tsx` · CSS: `src/react.css` · Demo: `#/formularios`
- Raiz: `.mk-radio-group`
- Variação `direction`: row → `.is-row`, column → `.is-column`
- Usa: Radio

### Switch

- Arquivo: `src/components/Choice.tsx` · CSS: `src/styles/kit.css` `src/react.css` `src/themes/teal/teal.css` · Demo: `#/formularios`
- Raiz: `.switch` · Partes: `.mk-switch-label`
- Tokens do kit: `--accent` `--blue-200` `--blue-300` `--r-pill` `--sh1`
- Tokens do tema Teal: `--tk-bg-highest` `--tk-focus` `--tk-primary`

### Segmented

- Arquivo: `src/components/Segmented.tsx` · CSS: `src/styles/kit.css` `src/react.css` · Demo: `#/formularios`
- Raiz: `.segmented`
- Estados: `.on`
- Tokens do kit: `--accent` `--blue-100` `--blue-300` `--blue-700` `--r-md` `--r-sm` `--sh1` `--text-2`

### Slider

- Arquivo: `src/components/Slider.tsx` · CSS: `src/styles/kit.css` · Demo: `#/formularios`
- Raiz: `.slider`
- Variável `--v`: trilha preenchida até o valor, em %
- Tokens do kit: `--accent` `--blue-200` `--blue-500` `--r-pill` `--sh2`

## Campos especiais

### DateTimeInput

- Arquivo: `src/components/DateTimeInput.tsx` · CSS: `src/react.css` `src/themes/teal/teal.css` · Demo: `#/data-hora`
- Raiz: `.mk-dt` · Partes: `.mk-adorn` `.mk-adorn-btn` `.mk-calp-pop`
- Variação `size`: sm → `.mk-sz-sm`, md → `.mk-sz-md`, lg → `.mk-sz-lg`
- Variação `buttons`: 0 → (padrão), 1 → `.mk-adorn-1`, 2 → `.mk-adorn-2`
- Estados: `.is-error` `.is-ok`
- Tokens do kit: `--blue-100` `--blue-300` `--blue-50` `--blue-700` `--r-sm` `--r-xl` `--text-2`
- Tokens do tema Teal: `--tk-bg` `--tk-bg-high` `--tk-bg-lowest` `--tk-error` `--tk-error-fg` `--tk-error-subtle` `--tk-fg` `--tk-fg-highest` `--tk-focus` `--tk-r-sm`
- Usa: Calendar, Popover, FieldShell, Icon

### Calendar

- Arquivo: `src/components/Calendar.tsx` · CSS: `src/react.css` `src/themes/teal/teal.css` · Demo: `#/calendario`
- Raiz: `.mk-calp` · Partes: `.mk-calp-chips` `.mk-calp-chip` `.mk-kbd` `.mk-calp-main` `.mk-calp-status` `.mk-calp-cue` `.mk-calp-arrow` `.mk-calp-reset` `.mk-calp-count` `.mk-calp-body` `.mk-calp-blocks` `.mk-calp-second` `.mk-calp-foot` `.mk-cal-block` `.mk-cal-head` `.mk-cal-nav` `.mk-cal-title` `.mk-cal-grid` `.mk-cal-day` `.mk-cal-cells` `.mk-cal-cell` `.mk-time` `.mk-time-sep` `.mk-ampm` `.mk-spin` `.mk-spin-label` `.mk-spin-btn` `.mk-spin-input`
- Variação `mode`: date → `.mk-calp--date`, month → `.mk-calp--month`, range → `.mk-calp--range`, time → `.mk-calp--time`, datetime → `.mk-calp--datetime`
- Variação `months`: 1 → (padrão), 2 → `.is-two`
- Variação `seconds`: true → `.has-seconds`
- Estados: `.is-on` `.is-out` `.is-today` `.is-sel` `.in-range` `.range-start` `.range-end`
- Tokens do kit: `--blue-100` `--blue-200` `--blue-300` `--blue-50` `--blue-500` `--blue-700` `--focus-glow` `--on-strong` `--paper` `--r-md` `--r-pill` `--r-sm` `--text` `--text-2` `--text-3`
- Tokens do tema Teal: `--tk-bg` `--tk-bg-highest` `--tk-bg-low` `--tk-bg-lowest` `--tk-border` `--tk-border-soft` `--tk-border-strong` `--tk-fg` `--tk-fg-highest` `--tk-focus` `--tk-on-primary` `--tk-primary` `--tk-primary-strong` `--tk-r-full` `--tk-r-md` `--tk-r-sm`
- Usa: Button

### MoneyInput

- Arquivo: `src/components/MoneyInput.tsx` · CSS: `src/react.css` `src/themes/teal/teal.css` · Demo: `#/moeda`
- Raiz: `.mk-money` · Partes: `.mk-cur-btn` `.mk-prefix` `.mk-rate-btn` `.mk-conv` `.mk-cur-pop` `.mk-cur-search` `.mk-cur-list` `.mk-cur-sym` `.mk-cur-empty`
- Variação `size`: sm → `.mk-sz-sm`, md → `.mk-sz-md`, lg → `.mk-sz-lg`
- Variação `currencies`: true → `.has-selector`
- Variação `rate`: true → `.has-rate`
- Estados: `.is-error` `.is-ok` `.is-pending` `.is-warn` `.is-current`
- Tokens do kit: `--blue-100` `--blue-200` `--blue-300` `--blue-50` `--blue-700` `--on-strong` `--on-strong-muted` `--r-sm` `--r-xl` `--text` `--text-2` `--warning-800`
- Tokens do tema Teal: `--tk-bg` `--tk-bg-high` `--tk-bg-low` `--tk-bg-lowest` `--tk-border` `--tk-error` `--tk-error-fg` `--tk-error-subtle` `--tk-fg` `--tk-fg-highest` `--tk-focus` `--tk-on-primary` `--tk-primary` `--tk-r-md` `--tk-r-sm` `--tk-warning-fg`
- Usa: RateDialog, Popover, Tooltip, FieldShell, Icon

### RateDialog

- Arquivo: `src/components/MoneyInput.tsx` · CSS: `src/react.css` `src/themes/teal/teal.css` · Demo: `#/moeda`
- Raiz: `.mk-rate-modal` · Partes: `.mk-rate-title` `.mk-rate-ico` `.mk-rate-x` `.mk-rate` `.mk-rate-fields` `.mk-req` `.mk-rate-help` `.mk-rate-at` `.mk-rate-diagram` `.mk-rate-lbl` `.mk-rate-arrow`
- Variação `rateDate`: false → `.is-one`
- Estados: `.is-error` `.is-muted`
- Tokens do kit: `--blue-100` `--blue-200` `--blue-300` `--blue-50` `--blue-700` `--danger-500` `--r-lg` `--r-md` `--r-sm` `--text` `--text-2` `--text-3`
- Tokens do tema Teal: `--tk-bg` `--tk-bg-low` `--tk-bg-lowest` `--tk-border-soft` `--tk-error` `--tk-error-fg` `--tk-error-subtle` `--tk-fg` `--tk-fg-highest` `--tk-focus` `--tk-primary` `--tk-r-lg` `--tk-r-md` `--tk-r-sm`
- Usa: Modal, DateTimeInput, Checkbox, Button

### NumberInput

- Arquivo: `src/components/NumberInput.tsx` · CSS: `src/react.css` `src/themes/teal/teal.css` · Demo: `#/numero`
- Raiz: `.mk-num` · Partes: `.mk-num-suffix` `.mk-num-btns`
- Variação `size`: sm → `.mk-sz-sm`, md → `.mk-sz-md`, lg → `.mk-sz-lg`
- Variação `suffix`: true → `.has-suffix`
- Estados: `.is-error` `.is-ok`
- Variável `--suffix-len`: quantidade de caracteres do sufixo, para reservar espaço
- Tokens do kit: `--blue-100` `--blue-200` `--blue-300` `--blue-50` `--blue-700` `--text-2`
- Tokens do tema Teal: `--tk-bg-high` `--tk-bg-low` `--tk-bg-lowest` `--tk-error` `--tk-error-fg` `--tk-error-subtle` `--tk-fg` `--tk-fg-highest` `--tk-focus` `--tk-r-sm`
- Usa: FieldShell, Icon

## Campos nativos

### PasswordInput

- Arquivo: `src/components/Inputs.tsx` · CSS: `src/react.css` `src/extras.css` · Demo: `#/campos-nativos`
- Raiz: `.mk-dt` · Partes: `.mk-adorn` `.mk-adorn-btn` `.mk-pwd` `.mk-pwd-bars` `.mk-pwd-txt`
- Variação `strength`: 0 → `.mk-pwd-0`, 1 → `.mk-pwd-1`, 2 → `.mk-pwd-2`, 3 → `.mk-pwd-3`, 4 → `.mk-pwd-4`
- Variação `adornos`: 1 → `.mk-adorn-1`
- Estados: `.is-error` `.is-ok` `.on`
- Tokens do kit: `--blue-100` `--blue-300` `--blue-50` `--blue-500` `--blue-700` `--danger-100` `--danger-50` `--danger-500` `--danger-800` `--primary` `--r-pill` `--r-sm` `--success-500` `--success-800` `--text-2` `--warning-500` `--yellow-500`
- Usa: FieldShell, Icon

### SearchInput

- Arquivo: `src/components/Inputs.tsx` · CSS: `src/styles/kit.css` `src/react.css` `src/extras.css` · Demo: `#/campos-nativos`
- Raiz: `.mk-search` · Partes: `.input-wrap` `.mk-dt` `.mk-adorn` `.mk-adorn-btn`
- Variação `adornos`: 1 → `.mk-adorn-1`
- Tokens do kit: `--blue-100` `--blue-300` `--blue-50` `--blue-700` `--r-sm` `--text-2`
- Usa: FieldShell, Icon

### ColorInput

- Arquivo: `src/components/Inputs.tsx` · CSS: `src/extras.css` · Demo: `#/campos-nativos`
- Raiz: `.mk-color` · Partes: `.mk-color-sw` `.mk-color-presets` `.mk-color-pre`
- Estados: `.is-error` `.on`
- Variável `--swatch`: cor exibida na amostra
- Tokens do kit: `--blue-200` `--blue-300` `--blue-500` `--blue-700` `--danger-100` `--danger-50` `--danger-500` `--danger-800` `--paper` `--primary` `--r-md` `--success-500` `--warning-500` `--yellow-500`
- Usa: FieldShell

### FileUpload

- Arquivo: `src/components/Inputs.tsx` · CSS: `src/extras.css` · Demo: `#/arquivos`
- Raiz: `.mk-drop` · Partes: `.mk-drop-ico` `.mk-files` `.mk-files-name` `.mk-files-size` `.mk-adorn-btn`
- Estados: `.is-over` `.is-disabled` `.is-error`
- Tokens do kit: `--blue-100` `--blue-200` `--blue-300` `--blue-50` `--blue-500` `--blue-700` `--danger-100` `--danger-50` `--danger-500` `--danger-800` `--paper` `--r-lg` `--r-md` `--text-2`
- Usa: FieldShell, Icon

### Fieldset

- Arquivo: `src/components/Layout.tsx` · CSS: `src/extras.css` · Demo: `#/campos-nativos`
- Raiz: `.mk-fieldset` · Partes: `.mk-fieldset-desc` `.mk-fieldset-body`
- Tokens do kit: `--blue-200` `--paper` `--r-lg` `--text`

## Seleção

### Combobox

- Arquivo: `src/components/Combobox.tsx` · CSS: `src/extras.css` · Demo: `#/selecao`
- Raiz: `.mk-combo` · Partes: `.mk-tags` `.mk-tag` `.mk-combo-btn` `.mk-combo-pop` `.mk-combo-list` `.mk-combo-check` `.mk-combo-tick` `.mk-combo-empty` `.mk-combo-new`
- Estados: `.is-error` `.is-disabled` `.is-open` `.is-active` `.is-sel` `.on`
- Variável `--anchor-w`: largura do campo, copiada para a lista
- Tokens do kit: `--accent` `--blue-100` `--blue-200` `--blue-300` `--blue-50` `--blue-500` `--blue-700` `--blue-900` `--danger-100` `--danger-50` `--danger-500` `--danger-800` `--focus-glow` `--on-strong` `--primary` `--r-pill` `--r-sm` `--success-500` `--text` `--text-2` `--text-3` `--warning-500` `--yellow-500`
- Usa: Popover, FieldShell, Icon

### TagInput

- Arquivo: `src/components/Inputs.tsx` · CSS: `src/extras.css` · Demo: `#/selecao`
- Raiz: `.mk-tags` · Partes: `.mk-tag`
- Estados: `.is-error` `.is-disabled`
- Tokens do kit: `--blue-100` `--blue-200` `--blue-300` `--blue-50` `--blue-500` `--blue-900` `--danger-100` `--danger-50` `--danger-500` `--danger-800` `--focus-glow` `--r-pill` `--text` `--text-2` `--text-3`
- Usa: FieldShell, Icon

### Rating

- Arquivo: `src/components/Status.tsx` · CSS: `src/extras.css` · Demo: `#/carregamento`
- Raiz: `.mk-rating` · Partes: `.mk-star` `.mk-star-fill`
- Variação `size`: sm → `.is-sm`, md → `.is-md`, lg → `.is-lg`
- Variação `readOnly`: true → `.is-ro`
- Estados: `.on`
- Variável `--fill`: quanto da estrela está preenchido (meia estrela), em %
- Tokens do kit: `--blue-200` `--blue-300` `--blue-500` `--blue-700` `--danger-500` `--primary` `--r-sm` `--success-500` `--warning-500` `--yellow-500`
- Usa: Icon

## Feedback

### Alert

- Arquivo: `src/components/Feedback.tsx` · CSS: `src/styles/kit.css` · Demo: `#/alertas`
- Raiz: `.alert` · Partes: `.x`
- Variação `tone`: success → `.a-success`, info → `.a-info`, warning → `.a-warning`, danger → `.a-danger`
- Tokens do kit: `--danger-100` `--danger-500` `--danger-800` `--info-100` `--info-500` `--info-800` `--r-md` `--sh1` `--success-100` `--success-500` `--success-800` `--warning-100` `--warning-500` `--warning-800`
- Usa: Icon

### Badge

- Arquivo: `src/components/Feedback.tsx` · CSS: `src/styles/kit.css` `src/react.css` `src/themes/teal/teal.css` · Demo: `#/alertas`
- Raiz: `.badge`
- Variação `tone`: success → `.b-success`, info → `.b-info`, warning → `.b-warning`, danger → `.b-danger`, accent → `.b-accent`, yellow → `.b-yellow`, neutral → `.b-neutral`, gold → `.badge-gold`
- Variação `noDot`: true → `.nodot`
- Tokens do kit: `--blue-100` `--blue-900` `--danger-100` `--danger-800` `--gold` `--gold-soft` `--info-100` `--info-800` `--orange-100` `--r-pill` `--success-100` `--success-800` `--warning-100` `--warning-800` `--yellow-100` `--yellow-700`
- Tokens do tema Teal: `--tk-bg` `--tk-border` `--tk-error-border` `--tk-error-fg` `--tk-error-subtle` `--tk-fg-high` `--tk-info-border` `--tk-info-fg` `--tk-info-subtle` `--tk-r-full` `--tk-success-border` `--tk-success-fg` `--tk-success-subtle` `--tk-warning-border` `--tk-warning-fg` `--tk-warning-subtle`
- Usa: Icon

### Chip

- Arquivo: `src/components/Feedback.tsx` · CSS: `src/styles/kit.css` · Demo: `#/alertas`
- Raiz: `.chip`
- Estados: `.on`
- Tokens do kit: `--accent` `--blue-200` `--blue-700` `--r-pill` `--sh1` `--text`

### Progress

- Arquivo: `src/components/Feedback.tsx` · CSS: `src/styles/kit.css` · Demo: `#/alertas`
- Raiz: `.progress`
- Variação `tone`: blue → (padrão), accent → `.acc`, success → `.ok`
- Variação `size`: md → (padrão), lg → `.lg`
- Variável `--w`: andamento, em %
- Tokens do kit: `--accent` `--blue-100` `--blue-500` `--orange-500` `--r-pill` `--success-500` `--success-800`

### Toast

- Arquivo: `src/components/Feedback.tsx` · CSS: `src/styles/kit.css` `src/react.css` `src/themes/teal/teal.css` · Demo: `#/alertas`
- Raiz: `.toast` · Partes: `.dot`
- Variação `tone`: success → `.t-success`, danger → `.t-danger`, info → `.t-info`, warning → `.t-warning`
- Tokens do kit: `--blue-300` `--blue-900` `--danger-500` `--orange-500` `--r-md` `--sh3` `--success-500` `--text` `--warning-500`
- Tokens do tema Teal: `--tk-fg` `--tk-r-md` `--tk-secondary` `--tk-shadow-md`
- Usa: Button, Icon

### ToastProvider

- Arquivo: `src/components/Feedback.tsx` · CSS: `src/react.css` · Demo: `#/alertas`
- Raiz: `.mk-toasts`
- Usa: Toast

## Cards

### Card

- Arquivo: `src/components/Card.tsx` · CSS: `src/styles/kit.css` · Demo: `#/cards`
- Raiz: `.card` · Partes: `.card-hd`
- Variação `soft`: true → `.soft`
- Tokens do kit: `--blue-100` `--card-bd` `--r-lg` `--sh2`

### Stat

- Arquivo: `src/components/Card.tsx` · CSS: `src/styles/kit.css` · Demo: `#/cards`
- Raiz: `.stat` · Partes: `.ico` `.val` `.lbl` `.delta`
- Variação `tone`: blue → `.ico-blue`, accent → `.ico-acc`, yellow → `.ico-yellow`, success → `.ico-ok`, warning → `.ico-warn`
- Variação `trend`: up → `.up`, down → `.dn`
- Tokens do kit: `--blue-100` `--blue-700` `--danger-100` `--danger-800` `--orange-100` `--r-md` `--r-pill` `--success-100` `--success-800` `--text-2` `--warning-100` `--warning-800` `--yellow-100` `--yellow-700`
- Usa: Icon

### Avatar

- Arquivo: `src/components/Card.tsx` · CSS: `src/styles/kit.css` `src/react.css` · Demo: `#/cards`
- Raiz: `.avatar`
- Variação `tone`: blue → (padrão), accent → `.acc`, strong → `.strong`, soft → `.soft`
- Variação `size`: custom → `.is-sized`
- Variável `--avatar-size`: lado do círculo; a fonte acompanha
- Tokens do kit: `--accent` `--blue-100` `--blue-300` `--blue-500` `--blue-900` `--orange-500` `--white`

### AvatarGroup

- Arquivo: `src/components/Card.tsx` · CSS: `src/styles/kit.css` · Demo: `#/cards`
- Raiz: `.avatar-grp`
- Usa: Avatar

### Bars

- Arquivo: `src/components/Card.tsx` · CSS: `src/react.css` · Demo: `#/cards`
- Raiz: `.bars`
- Estados: `.hi`
- Variável `--bars-h`: altura do gráfico
- Variável `--h`: altura de cada barra, em %
- Tokens do kit: `--accent` `--blue-300`

## Navegação

### Tabs

- Arquivo: `src/components/Navigation.tsx` · CSS: `src/styles/kit.css` `src/react.css` · Demo: `#/navegacao`
- Raiz: `.tabs`
- Tokens do kit: `--accent` `--blue-200` `--blue-300` `--blue-700` `--text-2`

### Breadcrumbs

- Arquivo: `src/components/Navigation.tsx` · CSS: `src/styles/kit.css` `src/react.css` · Demo: `#/navegacao`
- Raiz: `.crumbs`
- Tokens do kit: `--text` `--text-2`

### Pagination

- Arquivo: `src/components/Navigation.tsx` · CSS: `src/styles/kit.css` `src/react.css` · Demo: `#/navegacao`
- Raiz: `.pager` · Partes: `.mk-gap`
- Tokens do kit: `--blue-200` `--blue-300` `--blue-700` `--on-strong` `--paper` `--r-sm` `--text` `--text-2`

## Dados

### Table

- Arquivo: `src/components/Table.tsx` · CSS: `src/styles/kit.css` `src/react.css` · Demo: `#/tabela`
- Raiz: `.table-wrap` · Partes: `.tbl` `.mk-tbl-empty` `.mk-sr`
- Variação `align`: left → `.is-left`, center → `.is-center`, right → `.is-right`
- Variação `width`: custom → `.has-w`
- Variável `--col-w`: largura da coluna
- Tokens do kit: `--blue-100` `--blue-50` `--blue-700` `--card-bd` `--r-lg` `--sh2` `--text-2`

### DataGrid

- Arquivo: `src/components/DataGrid/DataGrid.tsx` · CSS: `src/datagrid.css` `src/themes/teal/teal.css` · Demo: `#/grade`
- Raiz: `.dg` · Partes: `.dg-legend` `.dg-legend__lbl` `.dg-toolbar` `.dg-toolbar__start` `.dg-toolbar__end` `.dg-search` `.dg-search__term` `.dg-search__scope` `.dg-chips` `.dg-chip` `.dg-chip--group` `.dg-btn-group` `.dg-export` `.dg-groupbar` `.dg-groupbar__lbl` `.dg-groupbar__hint` `.dg-wrap` `.dg-table` `.dg-th` `.dg-th__in` `.dg-sort` `.dg-sort__ico` `.dg-filter-btn` `.dg-row` `.dg-row--skeleton` `.dg-td` `.dg-td__pen` `.dg-skel` `.dg-cmd` `.dg-cmd--select` `.dg-cmd--toggle` `.dg-cmd--actions` `.dg-check` `.dg-switch` `.dg-actions` `.dg-icon-btn` `.dg-group` `.dg-group__cell` `.dg-group__toggle` `.dg-group__label` `.dg-group__key` `.dg-group__count` `.dg-group__agg` `.dg-total-lbl` `.dg-state-row` `.dg-state` `.dg-state__ico` `.dg-cards` `.dg-card` `.dg-card__hd` `.dg-card__body` `.dg-card__dl` `.dg-card__ft` `.dg-card__toggle` `.dg-pager` `.dg-sizes` `.dg-sizes__lbl` `.dg-sizes__btn` `.dg-sizes-select` `.dg-pager__nav` `.dg-pager__sum` `.dg-page` `.dg-page--gap` `.dg-bulk` `.dg-bulk__info` `.dg-bulk__all` `.dg-bulk__actions` `.dg-bulk__div` `.dg-bulk__close` `.dg-batch` `.dg-batch__info` `.dg-batch__err` `.dg-batch__actions` `.dg-detail` `.dg-editor` `.dg-editor__row` `.dg-editor__field` `.dg-editor__ok` `.dg-editor__spin` `.dg-editor__err` `.dg-inline__field` `.dg-filter` `.dg-filter__hd` `.dg-filter__ft` `.dg-filter__search` `.dg-filter__list` `.dg-filter__opt` `.dg-filter__opt--all` `.dg-filter__val` `.dg-filter__count` `.dg-filter__none` `.dg-filter__form` `.dg-filter__lbl` `.dg-cc__sec` `.dg-cc__title` `.dg-cc__hint` `.dg-cc__empty` `.dg-cc__zone` `.dg-cc__item` `.dg-cc__grip` `.dg-cc__lvl` `.dg-cc__name` `.dg-cc__btns` `.mk-spacer`
- Variação `density`: sm → `.dg--sm`, md → `.dg--md`, lg → `.dg--lg`
- Variação `tone`: success → `.dg-row--success`, warning → `.dg-row--warning`, danger → `.dg-row--danger`, info → `.dg-row--info`, neutral → `.dg-row--neutral`
- Variação `columnType`: text → `.dg-td--text`, id → `.dg-td--id`, number → `.dg-td--number`, date → `.dg-td--date`, status → `.dg-td--status`
- Variação `headerType`: text → `.dg-th--text`, id → `.dg-th--id`, number → `.dg-th--number`, date → `.dg-th--date`, status → `.dg-th--status`
- Variação `editor`: text → `.dg-editor--text`, number → `.dg-editor--number`, date → `.dg-editor--date`, select → `.dg-editor--select`
- Variação `cards`: true → `.dg--cards`
- Variação `maxHeight`: custom → `.has-max-h`
- Variação `sticky`: true → `.dg--sticky`
- Variação `striped`: true → `.is-striped`
- Estados: `.is-selected` `.is-inactive` `.is-odd` `.is-clickable` `.is-danger` `.is-dirty` `.is-nested` `.is-editing` `.is-drag` `.is-drop` `.is-on` `.is-error` `.is-before` `.has-batch` `.has-w` `.dg-td--inline` `.dg-td--editable`
- Variável `--dg-max-h`: altura máxima com cabeçalho fixo
- Variável `--col-w`: largura mínima da coluna
- Variável `--depth`: nível do agrupamento (recuo)
- Variável `--skel-w`: largura da barra de espera
- Tokens do kit: `--accent` `--accent-text` `--blue-100` `--blue-200` `--blue-300` `--blue-50` `--blue-500` `--blue-700` `--blue-900` `--card-bd` `--danger-100` `--danger-500` `--danger-600` `--danger-800` `--dg-font` `--dg-pad-x` `--dg-pad-y` `--info-100` `--info-500` `--on-strong` `--on-strong-hover` `--on-strong-line` `--orange-100` `--orange-500` `--paper` `--r-lg` `--r-md` `--r-pill` `--r-sm` `--r-xl` `--row-stripe` `--sh1` `--sh2` `--sh3` `--success-100` `--success-500` `--success-800` `--text` `--text-2` `--warning-100` `--warning-500`
- Tokens do tema Teal: `--tk-bg` `--tk-bg-high` `--tk-bg-highest` `--tk-bg-low` `--tk-bg-lowest` `--tk-border` `--tk-border-soft` `--tk-border-strong` `--tk-error` `--tk-error-fg` `--tk-error-subtle` `--tk-fg` `--tk-fg-high` `--tk-fg-highest` `--tk-focus` `--tk-info-subtle` `--tk-on-primary` `--tk-primary` `--tk-primary-strong` `--tk-r-full` `--tk-r-lg` `--tk-r-md` `--tk-r-sm` `--tk-screen-fg` `--tk-shadow-sm` `--tk-shadow-xl` `--tk-success-fg` `--tk-success-subtle` `--tk-warning-subtle`
- Usa: Popover, Menu, SidePanel, Modal, Button, Badge, Icon

## Sobreposição

### Modal

- Arquivo: `src/components/Overlay.tsx` · CSS: `src/styles/kit.css` `src/react.css` `src/themes/teal/teal.css` · Demo: `#/modal`
- Raiz: `.modal` · Partes: `.modal-bg` `.mk-overlay` `.ill` `.mk-modal-desc` `.mk-modal-actions`
- Variação `tone`: danger → `.ill-danger`, warning → `.ill-warning`, success → `.ill-success`, info → `.ill-info`
- Tokens do kit: `--card-bd` `--danger-100` `--danger-800` `--info-100` `--info-800` `--r-lg` `--r-xl` `--sh3` `--success-100` `--success-800` `--warning-100` `--warning-800`
- Tokens do tema Teal: `--tk-bg-low` `--tk-border-soft` `--tk-fg` `--tk-fg-high` `--tk-font-body` `--tk-overlay` `--tk-r-xl` `--tk-shadow-lg`
- Usa: Icon

### Tooltip

- Arquivo: `src/components/Overlay.tsx` · CSS: `src/styles/kit.css` `src/react.css` `src/themes/teal/teal.css` · Demo: `#/modal`
- Raiz: `.tip`
- Estados: `.is-hidden`
- Tokens do kit: `--blue-900` `--r-sm`
- Tokens do tema Teal: `--tk-bg-lowest` `--tk-fg` `--tk-r-sm`

### ConfirmProvider

- Arquivo: `src/components/Overlay.tsx` · CSS: `src/react.css` · Demo: `#/modal`
- Raiz: `.mk-confirm`
- Usa: Modal, Button

### Drawer

- Arquivo: `src/components/Drawer.tsx` · CSS: `src/extras.css` `src/themes/teal/teal.css` · Demo: `#/gaveta`
- Raiz: `.mk-drawer` · Partes: `.mk-drawer-bg` `.mk-drawer-hd` `.mk-drawer-body` `.mk-drawer-ft`
- Variação `side`: left → `.is-left`, right → `.is-right`, bottom → `.is-bottom`
- Variável `--drawer-size`: largura (laterais) ou altura (baixo)
- Tokens do kit: `--blue-100` `--overlay` `--paper` `--r-xl` `--sh3`
- Tokens do tema Teal: `--tk-bg-lowest` `--tk-border-soft` `--tk-r-xl` `--tk-shadow-xl`
- Usa: Button, Icon

### Dropdown

- Arquivo: `src/components/Drawer.tsx` · CSS: `src/styles/kit.css` `src/datagrid.css` · Demo: `#/gaveta`
- Raiz: `.btn`
- Tokens do kit: `--blue-300` `--orange-500` `--r-md`
- Usa: Button, Menu, Popover

### Popover

- Arquivo: `src/components/Popover.tsx` · CSS: `src/datagrid.css` `src/themes/teal/teal.css` · Demo: `#/gaveta`
- Raiz: `.dg-pop`
- Variável `--pop-top`: posição vertical calculada
- Variável `--pop-left`: posição horizontal calculada
- Tokens do kit: `--card-bd` `--paper` `--r-md` `--sh3`
- Tokens do tema Teal: `--tk-border-soft` `--tk-r-md` `--tk-shadow-md`

### Menu

- Arquivo: `src/components/Popover.tsx` · CSS: `src/datagrid.css` `src/themes/teal/teal.css` · Demo: `#/gaveta`
- Raiz: `.dg-menu` · Partes: `.dg-menu__item` `.dg-menu__divider`
- Estados: `.is-danger`
- Tokens do kit: `--blue-100` `--danger-100` `--danger-600` `--r-sm` `--text`
- Tokens do tema Teal: `--tk-bg` `--tk-border-soft` `--tk-error-fg` `--tk-error-subtle` `--tk-fg` `--tk-r-sm`
- Usa: Popover, Icon

### SidePanel

- Arquivo: `src/components/Popover.tsx` · CSS: `src/datagrid.css` `src/themes/teal/teal.css` · Demo: `#/gaveta`
- Raiz: `.dg-panel` · Partes: `.dg-panel-bg` `.dg-panel__hd` `.dg-panel__body` `.dg-panel__ft`
- Variável `--panel-w`: largura do painel
- Tokens do kit: `--blue-100` `--overlay` `--paper` `--r-xl` `--sh3`
- Tokens do tema Teal: `--tk-bg-low` `--tk-bg-lowest` `--tk-border-soft` `--tk-font-body` `--tk-overlay` `--tk-shadow-lg`
- Usa: Button, Icon

## Estrutura

### Accordion

- Arquivo: `src/components/Layout.tsx` · CSS: `src/extras.css` `src/themes/teal/teal.css` · Demo: `#/sanfona`
- Raiz: `.mk-acc` · Partes: `.mk-acc-item` `.mk-acc-h` `.mk-acc-hd` `.mk-acc-chev` `.mk-acc-panel`
- Estados: `.is-open`
- Tokens do kit: `--blue-100` `--blue-300` `--blue-50` `--blue-500` `--blue-700` `--card-bd` `--focus-glow` `--paper` `--r-lg` `--sh1` `--text` `--text-2`
- Tokens do tema Teal: `--tk-border` `--tk-border-soft` `--tk-focus` `--tk-shadow-sm`
- Usa: Icon

### Divider

- Arquivo: `src/components/Layout.tsx` · CSS: `src/extras.css` `src/themes/teal/teal.css` · Demo: `#/sanfona`
- Raiz: `.mk-divider`
- Variação `vertical`: true → `.mk-divider-v`
- Variação `label`: true → `.mk-divider-l`
- Tokens do kit: `--blue-200` `--text-2`
- Tokens do tema Teal: `--tk-border`

### Kbd

- Arquivo: `src/components/Layout.tsx` · CSS: `src/react.css` `src/extras.css` · Demo: `#/sanfona`
- Raiz: `.mk-kbds` · Partes: `.mk-kbd`
- Tokens do kit: `--blue-200` `--blue-50` `--text-2`

### List

- Arquivo: `src/components/Layout.tsx` · CSS: `src/extras.css` `src/themes/teal/teal.css` · Demo: `#/listas`
- Raiz: `.mk-list`
- Variação `bordered`: true → `.is-bordered`
- Variação `divided`: true → `.is-divided`
- Tokens do kit: `--blue-100` `--card-bd` `--paper` `--r-lg` `--sh1`
- Tokens do tema Teal: `--tk-border` `--tk-border-soft` `--tk-shadow-sm`
- Usa: ListItem

### ListItem

- Arquivo: `src/components/Layout.tsx` · CSS: `src/extras.css` · Demo: `#/listas`
- Raiz: `.mk-list-item` · Partes: `.mk-list-row` `.mk-list-ico` `.mk-list-txt` `.mk-list-end`
- Estados: `.is-sel`
- Tokens do kit: `--accent` `--blue-100` `--blue-300` `--blue-50` `--blue-700` `--r-md`
- Usa: Icon

### EmptyState

- Arquivo: `src/components/Layout.tsx` · CSS: `src/extras.css` · Demo: `#/listas`
- Raiz: `.mk-empty` · Partes: `.mk-empty-ico` `.mk-empty-actions`
- Variação `compact`: true → `.is-compact`
- Tokens do kit: `--blue-100` `--blue-700` `--r-md`
- Usa: Icon

### Timeline

- Arquivo: `src/components/Layout.tsx` · CSS: `src/extras.css` · Demo: `#/etapas`
- Raiz: `.mk-tl` · Partes: `.mk-tl-item` `.mk-tl-dot` `.mk-tl-body` `.mk-tl-hd`
- Variação `tone`: info → `.tone-info`, success → `.tone-success`, warning → `.tone-warning`, danger → `.tone-danger`, neutral → `.tone-neutral`
- Tokens do kit: `--blue-100` `--blue-200` `--danger-100` `--danger-800` `--info-100` `--info-800` `--success-100` `--success-800` `--text-2` `--warning-100` `--warning-800`
- Usa: Icon

### Stepper

- Arquivo: `src/components/Layout.tsx` · CSS: `src/extras.css` `src/themes/teal/teal.css` · Demo: `#/etapas`
- Raiz: `.mk-steps` · Partes: `.mk-step` `.mk-step-in` `.mk-step-n` `.mk-step-txt`
- Variação `vertical`: true → `.is-vertical`
- Variação `state`: done → `.is-done`, current → `.is-current`, todo → `.is-todo`, error → `.is-error`
- Tokens do kit: `--accent` `--blue-200` `--blue-300` `--blue-700` `--danger-100` `--danger-50` `--danger-500` `--danger-800` `--on-strong` `--orange-100` `--paper` `--r-sm` `--text` `--text-2`
- Tokens do tema Teal: `--tk-bg-lowest` `--tk-border` `--tk-error` `--tk-error-fg` `--tk-error-subtle` `--tk-focus` `--tk-on-primary` `--tk-primary`
- Usa: Icon

### Tree

- Arquivo: `src/components/Tree.tsx` · CSS: `src/extras.css` `src/themes/teal/teal.css` · Demo: `#/arvore`
- Raiz: `.mk-tree` · Partes: `.mk-tree-item` `.mk-tree-row` `.mk-tree-tg` `.mk-tree-ico` `.mk-tree-lbl`
- Estados: `.is-sel` `.is-disabled` `.is-leaf`
- Variável `--level`: nível do nó (recuo), começa em 1
- Tokens do kit: `--accent` `--blue-100` `--blue-300` `--blue-50` `--blue-700` `--r-sm` `--text-2`
- Tokens do tema Teal: `--tk-bg` `--tk-focus` `--tk-on-primary` `--tk-primary`
- Usa: Icon

## Carregamento

### Spinner

- Arquivo: `src/components/Status.tsx` · CSS: `src/extras.css` `src/themes/teal/teal.css` · Demo: `#/carregamento`
- Raiz: `.mk-spinner` · Partes: `.mk-spinner-c` `.mk-spinner-l`
- Variação `size`: sm → `.is-sm`, md → `.is-md`, lg → `.is-lg`
- Variação `tone`: blue → `.tone-blue`, accent → `.tone-accent`, white → `.tone-white`
- Tokens do kit: `--accent` `--blue-100` `--blue-700` `--on-strong` `--on-strong-track` `--orange-100` `--text-2`
- Tokens do tema Teal: `--tk-bg-high` `--tk-primary`

### Skeleton

- Arquivo: `src/components/Status.tsx` · CSS: `src/extras.css` `src/themes/teal/teal.css` · Demo: `#/carregamento`
- Raiz: `.mk-skel` · Partes: `.mk-skel-lines`
- Variação `variant`: text → `.is-text`, rect → `.is-rect`, circle → `.is-circle`
- Variação `width`: custom → `.has-w`
- Variação `height`: custom → `.has-h`
- Variável `--skel-w`: largura
- Variável `--skel-h`: altura
- Tokens do kit: `--blue-100` `--blue-50` `--r-md` `--r-pill` `--r-sm`
- Tokens do tema Teal: `--tk-bg` `--tk-bg-low`

### Meter

- Arquivo: `src/components/Status.tsx` · CSS: `src/extras.css` `src/themes/teal/teal.css` · Demo: `#/carregamento`
- Raiz: `.mk-meter` · Partes: `.mk-meter-hd` `.mk-meter-bar`
- Variação `tone`: neutral → `.tone-neutral`, ok → `.tone-ok`, warn → `.tone-warn`, bad → `.tone-bad`
- Variável `--pct`: posição do valor na faixa, em %
- Tokens do kit: `--blue-100` `--blue-500` `--danger-500` `--danger-800` `--r-pill` `--success-500` `--text-2` `--warning-500`
- Tokens do tema Teal: `--tk-bg-high` `--tk-primary`

## Layout

### Stack

- Arquivo: `src/components/Stack.tsx` · CSS: `src/react.css` · Demo: `#/layout`
- Raiz: `.mk-stack`
- Variação `direction`: column → (padrão), row → `.is-row`
- Variação `align`: start → `.is-align-start`, center → `.is-align-center`, end → `.is-align-end`, stretch → `.is-align-stretch`, baseline → `.is-align-baseline`
- Variação `justify`: start → `.is-justify-start`, center → `.is-justify-center`, end → `.is-justify-end`, between → `.is-justify-between`
- Variação `wrap`: true → `.is-wrap`
- Variável `--stack-gap`: espaço entre os itens

### Grid

- Arquivo: `src/components/Stack.tsx` · CSS: `src/react.css` · Demo: `#/layout`
- Raiz: `.mk-grid`
- Variação `minItemWidth`: custom → `.is-auto`
- Variação `responsive`: false → `.is-fixed`
- Variável `--grid-cols`: número de colunas
- Variável `--grid-min`: largura mínima da coluna automática
- Variável `--grid-gap`: espaço entre as células

### Container

- Arquivo: `src/components/Stack.tsx` · CSS: `src/react.css` · Demo: `#/layout`
- Raiz: `.mk-container`
- Variação `size`: sm → `.is-sm`, md → `.is-md`, lg → `.is-lg`, xl → `.is-xl`, full → `.is-full`

### AppShell

- Arquivo: `src/components/AppShell.tsx` · CSS: `src/react.css` · Demo: `#/app-shell`
- Raiz: `.mk-shell` · Partes: `.mk-shell-side` `.mk-shell-scrim` `.mk-shell-main` `.mk-shell-hd` `.mk-shell-menu` `.mk-shell-body`
- Estados: `.is-open`
- Variável `--shell-side-w`: largura do menu lateral
- Tokens do kit: `--bg` `--blue-100` `--blue-900` `--on-strong` `--overlay` `--paper`
- Usa: Icon

### SideNav

- Arquivo: `src/components/AppShell.tsx` · CSS: `src/react.css` · Demo: `#/app-shell`
- Raiz: `.mk-nav` · Partes: `.mk-nav-brand` `.mk-nav-list` `.mk-nav-group` `.mk-nav-title` `.mk-nav-item` `.mk-nav-label` `.mk-nav-badge` `.mk-nav-foot`
- Estados: `.is-on`
- Tokens do kit: `--accent` `--blue-300` `--blue-700` `--font-display` `--on-strong` `--on-strong-hover` `--on-strong-line` `--on-strong-muted` `--r-pill` `--r-sm`
- Usa: Icon

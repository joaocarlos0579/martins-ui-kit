/**
 * Mapa dos componentes React do Arte de Programar UI Kit.
 *
 * Cada componente público está aqui com as classes CSS que aplica, as variações (prop → valor → classe),
 * os estados e as variáveis CSS de dado que passa. É o ponto de partida para customizar um componente:
 * um tema (como o Teal, em `src/themes/teal/teal.css`) sobrescreve essas classes e os tokens de `kit.css`.
 *
 * Regras que o kit segue (conferidas por `npm run check:map`):
 * - o componente não tem estilo fixo: aparência só por classe e token; `style` só leva variáveis de dado (`--x`);
 * - toda classe listada aqui existe no CSS do kit;
 * - toda classe que o componente aplica está listada aqui;
 * - todo componente exportado por `src/index.ts` está aqui e aparece no demo.
 */
const FIELD_SIZE = { sm: 'mk-sz-sm', md: 'mk-sz-md', lg: 'mk-sz-lg' };
export const COMPONENT_MAP = {
    /* ---------------- Base ---------------- */
    Icon: {
        group: 'Base', file: 'Icon.tsx', css: ['styles/kit.css'], root: 'i',
        variants: { filled: { true: 'fill' } }, demo: 'inicio',
    },
    Button: {
        group: 'Base', file: 'Button.tsx', css: ['styles/kit.css', 'themes/teal/teal.css'], root: 'btn',
        parts: ['spin'],
        variants: {
            variant: {
                primary: 'btn-primary', accent: 'btn-accent', yellow: 'btn-yellow', gold: 'btn-gold', secondary: 'btn-secondary',
                outline: 'btn-outline', ghost: 'btn-ghost', danger: 'btn-danger', success: 'btn-success',
            },
            size: { sm: 'btn-sm', md: '', lg: 'btn-lg' },
            iconOnly: { true: 'btn-icon' },
            block: { true: 'btn-block' },
        },
        uses: ['Icon'], demo: 'botoes',
    },
    /* ---------------- Formulários ---------------- */
    FieldShell: {
        group: 'Formulários', file: 'Field.tsx', css: ['styles/kit.css'], root: 'field',
        parts: ['hint'], states: ['err', 'ok'], demo: 'campos-nativos',
    },
    Input: {
        group: 'Formulários', file: 'Field.tsx', css: ['styles/kit.css', 'themes/teal/teal.css'], root: 'input',
        parts: ['input-wrap'], states: ['is-error', 'is-ok'], uses: ['FieldShell', 'Icon'], demo: 'formularios',
    },
    Select: {
        group: 'Formulários', file: 'Field.tsx', css: ['styles/kit.css', 'extras.css'], root: 'select',
        uses: ['FieldShell'], demo: 'formularios',
    },
    Textarea: {
        group: 'Formulários', file: 'Field.tsx', css: ['styles/kit.css'], root: 'textarea',
        uses: ['FieldShell'], demo: 'formularios',
    },
    Checkbox: {
        group: 'Formulários', file: 'Choice.tsx', css: ['styles/kit.css', 'themes/teal/teal.css'], root: 'check', demo: 'formularios',
    },
    Radio: {
        group: 'Formulários', file: 'Choice.tsx', css: ['styles/kit.css'], root: 'radio', demo: 'campos-nativos',
    },
    RadioGroup: {
        group: 'Formulários', file: 'Choice.tsx', css: ['react.css'], root: 'mk-radio-group',
        variants: { direction: { row: 'is-row', column: 'is-column' } }, uses: ['Radio'], demo: 'formularios',
    },
    Switch: {
        group: 'Formulários', file: 'Choice.tsx', css: ['styles/kit.css', 'react.css', 'themes/teal/teal.css'], root: 'switch',
        parts: ['mk-switch-label'], demo: 'formularios',
    },
    Segmented: {
        group: 'Formulários', file: 'Segmented.tsx', css: ['styles/kit.css', 'react.css'], root: 'segmented',
        states: ['on'], demo: 'formularios',
    },
    Slider: {
        group: 'Formulários', file: 'Slider.tsx', css: ['styles/kit.css'], root: 'slider',
        vars: { '--v': 'trilha preenchida até o valor, em %' }, demo: 'formularios',
    },
    /* ---------------- Campos especiais ---------------- */
    DateTimeInput: {
        group: 'Campos especiais', file: 'DateTimeInput.tsx', css: ['react.css', 'themes/teal/teal.css'], root: 'mk-dt',
        parts: ['mk-adorn', 'mk-adorn-btn', 'mk-calp-pop'],
        variants: { size: FIELD_SIZE, buttons: { 0: '', 1: 'mk-adorn-1', 2: 'mk-adorn-2' } },
        states: ['is-error', 'is-ok'], uses: ['Calendar', 'Popover', 'FieldShell', 'Icon'], demo: 'data-hora',
    },
    Calendar: {
        group: 'Campos especiais', file: 'Calendar.tsx', css: ['react.css', 'themes/teal/teal.css'], root: 'mk-calp',
        parts: [
            'mk-calp-chips', 'mk-calp-chip', 'mk-kbd', 'mk-calp-main', 'mk-calp-status', 'mk-calp-cue', 'mk-calp-arrow',
            'mk-calp-reset', 'mk-calp-count', 'mk-calp-body', 'mk-calp-blocks', 'mk-calp-second', 'mk-calp-foot',
            'mk-cal-block', 'mk-cal-head', 'mk-cal-nav', 'mk-cal-title', 'mk-cal-grid', 'mk-cal-day', 'mk-cal-cells', 'mk-cal-cell',
            'mk-time', 'mk-time-sep', 'mk-ampm', 'mk-spin', 'mk-spin-label', 'mk-spin-btn', 'mk-spin-input',
        ],
        variants: {
            mode: { date: 'mk-calp--date', month: 'mk-calp--month', range: 'mk-calp--range', time: 'mk-calp--time', datetime: 'mk-calp--datetime' },
            months: { 1: '', 2: 'is-two' },
            seconds: { true: 'has-seconds' },
        },
        states: ['is-on', 'is-out', 'is-today', 'is-sel', 'in-range', 'range-start', 'range-end'],
        uses: ['Button'], demo: 'calendario',
    },
    MoneyInput: {
        group: 'Campos especiais', file: 'MoneyInput.tsx', css: ['react.css', 'themes/teal/teal.css'], root: 'mk-money',
        parts: ['mk-cur-btn', 'mk-prefix', 'mk-rate-btn', 'mk-conv', 'mk-cur-pop', 'mk-cur-search', 'mk-cur-list', 'mk-cur-sym', 'mk-cur-empty'],
        variants: { size: FIELD_SIZE, currencies: { true: 'has-selector' }, rate: { true: 'has-rate' } },
        states: ['is-error', 'is-ok', 'is-pending', 'is-warn', 'is-current'],
        uses: ['RateDialog', 'Popover', 'Tooltip', 'FieldShell', 'Icon'], demo: 'moeda',
    },
    RateDialog: {
        group: 'Campos especiais', file: 'MoneyInput.tsx', css: ['react.css', 'themes/teal/teal.css'], root: 'mk-rate-modal',
        parts: [
            'mk-rate-title', 'mk-rate-ico', 'mk-rate-x', 'mk-rate', 'mk-rate-fields', 'mk-req', 'mk-rate-help', 'mk-rate-at',
            'mk-rate-diagram', 'mk-rate-lbl', 'mk-rate-arrow',
        ],
        variants: { rateDate: { false: 'is-one' } }, states: ['is-error', 'is-muted'],
        uses: ['Modal', 'DateTimeInput', 'Checkbox', 'Button'], demo: 'moeda',
    },
    NumberInput: {
        group: 'Campos especiais', file: 'NumberInput.tsx', css: ['react.css', 'themes/teal/teal.css'], root: 'mk-num',
        parts: ['mk-num-suffix', 'mk-num-btns'],
        variants: { size: FIELD_SIZE, suffix: { true: 'has-suffix' } }, states: ['is-error', 'is-ok'],
        vars: { '--suffix-len': 'quantidade de caracteres do sufixo, para reservar espaço' },
        uses: ['FieldShell', 'Icon'], demo: 'numero',
    },
    /* ---------------- Campos nativos ---------------- */
    PasswordInput: {
        group: 'Campos nativos', file: 'Inputs.tsx', css: ['react.css', 'extras.css'], root: 'mk-dt',
        parts: ['mk-adorn', 'mk-adorn-btn', 'mk-pwd', 'mk-pwd-bars', 'mk-pwd-txt'],
        variants: { strength: { 0: 'mk-pwd-0', 1: 'mk-pwd-1', 2: 'mk-pwd-2', 3: 'mk-pwd-3', 4: 'mk-pwd-4' }, adornos: { 1: 'mk-adorn-1' } },
        states: ['is-error', 'is-ok', 'on'], uses: ['FieldShell', 'Icon'], demo: 'campos-nativos',
    },
    SearchInput: {
        group: 'Campos nativos', file: 'Inputs.tsx', css: ['styles/kit.css', 'react.css', 'extras.css'], root: 'mk-search',
        parts: ['input-wrap', 'mk-dt', 'mk-adorn', 'mk-adorn-btn'], variants: { adornos: { 1: 'mk-adorn-1' } },
        uses: ['FieldShell', 'Icon'], demo: 'campos-nativos',
    },
    ColorInput: {
        group: 'Campos nativos', file: 'Inputs.tsx', css: ['extras.css'], root: 'mk-color',
        parts: ['mk-color-sw', 'mk-color-presets', 'mk-color-pre'], states: ['is-error', 'on'],
        vars: { '--swatch': 'cor exibida na amostra' }, uses: ['FieldShell'], demo: 'campos-nativos',
    },
    FileUpload: {
        group: 'Campos nativos', file: 'Inputs.tsx', css: ['extras.css'], root: 'mk-drop',
        parts: ['mk-drop-ico', 'mk-files', 'mk-files-name', 'mk-files-size', 'mk-adorn-btn'],
        states: ['is-over', 'is-disabled', 'is-error'], uses: ['FieldShell', 'Icon'], demo: 'arquivos',
    },
    Fieldset: {
        group: 'Campos nativos', file: 'Layout.tsx', css: ['extras.css'], root: 'mk-fieldset',
        parts: ['mk-fieldset-desc', 'mk-fieldset-body'], demo: 'campos-nativos',
    },
    /* ---------------- Seleção ---------------- */
    Combobox: {
        group: 'Seleção', file: 'Combobox.tsx', css: ['extras.css'], root: 'mk-combo',
        parts: ['mk-tags', 'mk-tag', 'mk-combo-btn', 'mk-combo-pop', 'mk-combo-list', 'mk-combo-check', 'mk-combo-tick', 'mk-combo-empty', 'mk-combo-new'],
        states: ['is-error', 'is-disabled', 'is-open', 'is-active', 'is-sel', 'on'],
        vars: { '--anchor-w': 'largura do campo, copiada para a lista' }, uses: ['Popover', 'FieldShell', 'Icon'], demo: 'selecao',
    },
    TagInput: {
        group: 'Seleção', file: 'Inputs.tsx', css: ['extras.css'], root: 'mk-tags',
        parts: ['mk-tag'], states: ['is-error', 'is-disabled'], uses: ['FieldShell', 'Icon'], demo: 'selecao',
    },
    Rating: {
        group: 'Seleção', file: 'Status.tsx', css: ['extras.css'], root: 'mk-rating',
        parts: ['mk-star', 'mk-star-fill'],
        variants: { size: { sm: 'is-sm', md: 'is-md', lg: 'is-lg' }, readOnly: { true: 'is-ro' } }, states: ['on'],
        vars: { '--fill': 'quanto da estrela está preenchido (meia estrela), em %' }, uses: ['Icon'], demo: 'carregamento',
    },
    /* ---------------- Feedback ---------------- */
    Alert: {
        group: 'Feedback', file: 'Feedback.tsx', css: ['styles/kit.css'], root: 'alert',
        parts: ['x'], variants: { tone: { success: 'a-success', info: 'a-info', warning: 'a-warning', danger: 'a-danger' } },
        uses: ['Icon'], demo: 'alertas',
    },
    Badge: {
        group: 'Feedback', file: 'Feedback.tsx', css: ['styles/kit.css', 'react.css', 'themes/teal/teal.css'], root: 'badge',
        variants: {
            tone: {
                success: 'b-success', info: 'b-info', warning: 'b-warning', danger: 'b-danger', accent: 'b-accent', yellow: 'b-yellow',
                neutral: 'b-neutral', gold: 'badge-gold',
            },
            noDot: { true: 'nodot' },
        },
        uses: ['Icon'], demo: 'alertas',
    },
    Chip: {
        group: 'Feedback', file: 'Feedback.tsx', css: ['styles/kit.css'], root: 'chip', states: ['on'], demo: 'alertas',
    },
    Progress: {
        group: 'Feedback', file: 'Feedback.tsx', css: ['styles/kit.css'], root: 'progress',
        variants: { tone: { blue: '', accent: 'acc', success: 'ok' }, size: { md: '', lg: 'lg' } },
        vars: { '--w': 'andamento, em %' }, demo: 'alertas',
    },
    Toast: {
        group: 'Feedback', file: 'Feedback.tsx', css: ['styles/kit.css', 'react.css', 'themes/teal/teal.css'], root: 'toast',
        parts: ['dot'], variants: { tone: { success: 't-success', danger: 't-danger', info: 't-info', warning: 't-warning' } },
        uses: ['Button', 'Icon'], demo: 'alertas',
    },
    ToastProvider: {
        group: 'Feedback', file: 'Feedback.tsx', css: ['react.css'], root: 'mk-toasts', uses: ['Toast'], demo: 'alertas',
    },
    /* ---------------- Cards ---------------- */
    Card: {
        group: 'Cards', file: 'Card.tsx', css: ['styles/kit.css'], root: 'card',
        parts: ['card-hd'], variants: { soft: { true: 'soft' } }, demo: 'cards',
    },
    Stat: {
        group: 'Cards', file: 'Card.tsx', css: ['styles/kit.css'], root: 'stat',
        parts: ['ico', 'val', 'lbl', 'delta'],
        variants: {
            tone: { blue: 'ico-blue', accent: 'ico-acc', yellow: 'ico-yellow', success: 'ico-ok', warning: 'ico-warn' },
            trend: { up: 'up', down: 'dn' },
        },
        uses: ['Icon'], demo: 'cards',
    },
    Avatar: {
        group: 'Cards', file: 'Card.tsx', css: ['styles/kit.css', 'react.css'], root: 'avatar',
        variants: { tone: { blue: '', accent: 'acc', strong: 'strong', soft: 'soft' }, size: { custom: 'is-sized' } },
        vars: { '--avatar-size': 'lado do círculo; a fonte acompanha' }, demo: 'cards',
    },
    AvatarGroup: {
        group: 'Cards', file: 'Card.tsx', css: ['styles/kit.css'], root: 'avatar-grp', uses: ['Avatar'], demo: 'cards',
    },
    Bars: {
        group: 'Cards', file: 'Card.tsx', css: ['react.css'], root: 'bars',
        states: ['hi'], vars: { '--bars-h': 'altura do gráfico', '--h': 'altura de cada barra, em %' }, demo: 'cards',
    },
    /* ---------------- Navegação ---------------- */
    Tabs: { group: 'Navegação', file: 'Navigation.tsx', css: ['styles/kit.css', 'react.css'], root: 'tabs', demo: 'navegacao' },
    Breadcrumbs: { group: 'Navegação', file: 'Navigation.tsx', css: ['styles/kit.css', 'react.css'], root: 'crumbs', demo: 'navegacao' },
    Pagination: {
        group: 'Navegação', file: 'Navigation.tsx', css: ['styles/kit.css', 'react.css'], root: 'pager', parts: ['mk-gap'], demo: 'navegacao',
    },
    /* ---------------- Dados ---------------- */
    Table: {
        group: 'Dados', file: 'Table.tsx', css: ['styles/kit.css', 'react.css'], root: 'table-wrap',
        parts: ['tbl', 'mk-tbl-empty', 'mk-sr'],
        variants: { align: { left: 'is-left', center: 'is-center', right: 'is-right' }, width: { custom: 'has-w' } },
        vars: { '--col-w': 'largura da coluna' }, demo: 'tabela',
    },
    DataGrid: {
        group: 'Dados', file: 'DataGrid/DataGrid.tsx', css: ['datagrid.css', 'themes/teal/teal.css'], root: 'dg',
        parts: [
            'dg-legend', 'dg-legend__lbl', 'dg-toolbar', 'dg-toolbar__start', 'dg-toolbar__end', 'dg-search', 'dg-search__term', 'dg-search__scope',
            'dg-chips', 'dg-chip', 'dg-chip--group', 'dg-btn-group', 'dg-export', 'dg-groupbar', 'dg-groupbar__lbl', 'dg-groupbar__hint',
            'dg-wrap', 'dg-table', 'dg-th', 'dg-th__in', 'dg-sort', 'dg-sort__ico', 'dg-filter-btn', 'dg-row', 'dg-row--skeleton', 'dg-td',
            'dg-td__pen', 'dg-skel', 'dg-cmd', 'dg-cmd--select', 'dg-cmd--toggle', 'dg-cmd--actions', 'dg-check', 'dg-switch', 'dg-actions',
            'dg-icon-btn', 'dg-group', 'dg-group__cell', 'dg-group__toggle', 'dg-group__label', 'dg-group__key', 'dg-group__count',
            'dg-group__agg', 'dg-total-lbl', 'dg-state-row', 'dg-state', 'dg-state__ico', 'dg-cards', 'dg-card', 'dg-card__hd', 'dg-card__body',
            'dg-card__dl', 'dg-card__ft', 'dg-card__toggle', 'dg-pager', 'dg-sizes', 'dg-sizes__lbl', 'dg-sizes__btn', 'dg-sizes-select',
            'dg-pager__nav', 'dg-pager__sum', 'dg-page', 'dg-page--gap', 'dg-bulk', 'dg-bulk__info', 'dg-bulk__all', 'dg-bulk__actions',
            'dg-bulk__div', 'dg-bulk__close', 'dg-batch', 'dg-batch__info', 'dg-batch__err', 'dg-batch__actions', 'dg-detail',
            'dg-editor', 'dg-editor__row', 'dg-editor__field', 'dg-editor__ok', 'dg-editor__spin', 'dg-editor__err', 'dg-inline__field',
            'dg-filter', 'dg-filter__hd', 'dg-filter__ft', 'dg-filter__search', 'dg-filter__list', 'dg-filter__opt', 'dg-filter__opt--all',
            'dg-filter__val', 'dg-filter__count', 'dg-filter__none', 'dg-filter__form', 'dg-filter__lbl',
            'dg-cc__sec', 'dg-cc__title', 'dg-cc__hint', 'dg-cc__empty', 'dg-cc__zone', 'dg-cc__item', 'dg-cc__grip', 'dg-cc__lvl',
            'dg-cc__name', 'dg-cc__btns', 'mk-spacer',
        ],
        variants: {
            density: { sm: 'dg--sm', md: 'dg--md', lg: 'dg--lg' },
            tone: { success: 'dg-row--success', warning: 'dg-row--warning', danger: 'dg-row--danger', info: 'dg-row--info', neutral: 'dg-row--neutral' },
            columnType: {
                text: 'dg-td--text', id: 'dg-td--id', number: 'dg-td--number', date: 'dg-td--date', status: 'dg-td--status',
            },
            headerType: {
                text: 'dg-th--text', id: 'dg-th--id', number: 'dg-th--number', date: 'dg-th--date', status: 'dg-th--status',
            },
            editor: { text: 'dg-editor--text', number: 'dg-editor--number', date: 'dg-editor--date', select: 'dg-editor--select' },
            cards: { true: 'dg--cards' }, maxHeight: { custom: 'has-max-h' }, sticky: { true: 'dg--sticky' }, striped: { true: 'is-striped' },
        },
        states: [
            'is-selected', 'is-inactive', 'is-odd', 'is-clickable', 'is-danger', 'is-dirty', 'is-nested', 'is-editing', 'is-drag', 'is-drop',
            'is-on', 'is-error', 'is-before', 'has-batch', 'has-w', 'dg-td--inline', 'dg-td--editable',
        ],
        vars: {
            '--dg-max-h': 'altura máxima com cabeçalho fixo', '--col-w': 'largura mínima da coluna',
            '--depth': 'nível do agrupamento (recuo)', '--skel-w': 'largura da barra de espera',
        },
        uses: ['Popover', 'Menu', 'SidePanel', 'Modal', 'Button', 'Badge', 'Icon'], demo: 'grade',
    },
    /* ---------------- Sobreposição ---------------- */
    Modal: {
        group: 'Sobreposição', file: 'Overlay.tsx', css: ['styles/kit.css', 'react.css', 'themes/teal/teal.css'], root: 'modal',
        parts: ['modal-bg', 'mk-overlay', 'ill', 'mk-modal-desc', 'mk-modal-actions'],
        variants: { tone: { danger: 'ill-danger', warning: 'ill-warning', success: 'ill-success', info: 'ill-info' } },
        uses: ['Icon'], demo: 'modal',
    },
    Tooltip: {
        group: 'Sobreposição', file: 'Overlay.tsx', css: ['styles/kit.css', 'react.css', 'themes/teal/teal.css'], root: 'tip',
        states: ['is-hidden'], demo: 'modal',
    },
    ConfirmProvider: {
        group: 'Sobreposição', file: 'Overlay.tsx', css: ['react.css'], root: 'mk-confirm', uses: ['Modal', 'Button'], demo: 'modal',
    },
    Drawer: {
        group: 'Sobreposição', file: 'Drawer.tsx', css: ['extras.css', 'themes/teal/teal.css'], root: 'mk-drawer',
        parts: ['mk-drawer-bg', 'mk-drawer-hd', 'mk-drawer-body', 'mk-drawer-ft'],
        variants: { side: { left: 'is-left', right: 'is-right', bottom: 'is-bottom' } },
        vars: { '--drawer-size': 'largura (laterais) ou altura (baixo)' }, uses: ['Button', 'Icon'], demo: 'gaveta',
    },
    Dropdown: {
        group: 'Sobreposição', file: 'Drawer.tsx', css: ['styles/kit.css', 'datagrid.css'], root: 'btn',
        uses: ['Button', 'Menu', 'Popover'], demo: 'gaveta',
    },
    Popover: {
        group: 'Sobreposição', file: 'Popover.tsx', css: ['datagrid.css', 'themes/teal/teal.css'], root: 'dg-pop',
        vars: { '--pop-top': 'posição vertical calculada', '--pop-left': 'posição horizontal calculada' }, demo: 'gaveta',
    },
    Menu: {
        group: 'Sobreposição', file: 'Popover.tsx', css: ['datagrid.css', 'themes/teal/teal.css'], root: 'dg-menu',
        parts: ['dg-menu__item', 'dg-menu__divider'], states: ['is-danger'], uses: ['Popover', 'Icon'], demo: 'gaveta',
    },
    SidePanel: {
        group: 'Sobreposição', file: 'Popover.tsx', css: ['datagrid.css', 'themes/teal/teal.css'], root: 'dg-panel',
        parts: ['dg-panel-bg', 'dg-panel__hd', 'dg-panel__body', 'dg-panel__ft'],
        vars: { '--panel-w': 'largura do painel' }, uses: ['Button', 'Icon'], demo: 'gaveta',
    },
    /* ---------------- Estrutura ---------------- */
    Accordion: {
        group: 'Estrutura', file: 'Layout.tsx', css: ['extras.css', 'themes/teal/teal.css'], root: 'mk-acc',
        parts: ['mk-acc-item', 'mk-acc-h', 'mk-acc-hd', 'mk-acc-chev', 'mk-acc-panel'], states: ['is-open'], uses: ['Icon'], demo: 'sanfona',
    },
    Divider: {
        group: 'Estrutura', file: 'Layout.tsx', css: ['extras.css', 'themes/teal/teal.css'], root: 'mk-divider',
        variants: { vertical: { true: 'mk-divider-v' }, label: { true: 'mk-divider-l' } }, demo: 'sanfona',
    },
    Kbd: { group: 'Estrutura', file: 'Layout.tsx', css: ['react.css', 'extras.css'], root: 'mk-kbds', parts: ['mk-kbd'], demo: 'sanfona' },
    List: {
        group: 'Estrutura', file: 'Layout.tsx', css: ['extras.css', 'themes/teal/teal.css'], root: 'mk-list',
        variants: { bordered: { true: 'is-bordered' }, divided: { true: 'is-divided' } }, uses: ['ListItem'], demo: 'listas',
    },
    ListItem: {
        group: 'Estrutura', file: 'Layout.tsx', css: ['extras.css'], root: 'mk-list-item',
        parts: ['mk-list-row', 'mk-list-ico', 'mk-list-txt', 'mk-list-end'], states: ['is-sel'], uses: ['Icon'], demo: 'listas',
    },
    EmptyState: {
        group: 'Estrutura', file: 'Layout.tsx', css: ['extras.css'], root: 'mk-empty',
        parts: ['mk-empty-ico', 'mk-empty-actions'], variants: { compact: { true: 'is-compact' } }, uses: ['Icon'], demo: 'listas',
    },
    Timeline: {
        group: 'Estrutura', file: 'Layout.tsx', css: ['extras.css'], root: 'mk-tl',
        parts: ['mk-tl-item', 'mk-tl-dot', 'mk-tl-body', 'mk-tl-hd'],
        variants: { tone: { info: 'tone-info', success: 'tone-success', warning: 'tone-warning', danger: 'tone-danger', neutral: 'tone-neutral' } },
        uses: ['Icon'], demo: 'etapas',
    },
    Stepper: {
        group: 'Estrutura', file: 'Layout.tsx', css: ['extras.css', 'themes/teal/teal.css'], root: 'mk-steps',
        parts: ['mk-step', 'mk-step-in', 'mk-step-n', 'mk-step-txt'],
        variants: {
            vertical: { true: 'is-vertical' },
            state: { done: 'is-done', current: 'is-current', todo: 'is-todo', error: 'is-error' },
        },
        uses: ['Icon'], demo: 'etapas',
    },
    Tree: {
        group: 'Estrutura', file: 'Tree.tsx', css: ['extras.css', 'themes/teal/teal.css'], root: 'mk-tree',
        parts: ['mk-tree-item', 'mk-tree-row', 'mk-tree-tg', 'mk-tree-ico', 'mk-tree-lbl'], states: ['is-sel', 'is-disabled', 'is-leaf'],
        vars: { '--level': 'nível do nó (recuo), começa em 1' }, uses: ['Icon'], demo: 'arvore',
    },
    /* ---------------- Carregamento ---------------- */
    Spinner: {
        group: 'Carregamento', file: 'Status.tsx', css: ['extras.css', 'themes/teal/teal.css'], root: 'mk-spinner',
        parts: ['mk-spinner-c', 'mk-spinner-l'],
        variants: { size: { sm: 'is-sm', md: 'is-md', lg: 'is-lg' }, tone: { blue: 'tone-blue', accent: 'tone-accent', white: 'tone-white' } },
        demo: 'carregamento',
    },
    Skeleton: {
        group: 'Carregamento', file: 'Status.tsx', css: ['extras.css', 'themes/teal/teal.css'], root: 'mk-skel',
        parts: ['mk-skel-lines'], variants: { variant: { text: 'is-text', rect: 'is-rect', circle: 'is-circle' }, width: { custom: 'has-w' }, height: { custom: 'has-h' } },
        vars: { '--skel-w': 'largura', '--skel-h': 'altura' }, demo: 'carregamento',
    },
    Meter: {
        group: 'Carregamento', file: 'Status.tsx', css: ['extras.css', 'themes/teal/teal.css'], root: 'mk-meter',
        parts: ['mk-meter-hd', 'mk-meter-bar'],
        variants: { tone: { neutral: 'tone-neutral', ok: 'tone-ok', warn: 'tone-warn', bad: 'tone-bad' } },
        vars: { '--pct': 'posição do valor na faixa, em %' }, demo: 'carregamento',
    },
    /* ---------------- Layout ---------------- */
    Stack: {
        group: 'Layout', file: 'Stack.tsx', css: ['react.css'], root: 'mk-stack',
        variants: {
            direction: { column: '', row: 'is-row' },
            align: { start: 'is-align-start', center: 'is-align-center', end: 'is-align-end', stretch: 'is-align-stretch', baseline: 'is-align-baseline' },
            justify: { start: 'is-justify-start', center: 'is-justify-center', end: 'is-justify-end', between: 'is-justify-between' },
            wrap: { true: 'is-wrap' },
        },
        vars: { '--stack-gap': 'espaço entre os itens' }, demo: 'layout',
    },
    Grid: {
        group: 'Layout', file: 'Stack.tsx', css: ['react.css'], root: 'mk-grid',
        variants: { minItemWidth: { custom: 'is-auto' }, responsive: { false: 'is-fixed' } },
        vars: { '--grid-cols': 'número de colunas', '--grid-min': 'largura mínima da coluna automática', '--grid-gap': 'espaço entre as células' },
        demo: 'layout',
    },
    Container: {
        group: 'Layout', file: 'Stack.tsx', css: ['react.css'], root: 'mk-container',
        variants: { size: { sm: 'is-sm', md: 'is-md', lg: 'is-lg', xl: 'is-xl', full: 'is-full' } }, demo: 'layout',
    },
    AppShell: {
        group: 'Layout', file: 'AppShell.tsx', css: ['react.css'], root: 'mk-shell',
        parts: ['mk-shell-side', 'mk-shell-scrim', 'mk-shell-main', 'mk-shell-hd', 'mk-shell-menu', 'mk-shell-body'],
        states: ['is-open'], vars: { '--shell-side-w': 'largura do menu lateral' }, uses: ['Icon'], demo: 'app-shell',
    },
    SideNav: {
        group: 'Layout', file: 'AppShell.tsx', css: ['react.css'], root: 'mk-nav',
        parts: ['mk-nav-brand', 'mk-nav-list', 'mk-nav-group', 'mk-nav-title', 'mk-nav-item', 'mk-nav-label', 'mk-nav-badge', 'mk-nav-foot'],
        states: ['is-on'], uses: ['Icon'], demo: 'app-shell',
    },
};

/**
 * Mapa dos componentes React do Arte de Programar UI Kit.
 *
 * Cada componente público está aqui com as classes CSS que aplica, as variações (prop → valor → classe),
 * os estados e as variáveis CSS de dado que passa. É o ponto de partida para customizar um componente:
 * um tema (como o Escuro, em `src/themes/escuro/escuro.css`) sobrescreve essas classes e os tokens de `kit.css`.
 *
 * Regras que o kit segue (conferidas por `npm run check:map`):
 * - o componente não tem estilo fixo: aparência só por classe e token; `style` só leva variáveis de dado (`--x`);
 * - toda classe listada aqui existe no CSS do kit;
 * - toda classe que o componente aplica está listada aqui;
 * - todo componente exportado por `src/index.ts` está aqui e aparece no demo.
 */
export type ComponentGroup = 'Base' | 'Formulários' | 'Campos especiais' | 'Campos nativos' | 'Seleção' | 'Feedback' | 'Cards' | 'Navegação' | 'Dados' | 'Sobreposição' | 'Estrutura' | 'Carregamento' | 'Layout';
export interface ComponentMapEntry {
    group: ComponentGroup;
    /** Arquivo do componente, a partir de `src/components/`. */
    file: string;
    /** Arquivos CSS (a partir de `src/`) com as regras do componente. */
    css: string[];
    /** Classe do elemento raiz. */
    root: string;
    /** Classes dos elementos internos. */
    parts?: string[];
    /** Variações: prop → valor → classe. Valor sem classe própria usa `''`. */
    variants?: Record<string, Record<string, string>>;
    /** Classes de estado (erro, aberto, selecionado, desabilitado...). */
    states?: string[];
    /** Variáveis CSS de dado que o componente define no `style` (o CSS decide como usar). */
    vars?: Record<string, string>;
    /** Outros componentes do kit que este usa por dentro. */
    uses?: string[];
    /** Seção do demo onde aparece (`#/id`). */
    demo: string;
}
export declare const COMPONENT_MAP: {
    Icon: {
        group: "Base";
        file: string;
        css: string[];
        root: string;
        variants: {
            filled: {
                true: string;
            };
        };
        demo: string;
    };
    Button: {
        group: "Base";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            variant: {
                primary: string;
                accent: string;
                yellow: string;
                gold: string;
                secondary: string;
                outline: string;
                ghost: string;
                danger: string;
                success: string;
            };
            size: {
                sm: string;
                md: string;
                lg: string;
            };
            iconOnly: {
                true: string;
            };
            block: {
                true: string;
            };
        };
        uses: string[];
        demo: string;
    };
    FieldShell: {
        group: "Formulários";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        states: string[];
        demo: string;
    };
    Input: {
        group: "Formulários";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        states: string[];
        uses: string[];
        demo: string;
    };
    Select: {
        group: "Formulários";
        file: string;
        css: string[];
        root: string;
        uses: string[];
        demo: string;
    };
    Textarea: {
        group: "Formulários";
        file: string;
        css: string[];
        root: string;
        uses: string[];
        demo: string;
    };
    Checkbox: {
        group: "Formulários";
        file: string;
        css: string[];
        root: string;
        demo: string;
    };
    Radio: {
        group: "Formulários";
        file: string;
        css: string[];
        root: string;
        demo: string;
    };
    RadioGroup: {
        group: "Formulários";
        file: string;
        css: string[];
        root: string;
        variants: {
            direction: {
                row: string;
                column: string;
            };
        };
        uses: string[];
        demo: string;
    };
    Switch: {
        group: "Formulários";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        demo: string;
    };
    Segmented: {
        group: "Formulários";
        file: string;
        css: string[];
        root: string;
        states: string[];
        demo: string;
    };
    Slider: {
        group: "Formulários";
        file: string;
        css: string[];
        root: string;
        vars: {
            '--v': string;
        };
        demo: string;
    };
    DateTimeInput: {
        group: "Campos especiais";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            size: {
                sm: string;
                md: string;
                lg: string;
            };
            buttons: {
                0: string;
                1: string;
                2: string;
            };
        };
        states: string[];
        uses: string[];
        demo: string;
    };
    Calendar: {
        group: "Campos especiais";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            mode: {
                date: string;
                month: string;
                range: string;
                time: string;
                datetime: string;
            };
            months: {
                1: string;
                2: string;
            };
            seconds: {
                true: string;
            };
        };
        states: string[];
        uses: string[];
        demo: string;
    };
    MoneyInput: {
        group: "Campos especiais";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            size: {
                sm: string;
                md: string;
                lg: string;
            };
            currencies: {
                true: string;
            };
            rate: {
                true: string;
            };
        };
        states: string[];
        uses: string[];
        demo: string;
    };
    RateDialog: {
        group: "Campos especiais";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            rateDate: {
                false: string;
            };
        };
        states: string[];
        uses: string[];
        demo: string;
    };
    NumberInput: {
        group: "Campos especiais";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            size: {
                sm: string;
                md: string;
                lg: string;
            };
            suffix: {
                true: string;
            };
        };
        states: string[];
        vars: {
            '--suffix-len': string;
        };
        uses: string[];
        demo: string;
    };
    PasswordInput: {
        group: "Campos nativos";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            strength: {
                0: string;
                1: string;
                2: string;
                3: string;
                4: string;
            };
            adornos: {
                1: string;
            };
        };
        states: string[];
        uses: string[];
        demo: string;
    };
    SearchInput: {
        group: "Campos nativos";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            adornos: {
                1: string;
            };
        };
        uses: string[];
        demo: string;
    };
    ColorInput: {
        group: "Campos nativos";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        states: string[];
        vars: {
            '--swatch': string;
        };
        uses: string[];
        demo: string;
    };
    FileUpload: {
        group: "Campos nativos";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        states: string[];
        uses: string[];
        demo: string;
    };
    Fieldset: {
        group: "Campos nativos";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        demo: string;
    };
    Combobox: {
        group: "Seleção";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        states: string[];
        vars: {
            '--anchor-w': string;
        };
        uses: string[];
        demo: string;
    };
    TagInput: {
        group: "Seleção";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        states: string[];
        uses: string[];
        demo: string;
    };
    Rating: {
        group: "Seleção";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            size: {
                sm: string;
                md: string;
                lg: string;
            };
            readOnly: {
                true: string;
            };
        };
        states: string[];
        vars: {
            '--fill': string;
        };
        uses: string[];
        demo: string;
    };
    Alert: {
        group: "Feedback";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            tone: {
                success: string;
                info: string;
                warning: string;
                danger: string;
            };
        };
        uses: string[];
        demo: string;
    };
    Badge: {
        group: "Feedback";
        file: string;
        css: string[];
        root: string;
        variants: {
            tone: {
                success: string;
                info: string;
                warning: string;
                danger: string;
                accent: string;
                yellow: string;
                neutral: string;
                gold: string;
            };
            noDot: {
                true: string;
            };
        };
        uses: string[];
        demo: string;
    };
    Chip: {
        group: "Feedback";
        file: string;
        css: string[];
        root: string;
        states: string[];
        demo: string;
    };
    Progress: {
        group: "Feedback";
        file: string;
        css: string[];
        root: string;
        variants: {
            tone: {
                blue: string;
                accent: string;
                success: string;
            };
            size: {
                md: string;
                lg: string;
            };
        };
        vars: {
            '--w': string;
        };
        demo: string;
    };
    Toast: {
        group: "Feedback";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            tone: {
                success: string;
                danger: string;
                info: string;
                warning: string;
            };
        };
        uses: string[];
        demo: string;
    };
    ToastProvider: {
        group: "Feedback";
        file: string;
        css: string[];
        root: string;
        uses: string[];
        demo: string;
    };
    Card: {
        group: "Cards";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            soft: {
                true: string;
            };
        };
        demo: string;
    };
    Stat: {
        group: "Cards";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            tone: {
                blue: string;
                accent: string;
                yellow: string;
                success: string;
                warning: string;
            };
            trend: {
                up: string;
                down: string;
            };
        };
        uses: string[];
        demo: string;
    };
    Avatar: {
        group: "Cards";
        file: string;
        css: string[];
        root: string;
        variants: {
            tone: {
                blue: string;
                accent: string;
                strong: string;
                soft: string;
            };
            size: {
                custom: string;
            };
        };
        vars: {
            '--avatar-size': string;
        };
        demo: string;
    };
    AvatarGroup: {
        group: "Cards";
        file: string;
        css: string[];
        root: string;
        uses: string[];
        demo: string;
    };
    Bars: {
        group: "Cards";
        file: string;
        css: string[];
        root: string;
        states: string[];
        vars: {
            '--bars-h': string;
            '--h': string;
        };
        demo: string;
    };
    Tabs: {
        group: "Navegação";
        file: string;
        css: string[];
        root: string;
        demo: string;
    };
    Breadcrumbs: {
        group: "Navegação";
        file: string;
        css: string[];
        root: string;
        demo: string;
    };
    Pagination: {
        group: "Navegação";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        demo: string;
    };
    Table: {
        group: "Dados";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            align: {
                left: string;
                center: string;
                right: string;
            };
            width: {
                custom: string;
            };
        };
        vars: {
            '--col-w': string;
        };
        demo: string;
    };
    DataGrid: {
        group: "Dados";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            density: {
                sm: string;
                md: string;
                lg: string;
            };
            tone: {
                success: string;
                warning: string;
                danger: string;
                info: string;
                neutral: string;
            };
            columnType: {
                text: string;
                id: string;
                number: string;
                date: string;
                status: string;
            };
            headerType: {
                text: string;
                id: string;
                number: string;
                date: string;
                status: string;
            };
            editor: {
                text: string;
                number: string;
                date: string;
                select: string;
            };
            cards: {
                true: string;
            };
            maxHeight: {
                custom: string;
            };
            sticky: {
                true: string;
            };
            striped: {
                true: string;
            };
        };
        states: string[];
        vars: {
            '--dg-max-h': string;
            '--col-w': string;
            '--depth': string;
            '--skel-w': string;
        };
        uses: string[];
        demo: string;
    };
    Modal: {
        group: "Sobreposição";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            tone: {
                danger: string;
                warning: string;
                success: string;
                info: string;
            };
        };
        uses: string[];
        demo: string;
    };
    Tooltip: {
        group: "Sobreposição";
        file: string;
        css: string[];
        root: string;
        states: string[];
        demo: string;
    };
    ConfirmProvider: {
        group: "Sobreposição";
        file: string;
        css: string[];
        root: string;
        uses: string[];
        demo: string;
    };
    Drawer: {
        group: "Sobreposição";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            side: {
                left: string;
                right: string;
                bottom: string;
            };
        };
        vars: {
            '--drawer-size': string;
        };
        uses: string[];
        demo: string;
    };
    Dropdown: {
        group: "Sobreposição";
        file: string;
        css: string[];
        root: string;
        uses: string[];
        demo: string;
    };
    Popover: {
        group: "Sobreposição";
        file: string;
        css: string[];
        root: string;
        vars: {
            '--pop-top': string;
            '--pop-left': string;
        };
        demo: string;
    };
    Menu: {
        group: "Sobreposição";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        states: string[];
        uses: string[];
        demo: string;
    };
    SidePanel: {
        group: "Sobreposição";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        vars: {
            '--panel-w': string;
        };
        uses: string[];
        demo: string;
    };
    Accordion: {
        group: "Estrutura";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        states: string[];
        uses: string[];
        demo: string;
    };
    Divider: {
        group: "Estrutura";
        file: string;
        css: string[];
        root: string;
        variants: {
            vertical: {
                true: string;
            };
            label: {
                true: string;
            };
        };
        demo: string;
    };
    Kbd: {
        group: "Estrutura";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        demo: string;
    };
    List: {
        group: "Estrutura";
        file: string;
        css: string[];
        root: string;
        variants: {
            bordered: {
                true: string;
            };
            divided: {
                true: string;
            };
        };
        uses: string[];
        demo: string;
    };
    ListItem: {
        group: "Estrutura";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        states: string[];
        uses: string[];
        demo: string;
    };
    EmptyState: {
        group: "Estrutura";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            compact: {
                true: string;
            };
        };
        uses: string[];
        demo: string;
    };
    Timeline: {
        group: "Estrutura";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            tone: {
                info: string;
                success: string;
                warning: string;
                danger: string;
                neutral: string;
            };
        };
        uses: string[];
        demo: string;
    };
    Stepper: {
        group: "Estrutura";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            vertical: {
                true: string;
            };
            state: {
                done: string;
                current: string;
                todo: string;
                error: string;
            };
        };
        uses: string[];
        demo: string;
    };
    Tree: {
        group: "Estrutura";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        states: string[];
        vars: {
            '--level': string;
        };
        uses: string[];
        demo: string;
    };
    Spinner: {
        group: "Carregamento";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            size: {
                sm: string;
                md: string;
                lg: string;
            };
            tone: {
                blue: string;
                accent: string;
                white: string;
            };
        };
        demo: string;
    };
    Skeleton: {
        group: "Carregamento";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            variant: {
                text: string;
                rect: string;
                circle: string;
            };
            width: {
                custom: string;
            };
            height: {
                custom: string;
            };
        };
        vars: {
            '--skel-w': string;
            '--skel-h': string;
        };
        demo: string;
    };
    Meter: {
        group: "Carregamento";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        variants: {
            tone: {
                neutral: string;
                ok: string;
                warn: string;
                bad: string;
            };
        };
        vars: {
            '--pct': string;
        };
        demo: string;
    };
    Stack: {
        group: "Layout";
        file: string;
        css: string[];
        root: string;
        variants: {
            direction: {
                column: string;
                row: string;
            };
            align: {
                start: string;
                center: string;
                end: string;
                stretch: string;
                baseline: string;
            };
            justify: {
                start: string;
                center: string;
                end: string;
                between: string;
            };
            wrap: {
                true: string;
            };
        };
        vars: {
            '--stack-gap': string;
        };
        demo: string;
    };
    Grid: {
        group: "Layout";
        file: string;
        css: string[];
        root: string;
        variants: {
            minItemWidth: {
                custom: string;
            };
            responsive: {
                false: string;
            };
        };
        vars: {
            '--grid-cols': string;
            '--grid-min': string;
            '--grid-gap': string;
        };
        demo: string;
    };
    Container: {
        group: "Layout";
        file: string;
        css: string[];
        root: string;
        variants: {
            size: {
                sm: string;
                md: string;
                lg: string;
                xl: string;
                full: string;
            };
        };
        demo: string;
    };
    AppShell: {
        group: "Layout";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        states: string[];
        vars: {
            '--shell-side-w': string;
        };
        uses: string[];
        demo: string;
    };
    SideNav: {
        group: "Layout";
        file: string;
        css: string[];
        root: string;
        parts: string[];
        states: string[];
        uses: string[];
        demo: string;
    };
};
export type MappedComponent = keyof typeof COMPONENT_MAP;

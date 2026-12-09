import type { ReactNode } from 'react';
import type { IconName } from '../Icon';
export type DataGridTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';
export type DataGridDensity = 'sm' | 'md' | 'lg';
export type DataGridColumnType = 'text' | 'id' | 'number' | 'date' | 'status';
export type DataGridAgg = 'sum' | 'avg' | 'min' | 'max' | 'count';
export interface DataGridStatus {
    tone: DataGridTone;
    label: string;
    icon?: IconName;
}
export interface DataGridColumn<T> {
    /** Identificador único da coluna (e chave do registro, se `value` não for dado). */
    key: string;
    /** Texto do cabeçalho. */
    header: string;
    /** Nome por extenso, usado na busca, no filtro e no painel de colunas quando o cabeçalho é abreviado. */
    fullName?: string;
    /** Define alinhamento, ordenação e tipo de filtro. Padrão `text`. */
    type?: DataGridColumnType;
    /** Valor cru (para ordenar, filtrar e somar). Padrão: `row[key]`. */
    value?: (row: T) => unknown;
    /** Texto exibido. Padrão: número e data em pt-BR, demais como vieram. */
    format?: (value: unknown, row: T) => string;
    /** Conteúdo customizado da célula (o texto de `format` continua valendo para busca e filtro). */
    render?: (row: T) => ReactNode;
    /** Coluna de situação: devolve tom + rótulo do selo. Implica `type: 'status'`. */
    status?: (row: T) => DataGridStatus | null;
    /** Padrão true. */
    sortable?: boolean;
    /** Filtro estruturado no cabeçalho. Padrão true (false em colunas `id`). */
    filterable?: boolean;
    /** Entra na busca da barra. Padrão true. */
    searchable?: boolean;
    /** Pode ser usada para agrupar. Padrão true (false em colunas `id` e numéricas). */
    groupable?: boolean;
    /** Começa oculta (o usuário mostra pelo painel de colunas). */
    defaultHidden?: boolean;
    /** Totalizador do rodapé e das linhas de grupo. Numéricas sem valor definido somam. */
    agg?: DataGridAgg | false;
    /** Largura mínima da coluna, ex.: 120 ou '12rem'. */
    width?: number | string;
    /** Célula editável na própria grade (exige `onCellEdit` na grade). Pode depender da linha. */
    editable?: boolean | ((row: T) => boolean);
    /** Campo de edição. Padrão: `number` em coluna numérica, `date` em data, `select` se houver `options`, senão `text`. */
    editor?: DataGridEditor;
    /** Opções do editor `select`. */
    options?: Array<{
        value: string;
        label: string;
    }>;
    /** Validação antes de salvar: devolva a mensagem de erro, ou nada se estiver certo. */
    validate?: (value: unknown, row: T) => string | null | undefined;
    /**
     * Campo sempre visível na célula (texto, número, data ou lista), sem clicar para abrir.
     * As mudanças ficam pendentes e a barra "alterações não salvas" grava tudo junto
     * (exige `onBatchSave` na grade). Pode depender da linha.
     */
    inline?: boolean | ((row: T) => boolean);
    /** Conteúdo da célula desta coluna na linha de totais (ex.: "30 produtos"). Recebe as linhas filtradas. */
    footer?: (rows: T[]) => ReactNode;
}
export type DataGridEditor = 'text' | 'number' | 'date' | 'select';
/** Pedido de gravação de uma célula editada. */
export interface DataGridCellEdit<T> {
    row: T;
    /** `key` da coluna. */
    key: string;
    /** Valor novo já convertido: número, 'AAAA-MM-DD[THH:MM]' ou texto. */
    value: unknown;
    previous: unknown;
}
export type DataGridFilter = {
    kind: 'values';
    values: string[];
} | {
    kind: 'number';
    op: NumberOp;
    a: number;
    b?: number;
} | {
    kind: 'date';
    op: DateOp;
    a: string;
    b?: string;
};
export type NumberOp = 'eq' | 'ne' | 'gt' | 'ge' | 'lt' | 'le' | 'between';
export type DateOp = 'on' | 'before' | 'after' | 'between';
export interface DataGridSort {
    key: string;
    dir: 'asc' | 'desc';
}
export interface DataGridRowAction {
    key: string;
    label: string;
    icon: IconName;
    destructive?: boolean;
    /** Ação indisponível nesta linha: o motivo aparece na dica e o clique é bloqueado. */
    disabledReason?: string;
}
export interface DataGridBulkAction {
    key: string;
    label: string;
    icon?: IconName;
    destructive?: boolean;
}
export interface DataGridLegendItem {
    tone: DataGridTone;
    label: string;
    icon?: IconName;
}
export interface DataGridColumnState {
    /** Ordem das colunas visíveis. */
    visible: string[];
    /** Colunas ocultas. */
    hidden: string[];
    /** Colunas de agrupamento, em ordem de nível. */
    groupBy: string[];
}

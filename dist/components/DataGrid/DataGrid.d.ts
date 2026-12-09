import { type ReactNode } from 'react';
import type { DataGridBulkAction, DataGridCellEdit, DataGridColumn, DataGridDensity, DataGridLegendItem, DataGridRowAction, DataGridSort, DataGridTone } from './types';
export type ExportFormat = 'csv' | 'pdf' | 'xlsx';
export interface DataGridProps<T> {
    rows: T[];
    columns: DataGridColumn<T>[];
    rowId: (row: T) => string;
    /** Nome da linha para leitores de tela e títulos ("Selecionar ABC-1D23"). Padrão: 1ª coluna `id`, senão a 1ª visível. */
    rowLabel?: (row: T) => string;
    /** Nome do conjunto, para rótulos acessíveis. Padrão "Registros". */
    label?: string;
    density?: DataGridDensity;
    striped?: boolean;
    /** Cor da linha por situação (some com `striped`). */
    rowTone?: (row: T) => DataGridTone | null;
    legend?: DataGridLegendItem[];
    /** Altura máxima da área rolável; com ela o cabeçalho fica fixo ao rolar. */
    maxHeight?: number | string;
    /** Seleção por caixa + barra de ações em massa. */
    selection?: {
        selectedIds: string[];
        onChange: (ids: string[]) => void;
    };
    bulkActions?: DataGridBulkAction[];
    onBulkAction?: (key: string, rows: T[]) => void;
    /** Ações por linha: as 2 primeiras viram botões; as demais ficam no menu "Mais ações". */
    rowActions?: (row: T) => DataGridRowAction[];
    onRowAction?: (key: string, row: T) => void;
    /** Onde fica a coluna de ações: no fim (padrão) ou junto das colunas de comando, no início. */
    actionsColumn?: 'start' | 'end';
    /** Coluna Situação (Ativo/Inativo) com confirmação para inativar. */
    activeToggle?: {
        isActive: (row: T) => boolean;
        onChange: (rows: T[], active: boolean) => void;
        /** Ex.: { singular: 'produto', plural: 'produtos' }. */
        noun?: {
            singular: string;
            plural: string;
        };
        /** Cabeçalho da coluna. Padrão "Situação". */
        header?: string;
    };
    /**
     * Grava uma célula editada (colunas com `editable`). Devolva uma mensagem para recusar o valor:
     * o campo continua aberto com o erro. Pode ser assíncrona (o campo mostra "salvando").
     * A grade não altera `rows`: atualize os dados e passe de novo.
     */
    onCellEdit?: (e: DataGridCellEdit<T>) => void | string | null | Promise<void | string | null>;
    /** Liga ou desliga a edição de células sem mexer nas colunas. Padrão true. */
    editable?: boolean;
    /**
     * Grava de uma vez as mudanças dos campos sempre visíveis (colunas com `inline`).
     * Devolva uma mensagem para recusar: as mudanças continuam pendentes e a mensagem
     * aparece na barra. Pode ser assíncrona. A grade não altera `rows`.
     */
    onBatchSave?: (changes: DataGridCellEdit<T>[]) => void | string | null | Promise<void | string | null>;
    /** Linha de totais no rodapé (sobre as linhas filtradas, de todas as páginas). */
    totals?: boolean;
    totalsLabel?: string;
    /** Clique ou Enter na linha abre o painel de detalhe. Padrão true. */
    detail?: boolean;
    renderDetail?: (row: T) => ReactNode;
    detailTitle?: (row: T) => string;
    pageSizes?: number[];
    defaultPageSize?: number;
    defaultSort?: DataGridSort;
    /** Barra de ferramentas (busca, filtros, colunas). Padrão true. */
    toolbar?: boolean;
    searchPlaceholder?: string;
    onImport?: () => void;
    /** Rótulo do botão de importar. Padrão "Importar planilha". */
    importLabel?: string;
    onDownloadTemplate?: () => void;
    onExport?: (format: ExportFormat, rows: T[], columns: DataGridColumn<T>[]) => void;
    /** Guarda a configuração de colunas no navegador com esta chave. */
    storageKey?: string;
    /** Cards no lugar da tabela em telas de até 768px. Padrão true. */
    cards?: boolean;
    loading?: boolean;
    loadingRows?: number;
    error?: string | null;
    onRetry?: () => void;
    emptyTitle?: string;
    emptyDescription?: string;
    className?: string;
}
/**
 * Grade de dados completa do kit: busca por coluna, filtros estruturados, ordenação,
 * agrupamento por arraste, configuração de colunas, seleção com ações em massa,
 * situação Ativo/Inativo, ações por linha, totais, paginação, detalhe e cards no celular.
 * Os dados ficam no cliente: passe todas as linhas em `rows`.
 */
export declare function DataGrid<T>(props: DataGridProps<T>): import("react").JSX.Element;
/** Gera CSV (separador `;`, pt-BR) com o texto exibido das colunas. Útil para `onExport`. */
export declare function toCsv<T>(rows: T[], columns: DataGridColumn<T>[]): string;

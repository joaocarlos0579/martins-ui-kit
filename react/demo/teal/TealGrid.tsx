import { useMemo, useState } from 'react';
import {
  DataGrid, toCsv, useToast,
  type DataGridCellEdit, type DataGridColumn, type DataGridDensity, type DataGridLegendItem, type DataGridStatus,
  type DataGridTone, type ExportFormat,
} from '../../src';
import type { Produto } from './types';
import { PRODUTOS } from './produtos';

/** Propriedades que o painel do playground liga e desliga. */
export interface GridProps {
  selection: boolean;
  toggle: boolean;
  actions: boolean;
  editable: boolean;
  tint: boolean;
  stripes: boolean;
  totals: boolean;
  density: DataGridDensity;
}

export const DEFAULT_PROPS: GridProps = {
  selection: true, toggle: true, actions: true,
  editable: false, tint: false, stripes: false, totals: true,
  density: 'sm',
};

const SITUACAO: Record<string, DataGridStatus> = {
  'Em estoque': { tone: 'success', label: 'Em estoque', icon: 'checkc' },
  Acabando: { tone: 'warning', label: 'Acabando', icon: 'alert' },
  'Em falta': { tone: 'danger', label: 'Em falta', icon: 'ban' },
  Inativo: { tone: 'neutral', label: 'Inativo', icon: 'minusc' },
};

const LEGENDA: DataGridLegendItem[] = Object.values(SITUACAO);

const LOJAS = [
  { value: '', label: 'Selecione' },
  { value: 'Mercado do Bairro', label: 'Mercado do Bairro' },
  { value: 'Hortifruti Verde', label: 'Hortifruti Verde' },
  { value: 'Padaria Central', label: 'Padaria Central' },
  { value: 'Atacado Econômico', label: 'Atacado Econômico' },
];

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

const COLUNAS: DataGridColumn<Produto>[] = [
  { key: 'codigo', header: 'Código', type: 'id', groupable: false },
  { key: 'categoria', header: 'Categoria' },
  { key: 'nome', header: 'Produto', sortable: false },
  { key: 'quantidade', header: 'Qtd.', fullName: 'Quantidade', type: 'number', agg: 'sum' },
  { key: 'validade', header: 'Validade', type: 'date' },
  {
    key: 'situacao', header: 'Situação', sortable: false,
    status: (v) => SITUACAO[v.situacao] ?? { tone: 'neutral', label: v.situacao },
    footer: (rows) => `${rows.length} ${rows.length === 1 ? 'produto' : 'produtos'}`,
  },
  {
    key: 'marca', header: 'Marca', sortable: false, searchable: false, editable: true,
    validate: (v) => (v == null ? 'Informe a marca.' : null),
  },
  { key: 'loja', header: 'Onde comprar', sortable: false, searchable: false, inline: true, options: LOJAS },
  {
    key: 'codigoBarras', header: 'Cód. de barras', fullName: 'Código de barras', sortable: false, searchable: false, inline: true,
    validate: (v) => (v != null && !/^\d+$/.test(String(v)) ? 'Use só números.' : null),
  },
  { key: 'preco', header: 'Preço', type: 'number', agg: false, sortable: false, searchable: false, format: (v) => brl.format(Number(v)) },
];

const TONS: Record<string, DataGridTone> = { 'Em estoque': 'success', Acabando: 'warning', 'Em falta': 'danger' };

function baixar(nome: string, conteudo: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** A grade do playground: despensa de uma casa, com 30 produtos de exemplo. */
export function TealGrid({ p }: { p: GridProps }) {
  const toast = useToast();
  const [rows, setRows] = useState<Produto[]>(PRODUTOS);
  const [sel, setSel] = useState<string[]>([]);

  const columns = useMemo(() => COLUNAS, []);
  const nome = (v: Produto) => v.nome;
  const update = (codigos: string[], fn: (v: Produto) => Produto) =>
    setRows((rs) => rs.map((v) => (codigos.includes(v.codigo) ? fn(v) : v)));

  function onRowAction(key: string, v: Produto) {
    if (key === 'remove') {
      setRows((rs) => rs.filter((x) => x.codigo !== v.codigo));
      setSel((s) => s.filter((x) => x !== v.codigo));
      toast({ tone: 'success', children: `${nome(v)} removido.` });
    } else if (key === 'duplicate') {
      toast({ children: `Duplicar ${nome(v)}: abre um cadastro novo com os dados deste produto.` });
    } else {
      toast({ children: `Editar ${nome(v)}: abre o cadastro do produto.` });
    }
  }

  function onBulkAction(key: string, sel: Produto[]) {
    if (key === 'remove') {
      const codigos = sel.map((v) => v.codigo);
      setRows((rs) => rs.filter((x) => !codigos.includes(x.codigo)));
      setSel([]);
      toast({ tone: 'success', children: `${codigos.length} ${codigos.length === 1 ? 'produto excluído' : 'produtos excluídos'}.` });
    } else {
      toast({ children: `Editar em lote: ${sel.length} ${sel.length === 1 ? 'produto' : 'produtos'}.` });
    }
  }

  function onCellEdit(e: DataGridCellEdit<Produto>) {
    update([e.row.codigo], (v) => ({ ...v, [e.key]: e.value as string }));
    toast({ tone: 'success', children: `${nome(e.row)}: marca alterada.` });
  }

  function onBatchSave(changes: DataGridCellEdit<Produto>[]) {
    // O mesmo código de barras não pode estar em dois produtos.
    const novo = new Map(rows.map((v) => [v.codigo, { ...v }]));
    for (const c of changes) {
      const v = novo.get(c.row.codigo);
      if (v) (v as unknown as Record<string, unknown>)[c.key] = c.value ?? '';
    }
    const usados = new Map<string, string>();
    for (const v of novo.values()) {
      if (!v.codigoBarras) continue;
      const outro = usados.get(v.codigoBarras);
      if (outro) return `O código de barras ${v.codigoBarras} está em ${outro} e em ${v.nome}.`;
      usados.set(v.codigoBarras, v.nome);
    }
    setRows(rows.map((v) => novo.get(v.codigo)!));
    toast({ tone: 'success', children: `${changes.length} ${changes.length === 1 ? 'alteração salva' : 'alterações salvas'}.` });
    return null;
  }

  function onExport(f: ExportFormat, rs: Produto[], cols: DataGridColumn<Produto>[]) {
    if (f === 'csv') baixar('despensa.csv', toCsv(rs, cols), 'text/csv;charset=utf-8');
    else toast({ children: `Exportar para ${f === 'pdf' ? 'PDF' : 'Excel'}: ${rs.length} produtos.` });
  }

  return (
    <DataGrid<Produto>
      label="Despensa"
      rows={rows}
      columns={columns}
      rowId={(v) => v.codigo}
      rowLabel={nome}
      density={p.density}
      striped={p.stripes}
      rowTone={p.tint ? (v) => TONS[v.situacao] ?? null : undefined}
      legend={p.tint ? LEGENDA : undefined}
      selection={p.selection ? { selectedIds: sel, onChange: setSel } : undefined}
      bulkActions={[
        { key: 'edit', label: 'Editar em lote', icon: 'edit' },
        { key: 'remove', label: 'Excluir', icon: 'trash', destructive: true },
      ]}
      onBulkAction={onBulkAction}
      activeToggle={p.toggle ? {
        header: 'Ativo',
        noun: { singular: 'produto', plural: 'produtos' },
        isActive: (v) => v.situacao !== 'Inativo',
        onChange: (rs, on) => update(rs.map((v) => v.codigo), (v) => (on
          ? { ...v, situacao: v.situacaoAnterior ?? 'Em estoque', situacaoAnterior: undefined }
          : v.situacao === 'Inativo' ? v : { ...v, situacao: 'Inativo', situacaoAnterior: v.situacao })),
      } : undefined}
      rowActions={p.actions ? (v) => [
        { key: 'edit', label: 'Editar', icon: 'edit' },
        { key: 'remove', label: 'Remover', icon: 'trash', destructive: true, disabledReason: v.bloqueioRemover },
        { key: 'duplicate', label: 'Duplicar', icon: 'copy' },
      ] : undefined}
      actionsColumn="start"
      onRowAction={onRowAction}
      onCellEdit={onCellEdit}
      editable={p.editable}
      onBatchSave={onBatchSave}
      totals={p.totals}
      detailTitle={(v) => v.nome}
      pageSizes={[10, 20, 50, 100]}
      defaultPageSize={100}
      defaultSort={{ key: 'codigo', dir: 'asc' }}
      importLabel="Importar planilha"
      onImport={() => toast({ children: 'Importar planilha: escolha o arquivo preenchido no modelo.' })}
      onDownloadTemplate={() => baixar('modelo-despensa.csv', toCsv([], columns), 'text/csv;charset=utf-8')}
      onExport={onExport}
      storageKey="teal-despensa"
    />
  );
}

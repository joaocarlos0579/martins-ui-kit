import { useMemo, useState } from 'react';
import {
  Badge, Button, Checkbox, DataGrid, Segmented, toCsv, useToast,
  type DataGridColumn, type DataGridDensity, type DataGridStatus, type ExportFormat,
} from '../src';

/* ---------- dados de exemplo: a estante de livros da casa ---------- */

type Situacao = 'lido' | 'lendo' | 'quero';
interface Livro {
  codigo: string; titulo: string; autor: string; genero: string; paginas: number; inicio: string;
  situacao: Situacao; ativo: boolean; estante: string; posicao: string; nota: string; isbn: string;
}

const ACERVO: Array<[string, string, string, number]> = [
  ['Dom Casmurro', 'Machado de Assis', 'Romance', 256],
  ['Memórias Póstumas de Brás Cubas', 'Machado de Assis', 'Romance', 240],
  ['Quincas Borba', 'Machado de Assis', 'Romance', 304],
  ['Helena', 'Machado de Assis', 'Romance', 208],
  ['O Alienista', 'Machado de Assis', 'Novela', 96],
  ['O Cortiço', 'Aluísio Azevedo', 'Romance', 272],
  ['Iracema', 'José de Alencar', 'Romance', 144],
  ['O Guarani', 'José de Alencar', 'Romance', 432],
  ['Senhora', 'José de Alencar', 'Romance', 256],
  ['Lucíola', 'José de Alencar', 'Romance', 176],
  ['Triste Fim de Policarpo Quaresma', 'Lima Barreto', 'Romance', 288],
  ['Os Sertões', 'Euclides da Cunha', 'Ensaio', 640],
  ['A Moreninha', 'Joaquim Manuel de Macedo', 'Romance', 192],
  ['O Ateneu', 'Raul Pompeia', 'Romance', 248],
  ['Noite na Taverna', 'Álvares de Azevedo', 'Contos', 112],
  ['Espumas Flutuantes', 'Castro Alves', 'Poesia', 160],
  ['Marília de Dirceu', 'Tomás Antônio Gonzaga', 'Poesia', 184],
  ['Inocência', 'Visconde de Taunay', 'Romance', 224],
  ['Til', 'José de Alencar', 'Romance', 320],
  ['Esaú e Jacó', 'Machado de Assis', 'Romance', 288],
  ['Contos Fluminenses', 'Machado de Assis', 'Contos', 232],
  ['Clara dos Anjos', 'Lima Barreto', 'Romance', 200],
  ['O Mulato', 'Aluísio Azevedo', 'Romance', 368],
  ['A Escrava Isaura', 'Bernardo Guimarães', 'Romance', 216],
  ['Urupês', 'Monteiro Lobato', 'Contos', 176],
  ['Recordações do Escrivão Isaías Caminha', 'Lima Barreto', 'Romance', 264],
  ['Memórias de um Sargento de Milícias', 'Manuel Antônio de Almeida', 'Romance', 208],
  ['Broquéis', 'Cruz e Sousa', 'Poesia', 128],
  ['Eu', 'Augusto dos Anjos', 'Poesia', 144],
  ['O Seminarista', 'Bernardo Guimarães', 'Romance', 192],
];
const ESTANTES = ['Sala', 'Quarto', 'Escritório', ''];

function gerarEstante(): Livro[] {
  return ACERVO.map(([titulo, autor, genero, paginas], i) => {
    const situacao: Situacao = i % 4 === 1 ? 'lendo' : i % 5 === 3 ? 'quero' : 'lido';
    const d = new Date(2025, (i * 5) % 12, 1 + ((i * 11) % 27), 19 + (i % 4), (i * 17) % 60);
    const estante = ESTANTES[i % ESTANTES.length];
    return {
      codigo: `LV-${String(i + 1).padStart(3, '0')}`,
      titulo, autor, genero, paginas,
      inicio: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
      situacao,
      ativo: i % 11 !== 4,
      estante,
      posicao: estante ? String(1 + Math.floor(i / 4)) : '',
      nota: situacao === 'lido' ? String(3 + (i % 3)) : '',
      isbn: `978-85-${String(10000 + i * 731).slice(0, 5)}-${String((i * 37) % 100).padStart(2, '0')}-${i % 10}`,
    };
  });
}

const SITUACAO: Record<Situacao, DataGridStatus> = {
  lido: { tone: 'success', label: 'Lido', icon: 'checkc' },
  lendo: { tone: 'warning', label: 'Lendo', icon: 'clock' },
  quero: { tone: 'info', label: 'Quero ler', icon: 'star' },
};

const COLUNAS: DataGridColumn<Livro>[] = [
  { key: 'codigo', header: 'Código', type: 'id', groupable: false },
  { key: 'titulo', header: 'Título', editable: true, validate: (v) => (v ? null : 'Informe o título.') },
  { key: 'autor', header: 'Autor' },
  { key: 'genero', header: 'Gênero' },
  {
    key: 'paginas', header: 'Páginas', type: 'number', agg: 'sum', editable: true,
    validate: (v, row) => (v == null ? 'Informe o número de páginas.'
      : (v as number) <= 0 ? 'O livro precisa ter ao menos uma página.'
        : (v as number) < row.paginas / 2 ? `Confira: era ${row.paginas.toLocaleString('pt-BR')} páginas.` : null),
  },
  { key: 'inicio', header: 'Início da leitura', type: 'date', editable: true, validate: (v) => (v ? null : 'Informe a data.') },
  {
    key: 'situacao', header: 'Situação da leitura',
    status: (v) => (v.ativo ? SITUACAO[v.situacao] : { tone: 'neutral', label: 'Emprestado', icon: 'share' }),
  },
  {
    key: 'estante', header: 'Estante', editable: true,
    options: [{ value: '', label: 'Fora da estante' }, ...ESTANTES.filter(Boolean).map((e) => ({ value: e, label: e }))],
  },
  {
    key: 'posicao', header: 'Posição', fullName: 'Posição na estante',
    editable: (v) => !!v.estante,
    validate: (v) => (v == null || /^\d{1,3}$/.test(String(v)) ? null : 'Use só números (até 3 dígitos).'),
  },
  { key: 'isbn', header: 'ISBN', filterable: false, defaultHidden: true },
];

function baixar(nome: string, conteudo: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = document.createElement('a');
  a.href = url; a.download = nome; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- demo ---------- */

type Estado = 'dados' | 'carregando' | 'vazio' | 'erro';

export function DataGridDemo() {
  const toast = useToast();
  const [livros, setLivros] = useState(gerarEstante);
  const [sel, setSel] = useState<string[]>([]);
  const [densidade, setDensidade] = useState<DataGridDensity>('sm');
  const [cmd, setCmd] = useState({ selecao: true, situacao: true, acoes: true, edicao: true });
  const [visual, setVisual] = useState({ listras: false, cores: false, totais: true, cabecalhoFixo: false });
  const [estado, setEstado] = useState<Estado>('dados');

  const rows = estado === 'vazio' ? [] : livros;
  const columns = useMemo(() => COLUNAS, []);

  return (
    <>
      <p className="t-small dgd-alt">
        A mesma grade no tema Teal, com painel de propriedades e uma despensa de exemplo:{' '}
        <a href="./teal.html">abrir a página Teal</a>.
      </p>
      <div className="demo dgd-controls">
        <div className="dgd-group">
          <span className="t-cap">Colunas de comando</span>
          <Checkbox label="Seleção" checked={cmd.selecao} onChange={(e) => { setCmd({ ...cmd, selecao: e.target.checked }); setSel([]); }} />
          <Checkbox label="Situação" checked={cmd.situacao} onChange={(e) => setCmd({ ...cmd, situacao: e.target.checked })} />
          <Checkbox label="Ações" checked={cmd.acoes} onChange={(e) => setCmd({ ...cmd, acoes: e.target.checked })} />
          <Checkbox label="Edição de célula" checked={cmd.edicao} onChange={(e) => setCmd({ ...cmd, edicao: e.target.checked })} />
        </div>
        <div className="dgd-group">
          <span className="t-cap">Visual</span>
          <Checkbox label="Listras" checked={visual.listras} onChange={(e) => setVisual({ ...visual, listras: e.target.checked, cores: e.target.checked ? false : visual.cores })} />
          <Checkbox label="Cor por situação" checked={visual.cores} onChange={(e) => setVisual({ ...visual, cores: e.target.checked, listras: e.target.checked ? false : visual.listras })} />
          <Checkbox label="Totais" checked={visual.totais} onChange={(e) => setVisual({ ...visual, totais: e.target.checked })} />
          <Checkbox label="Cabeçalho fixo" checked={visual.cabecalhoFixo} onChange={(e) => setVisual({ ...visual, cabecalhoFixo: e.target.checked })} />
        </div>
        <div className="dgd-group">
          <span className="t-cap">Densidade</span>
          <Segmented label="Densidade" value={densidade} onChange={setDensidade} options={[{ value: 'sm', label: 'Compacta' }, { value: 'md', label: 'Média' }, { value: 'lg', label: 'Ampla' }]} />
        </div>
        <div className="dgd-group">
          <span className="t-cap">Estado</span>
          <Segmented label="Estado da grade" value={estado} onChange={setEstado} options={[{ value: 'dados', label: 'Dados' }, { value: 'carregando', label: 'Carregando' }, { value: 'vazio', label: 'Vazio' }, { value: 'erro', label: 'Erro' }]} />
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <DataGrid<Livro>
          label="Livros da estante"
          rows={rows}
          columns={columns}
          rowId={(v) => v.codigo}
          rowLabel={(v) => v.titulo}
          density={densidade}
          striped={visual.listras}
          maxHeight={visual.cabecalhoFixo ? 420 : undefined}
          storageKey="demo-estante"
          defaultSort={{ key: 'codigo', dir: 'asc' }}
          totals={visual.totais}
          rowTone={visual.cores ? (v) => (!v.ativo ? 'neutral' : v.situacao === 'lendo' ? 'warning' : v.situacao === 'quero' ? 'info' : null) : undefined}
          legend={visual.cores ? [SITUACAO.lendo, SITUACAO.quero, { tone: 'neutral', label: 'Emprestado', icon: 'share' }] : undefined}
          selection={cmd.selecao ? { selectedIds: sel, onChange: setSel } : undefined}
          bulkActions={[{ key: 'excluir', label: 'Excluir', icon: 'trash', destructive: true }]}
          onBulkAction={(k, rs) => {
            if (k === 'excluir') {
              const ids = new Set(rs.map((r) => r.codigo));
              setLivros((f) => f.filter((v) => !ids.has(v.codigo)));
              setSel([]);
              toast({ children: `${rs.length} ${rs.length === 1 ? 'livro excluído' : 'livros excluídos'}`, tone: 'success' });
            }
          }}
          activeToggle={cmd.situacao ? {
            header: 'Na estante',
            isActive: (v) => v.ativo,
            noun: { singular: 'livro', plural: 'livros' },
            onChange: (rs, ativo) => {
              const ids = new Set(rs.map((r) => r.codigo));
              setLivros((f) => f.map((v) => (ids.has(v.codigo) ? { ...v, ativo } : v)));
              toast({ children: `${rs.length === 1 ? rs[0].titulo : `${rs.length} livros`}: ${ativo ? 'de volta à estante' : 'marcado como emprestado'}`, tone: 'success' });
            },
          } : undefined}
          rowActions={cmd.acoes ? (v) => [
            { key: 'editar', label: 'Editar', icon: 'edit' },
            {
              key: 'excluir', label: 'Excluir', icon: 'trash', destructive: true,
              disabledReason: v.situacao === 'lendo' ? 'Livro em leitura: termine a leitura antes de excluir' : undefined,
            },
            { key: 'detalhe', label: 'Ver detalhe', icon: 'eye' },
            { key: 'duplicar', label: 'Duplicar', icon: 'copy' },
          ] : undefined}
          editable={cmd.edicao}
          onCellEdit={async ({ row, key, value }) => {
            await new Promise((r) => setTimeout(r, 450)); // simula a gravação no servidor
            if (key === 'posicao' && value != null) {
              const outro = livros.find((v) => v.codigo !== row.codigo && v.estante === row.estante && v.posicao === String(value));
              if (outro) return `Esta posição já é de "${outro.titulo}".`;
            }
            setLivros((f) => f.map((v) => (v.codigo === row.codigo ? { ...v, [key]: key === 'posicao' || key === 'estante' || key === 'titulo' ? String(value ?? '') : value } : v)));
            toast({ children: `${row.titulo}: ${(COLUNAS.find((c) => c.key === key)?.fullName ?? COLUNAS.find((c) => c.key === key)?.header ?? key).toLowerCase()}, alteração salva`, tone: 'success' });
            return null;
          }}
          onRowAction={(k, v) => toast({ children: `Ação "${k}" em ${v.titulo}`, tone: 'info' })}
          onImport={() => toast({ children: 'Importar planilha: abra aqui o fluxo de importação', tone: 'info' })}
          onDownloadTemplate={() => baixar('modelo-estante.csv', toCsv([], COLUNAS), 'text/csv;charset=utf-8')}
          onExport={(fmt: ExportFormat, rs, cols) => {
            if (fmt === 'csv') baixar('estante.csv', toCsv(rs, cols), 'text/csv;charset=utf-8');
            else toast({ children: `Exportar para ${fmt.toUpperCase()}: ligue aqui o serviço de relatórios`, tone: 'info' });
          }}
          loading={estado === 'carregando'}
          error={estado === 'erro' ? 'O servidor não respondeu. Verifique a conexão e tente de novo.' : null}
          onRetry={() => setEstado('dados')}
          emptyTitle="Nenhum livro cadastrado"
          emptyDescription="Cadastre o primeiro livro para ver a estante aqui."
          renderDetail={(v) => (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <b className="t-h2">{v.titulo}</b>
                <Badge tone={v.ativo ? 'success' : 'neutral'}>{v.ativo ? 'Na estante' : 'Emprestado'}</Badge>
              </div>
              <dl className="dg-detail">
                {COLUNAS.filter((c) => c.key !== 'titulo').map((c) => {
                  const raw = (v as unknown as Record<string, unknown>)[c.key];
                  const txt = c.status ? c.status(v)?.label : c.type === 'number' ? Number(raw).toLocaleString('pt-BR') : c.type === 'date' ? new Date(String(raw)).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : String(raw ?? '');
                  return <div key={c.key}><dt>{c.fullName ?? c.header}</dt><dd>{txt || '—'}</dd></div>;
                })}
              </dl>
              <div className="row"><Button icon="edit" onClick={() => toast({ children: `Editar ${v.titulo}`, tone: 'info' })}>Editar</Button></div>
            </div>
          )}
        />
      </div>
    </>
  );
}

export const DATAGRID_CODE = `
const colunas: DataGridColumn<Livro>[] = [
  { key: 'codigo', header: 'Código', type: 'id' },
  { key: 'paginas', header: 'Páginas', type: 'number', agg: 'sum', editable: true,
    validate: (v) => (v <= 0 ? 'O livro precisa ter ao menos uma página.' : null) },
  { key: 'inicio', header: 'Início da leitura', type: 'date' },
  { key: 'situacao', header: 'Situação', status: (v) => ({ tone: 'success', label: 'Lido' }) },
  { key: 'isbn', header: 'ISBN', defaultHidden: true },
  { key: 'estante', header: 'Estante', editable: true, options: [{ value: 'Sala', label: 'Sala' }] },
];

// Edição de célula: colunas com \`editable\` (+ \`validate\`) e a gravação em onCellEdit.
// Devolver uma mensagem recusa o valor e mantém o campo aberto com o erro.
onCellEdit={async ({ row, key, value }) => {
  const erro = await api.salvar(row.codigo, key, value);
  if (erro) return erro;
  setLivros((l) => l.map((v) => (v.codigo === row.codigo ? { ...v, [key]: value } : v)));
}}

const [selecionados, setSelecionados] = useState<string[]>([]);

<DataGrid
  label="Livros da estante"
  rows={livros}
  columns={colunas}
  rowId={(v) => v.codigo}
  totals
  storageKey="estante"                     // lembra colunas e agrupamentos
  selection={{ selectedIds: selecionados, onChange: setSelecionados }}
  bulkActions={[{ key: 'excluir', label: 'Excluir', icon: 'trash', destructive: true }]}
  onBulkAction={(acao, linhas) => …}
  activeToggle={{ isActive: (v) => v.naEstante, onChange: (linhas, ativo) => …,
                  noun: { singular: 'livro', plural: 'livros' } }}
  rowActions={(v) => [
    { key: 'editar', label: 'Editar', icon: 'edit' },
    { key: 'excluir', label: 'Excluir', icon: 'trash', destructive: true,
      disabledReason: v.lendo ? 'Termine a leitura antes de excluir' : undefined },
    { key: 'duplicar', label: 'Duplicar', icon: 'copy' },   // 3ª em diante: menu "Mais ações"
  ]}
  onRowAction={(acao, v) => …}
  onExport={(formato, linhas, colunas) => baixar(toCsv(linhas, colunas))}
  loading={carregando}
  error={erro}
  onRetry={recarregar}
/>`;

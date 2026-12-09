import { useId, useRef, useState } from 'react';
import {
  Accordion, Avatar, Badge, Button, ColorInput, Combobox, Divider, Drawer, Dropdown, EmptyState, FieldShell, FileUpload, Fieldset,
  Input, Kbd, List, ListItem, Meter, PasswordInput, Popover, Radio, Rating, SearchInput, Select, SidePanel, Skeleton, Spinner,
  Stepper, Switch, TagInput, Timeline, Tree, useToast, type TreeNode,
} from '../src';
import { Example, Sub } from './frame';

const CATEGORIAS = [
  { value: 'mercearia', label: 'Mercearia' }, { value: 'hortifruti', label: 'Hortifrúti' },
  { value: 'laticinios', label: 'Laticínios' }, { value: 'limpeza', label: 'Limpeza' },
  { value: 'higiene', label: 'Higiene' }, { value: 'bebidas', label: 'Bebidas' },
  { value: 'padaria', label: 'Padaria' }, { value: 'acougue', label: 'Açougue' },
  { value: 'congelados', label: 'Congelados', disabled: true },
];

/* ---------- Campos nativos ---------- */

export function CamposNativos() {
  const [busca, setBusca] = useState('');
  const [cor, setCor] = useState('#2478B5');
  const [frete, setFrete] = useState('normal');
  const [qtd, setQtd] = useState('');
  const qtdId = useId();
  const qtdErro = qtd !== '' && !/^\d+$/.test(qtd) ? 'Use só números inteiros.' : undefined;
  return (
    <Example code={`
<Input label="E-mail" type="email" autoComplete="email" />
<Input label="Telefone" type="tel" inputMode="tel" />
<Input label="Site" type="url" />
<PasswordInput label="Senha" strength />
<SearchInput label="Buscar" value={busca} onValueChange={setBusca} onSearch={buscar} />
<ColorInput label="Cor da etiqueta" value={cor} onChange={setCor}
            presets={['#2478B5', '#FF8A3D', '#2FB586', '#E5555D']} />
<Select label="Dias de entrega" multiple options={dias} />

<Fieldset legend="Endereço de entrega" description="Usado no cálculo do frete.">
  <Input label="CEP" />  <Input label="Número" />
</Fieldset>

<Radio name="frete" value="normal" label="Normal" checked={frete === 'normal'} onChange={...} />

// FieldShell: rótulo, dica e erro do kit em volta de um controle seu
<FieldShell id={id} label="Quantidade por caixa" hint="Inteiro." error={erro}>
  <input id={id} className={cx('input', erro && 'is-error')} aria-invalid={!!erro} ... />
</FieldShell>`}>
      <div className="grid g3">
        <Input label="E-mail" type="email" placeholder="nome@empresa.com.br" autoComplete="email" />
        <Input label="Telefone" type="tel" inputMode="tel" placeholder="(41) 99999-0000" />
        <Input label="Site" type="url" placeholder="https://" />
        <PasswordInput label="Senha" strength hint="Mínimo de 8 caracteres." autoComplete="new-password" />
        <SearchInput label="Buscar produto" placeholder="Nome ou código" value={busca} onValueChange={setBusca} hint="Enter busca, Esc limpa." />
        <ColorInput label="Cor da etiqueta" value={cor} onChange={setCor} presets={['#2478B5', '#4BA3E3', '#FF8A3D', '#FFC72C', '#2FB586', '#E5555D', '#7C4DFF']} />
        <Select
          label="Dias de entrega"
          multiple
          size={4}
          hint="Ctrl + clique para marcar mais de um."
          options={['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'].map((d) => ({ value: d, label: d }))}
        />
        <Input label="Desabilitado" disabled value="Não editável" readOnly />
      </div>
      <Sub>Grupo de campos (fieldset)</Sub>
      <div className="grid g2">
        <Fieldset legend="Endereço de entrega" description="Usado no cálculo do frete.">
          <div className="grid g2"><Input label="CEP" placeholder="00000-000" /><Input label="Número" /></div>
          <Input label="Complemento" />
        </Fieldset>
        <Fieldset legend="Dados fiscais" description="Grupo desabilitado: todos os campos de dentro travam juntos." disabled>
          <Input label="CNPJ" value="12.345.678/0001-90" readOnly />
          <Input label="Inscrição estadual" />
        </Fieldset>
      </div>
      <Sub>Opção avulsa (Radio) e campo próprio com a moldura do kit (FieldShell)</Sub>
      <div className="grid g2">
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="t-cap" style={{ marginBottom: 10 }}>Frete</legend>
          <div className="row">
            {[['normal', 'Normal'], ['expresso', 'Expresso'], ['retirada', 'Retirar na loja']].map(([v, l]) => (
              <Radio key={v} name="frete-avulso" value={v} label={l} checked={frete === v} onChange={() => setFrete(v)} />
            ))}
            <Radio name="frete-avulso" value="agendado" label="Agendado (indisponível)" disabled />
          </div>
        </fieldset>
        <FieldShell id={qtdId} label="Quantidade por caixa" hint="Controle próprio com rótulo, dica e erro do kit." error={qtdErro}>
          <input
            id={qtdId}
            className={qtdErro ? 'input is-error' : 'input'}
            inputMode="numeric"
            placeholder="12"
            value={qtd}
            aria-invalid={!!qtdErro || undefined}
            aria-describedby={`${qtdId}-hint`}
            onChange={(e) => setQtd(e.target.value)}
          />
        </FieldShell>
      </div>
    </Example>
  );
}

/* ---------- Envio de arquivos ---------- */

export function EnvioArquivos() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <Example code={`
const [arquivos, setArquivos] = useState<File[]>([]);

<FileUpload label="Notas fiscais" multiple accept=".pdf,.xml,image/*"
            maxSize={5 * 1024 * 1024} maxFiles={5}
            value={arquivos} onChange={setArquivos} />
<FileUpload label="Foto do produto" accept="image/*" />`}>
      <div className="grid g2">
        <FileUpload label="Notas fiscais" multiple accept=".pdf,.xml,image/*" maxSize={5 * 1024 * 1024} maxFiles={5} value={files} onChange={setFiles} />
        <FileUpload label="Foto do produto (um arquivo)" accept="image/*" />
      </div>
    </Example>
  );
}

/* ---------- Lista com busca e etiquetas ---------- */

export function Selecao() {
  const [cat, setCat] = useState<string | null>('laticinios');
  const [cats, setCats] = useState<string[]>(['mercearia', 'bebidas']);
  const [tags, setTags] = useState(['orgânico', 'sem lactose']);
  return (
    <Example code={`
<Combobox label="Categoria" options={categorias} value={cat} onChange={setCat} />
<Combobox label="Categorias" multiple options={categorias} value={cats} onChange={setCats} />
<Combobox label="Marca" creatable options={marcas} />

<TagInput label="Etiquetas" value={tags} onChange={setTags} max={6}
          validate={(t) => t.length > 20 ? 'Use até 20 caracteres.' : undefined} />`}>
      <div className="grid g2">
        <Combobox label="Categoria" options={CATEGORIAS} value={cat} onChange={setCat} hint="Digite para filtrar; acentos não importam." />
        <Combobox label="Categorias (várias)" multiple options={CATEGORIAS} value={cats} onChange={setCats} />
        <Combobox label="Marca" creatable options={['Nestlé', 'Piracanjuba', 'Italac', 'Tirol'].map((m) => ({ value: m, label: m }))} hint="Não achou? Digite e tecle Enter para criar." />
        <TagInput label="Etiquetas" value={tags} onChange={setTags} max={6} validate={(t) => (t.length > 20 ? 'Use até 20 caracteres.' : undefined)} hint="Enter ou vírgula adiciona; Backspace remove a última." />
      </div>
    </Example>
  );
}

/* ---------- Sanfona, divisória e teclas ---------- */

export function Sanfona() {
  return (
    <Example code={`
<Accordion defaultValue={['entrega']} items={[
  { key: 'entrega', title: 'Qual o prazo de entrega?', icon: 'clock', content: '...' },
  { key: 'troca', title: 'Como faço uma troca?', content: '...' },
]} />
<Accordion multiple items={...} />   {/* vários abertos */}

<Divider />
<Divider label="ou" />
<Divider vertical />
<Kbd keys={['Ctrl', 'K']} />`}>
      <div className="grid g2">
        <Accordion
          defaultValue={['entrega']}
          items={[
            { key: 'entrega', icon: 'clock', title: 'Qual o prazo de entrega?', content: 'Pedidos feitos até as 14h saem no mesmo dia. Na capital, a entrega leva de 1 a 2 dias úteis.' },
            { key: 'troca', icon: 'refresh', title: 'Como faço uma troca?', content: 'Em até 7 dias após o recebimento, pelo menu Pedidos → Solicitar troca.' },
            { key: 'pagamento', icon: 'coin', title: 'Quais formas de pagamento?', content: 'Pix, boleto e cartão de crédito em até 6 vezes sem juros.' },
            { key: 'bloqueado', icon: 'lock', title: 'Item desabilitado', content: '', disabled: true },
          ]}
        />
        <div>
          <Button variant="primary" block>Entrar com e-mail</Button>
          <Divider label="ou" />
          <Button variant="outline" block>Entrar com certificado digital</Button>
          <Divider />
          <div className="row" style={{ gap: 14 }}>
            <span className="t-small">Buscar</span><Kbd keys={['Ctrl', 'K']} />
            <Divider vertical />
            <span className="t-small">Salvar</span><Kbd keys={['Ctrl', 'S']} />
            <Divider vertical />
            <span className="t-small">Fechar</span><Kbd>Esc</Kbd>
          </div>
        </div>
      </div>
    </Example>
  );
}

/* ---------- Listas e estado vazio ---------- */

export function Listas() {
  const [sel, setSel] = useState('leite');
  const [vazia, setVazia] = useState(true);
  return (
    <Example code={`
<List bordered>
  <ListItem icon="bag" title="Leite integral" description="Vence em 3 dias"
            trailing={<Badge tone="warning">Vencendo</Badge>}
            selected={sel === 'leite'} onClick={() => setSel('leite')} />
  <ListItem leading={<Avatar name="Ana Souza" />} title="Ana Souza" description="Compradora" />
</List>

<EmptyState icon="cart" title="Nenhuma lista ainda"
            description="Crie a primeira lista de compras para começar."
            actions={<Button variant="accent" icon="plus">Nova lista</Button>} />`}>
      <div className="grid g2">
        <List bordered>
          <ListItem icon="bag" title="Leite integral" description="Vence em 3 dias" trailing={<Badge tone="warning">Vencendo</Badge>} selected={sel === 'leite'} onClick={() => setSel('leite')} />
          <ListItem icon="bag" title="Arroz 5 kg" description="2 unidades na despensa" trailing={<Badge tone="success">Em estoque</Badge>} selected={sel === 'arroz'} onClick={() => setSel('arroz')} />
          <ListItem icon="bag" title="Café torrado" description="Acabou ontem" trailing={<Badge tone="danger">Em falta</Badge>} selected={sel === 'cafe'} onClick={() => setSel('cafe')} />
          <ListItem leading={<Avatar name="Ana Souza" />} title="Ana Souza" description="Compradora · somente leitura" trailing={<span className="t-small">há 2 h</span>} />
        </List>
        <div className="demo" style={{ padding: 0 }}>
          {vazia
            ? <EmptyState icon="cart" title="Nenhuma lista ainda" description="Crie a primeira lista de compras para começar a acompanhar a despensa." actions={<Button variant="accent" icon="plus" onClick={() => setVazia(false)}>Nova lista</Button>} />
            : <EmptyState icon="search" title="Nada encontrado" description="Nenhum produto com esse nome. Confira a grafia ou limpe os filtros." actions={<Button variant="outline" onClick={() => setVazia(true)}>Limpar filtros</Button>} />}
        </div>
      </div>
    </Example>
  );
}

/* ---------- Etapas e linha do tempo ---------- */

export function Etapas() {
  const [atual, setAtual] = useState(1);
  const steps = [
    { key: 'carrinho', label: 'Carrinho', description: '4 itens' },
    { key: 'entrega', label: 'Entrega', description: 'Endereço e prazo' },
    { key: 'pagamento', label: 'Pagamento' },
    { key: 'cupom', label: 'Cupom', optional: true },
    { key: 'revisao', label: 'Revisão' },
  ];
  return (
    <Example code={`
<Stepper steps={etapas} current={atual} onStepClick={setAtual} />
<Stepper steps={etapas} current={2} orientation="vertical" />

<Timeline items={[
  { key: '1', title: 'Pedido recebido', time: '09/12 08:12', tone: 'neutral' },
  { key: '2', title: 'Em separação', time: '09/12 09:40', icon: 'bag', tone: 'info' },
  { key: '3', title: 'Saiu para entrega', time: '09/12 13:05', icon: 'pin', tone: 'warning' },
]} />`}>
      <Stepper steps={steps} current={atual} onStepClick={setAtual} />
      <div className="row" style={{ marginTop: 20 }}>
        <Button variant="ghost" icon="chevl" disabled={atual === 0} onClick={() => setAtual((a) => a - 1)}>Voltar</Button>
        <Button variant="primary" iconRight="chevr" disabled={atual === steps.length} onClick={() => setAtual((a) => a + 1)}>{atual >= steps.length - 1 ? 'Concluir' : 'Avançar'}</Button>
        <span className="t-small">Clique numa etapa concluída para voltar a ela.</span>
      </div>
      <Divider />
      <div className="grid g2">
        <div>
          <h4 className="t-cap" style={{ marginBottom: 14 }}>Vertical, com erro</h4>
          <Stepper orientation="vertical" current={2} steps={[
            { key: 'a', label: 'Dados do cliente', description: 'Concluído' },
            { key: 'b', label: 'Documentos', description: 'Concluído' },
            { key: 'c', label: 'Validação na Sefaz', description: 'Rejeição 539: duplicidade de NF-e.', error: true },
            { key: 'd', label: 'Emissão' },
          ]} />
        </div>
        <div>
          <h4 className="t-cap" style={{ marginBottom: 14 }}>Linha do tempo</h4>
          <Timeline items={[
            { key: '1', title: 'Pedido recebido', time: '09/12 08:12', tone: 'neutral', description: 'Pelo aplicativo, por Ana Souza.' },
            { key: '2', title: 'Em separação', time: '09/12 09:40', icon: 'bag', tone: 'info' },
            { key: '3', title: 'Saiu para entrega', time: '09/12 13:05', icon: 'pin', tone: 'warning', description: 'Previsão: até as 18h.' },
            { key: '4', title: 'Entregue', time: '09/12 16:22', icon: 'checkc', tone: 'success' },
          ]} />
        </div>
      </div>
    </Example>
  );
}

/* ---------- Carregamento, medidor e avaliação ---------- */

export function Carregamento() {
  const [nota, setNota] = useState(4);
  const [carregando, setCarregando] = useState(true);
  return (
    <Example code={`
<Spinner />  <Spinner size="lg" showLabel label="Carregando pedidos" />

<Skeleton variant="circle" width={44} />
<Skeleton lines={3} />
<Skeleton variant="rect" height={120} />

<Meter label="Espaço em disco" value={82} low={50} high={80} optimum="low"
       valueText="82 GB de 100 GB" />

<Rating value={nota} onChange={setNota} label="Nota do produto" />
<Rating value={3.5} readOnly />`}>
      <h4 className="t-cap">Spinner</h4>
      <div className="row" style={{ margin: '10px 0 22px', gap: 24 }}>
        <Spinner size="sm" /><Spinner /><Spinner size="lg" /><Spinner tone="accent" />
        <Spinner showLabel label="Carregando pedidos" />
        <span style={{ background: 'var(--blue-700)', padding: 10, borderRadius: 12, lineHeight: 0 }}><Spinner tone="white" /></span>
      </div>
      <h4 className="t-cap">Skeleton</h4>
      <div className="grid g2" style={{ margin: '10px 0 22px', alignItems: 'start' }}>
        <div className="card">
          {carregando ? (
            <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
              <Skeleton variant="circle" width={44} />
              <div style={{ flex: 1 }}><Skeleton width="40%" style={{ marginBottom: 12 }} /><Skeleton lines={3} /></div>
            </div>
          ) : (
            <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
              <Avatar name="Ana Souza" />
              <div><b>Ana Souza</b><p className="t-small">Comprou 12 itens hoje. A lista da semana está 80% concluída; faltam café, açúcar e detergente.</p></div>
            </div>
          )}
        </div>
        <div className="grid" style={{ gap: 10 }}>
          <Skeleton variant="rect" height={92} />
          <Button variant="secondary" size="sm" onClick={() => setCarregando((c) => !c)}>{carregando ? 'Mostrar conteúdo' : 'Mostrar carregando'}</Button>
        </div>
      </div>
      <h4 className="t-cap">Medidor</h4>
      <div className="grid g3" style={{ margin: '10px 0 22px' }}>
        <Meter label="Espaço em disco" value={82} low={50} high={80} optimum="low" valueText="82 GB de 100 GB" />
        <Meter label="Ocupação do caminhão" value={64} low={40} high={90} optimum="mid" valueText="64%" />
        <Meter label="Meta de vendas" value={95} low={60} high={90} optimum="high" valueText="R$ 95 mil de R$ 100 mil" />
      </div>
      <h4 className="t-cap">Avaliação</h4>
      <div className="row" style={{ marginTop: 10, gap: 28 }}>
        <Rating value={nota} onChange={setNota} label="Nota do produto" />
        <span className="t-small">Nota: {nota} de 5 (setas mudam; clique na nota atual para zerar)</span>
        <Rating value={3.5} readOnly size="sm" label="Média" /><span className="t-small">3,5 · somente leitura</span>
      </div>
    </Example>
  );
}

/* ---------- Gaveta e menu ---------- */

export function Gaveta() {
  const [lado, setLado] = useState<'left' | 'right' | 'bottom' | null>(null);
  const [pop, setPop] = useState(false);
  const [painel, setPainel] = useState(false);
  const [avisos, setAvisos] = useState(true);
  const gatilho = useRef<HTMLButtonElement>(null);
  const toast = useToast();
  return (
    <Example code={`
<Drawer open={aberto} onClose={fechar} side="right" title="Filtros"
        footer={<><Button variant="ghost" onClick={fechar}>Cancelar</Button>
                  <Button onClick={aplicar}>Aplicar</Button></>}>
  ...
</Drawer>

<Dropdown label="Exportar" icon="download" onSelect={exportar} items={[
  { key: 'pdf', label: 'PDF', icon: 'file' },
  { key: 'xlsx', label: 'Planilha', icon: 'columns' },
  { key: 'excluir', label: 'Excluir', icon: 'trash', destructive: true, dividerBefore: true },
]} />
<Dropdown aria-label="Mais ações" variant="ghost" items={...} onSelect={...} />

// Popover: camada presa a um gatilho, com qualquer conteúdo
<Popover anchor={gatilho.current} open={aberto} onClose={fechar} label="Preferências">...</Popover>

// SidePanel: painel lateral de detalhe
<SidePanel open={aberto} onClose={fechar} title="Pedido 1042" width={440} footer={...}>...</SidePanel>`}>
      <div className="row">
        <Button variant="secondary" icon="chevl" onClick={() => setLado('left')}>Gaveta à esquerda</Button>
        <Button variant="secondary" iconRight="chevr" onClick={() => setLado('right')}>Gaveta à direita</Button>
        <Button variant="secondary" icon="chevu" onClick={() => setLado('bottom')}>Gaveta de baixo</Button>
        <Divider vertical />
        <Dropdown
          label="Exportar"
          icon="download"
          onSelect={(k) => toast({ children: `Exportar: ${k}`, tone: 'info' })}
          items={[
            { key: 'pdf', label: 'PDF', icon: 'file' },
            { key: 'planilha', label: 'Planilha', icon: 'columns' },
            { key: 'csv', label: 'CSV', icon: 'fileExport' },
            { key: 'email', label: 'Enviar por e-mail', icon: 'mail', disabled: true },
          ]}
        />
        <Dropdown
          aria-label="Mais ações"
          variant="ghost"
          align="end"
          onSelect={(k) => toast({ children: `Ação: ${k}`, tone: k === 'excluir' ? 'danger' : 'success' })}
          items={[
            { key: 'editar', label: 'Editar', icon: 'edit' },
            { key: 'duplicar', label: 'Duplicar', icon: 'copy' },
            { key: 'excluir', label: 'Excluir', icon: 'trash', destructive: true, dividerBefore: true },
          ]}
        />
      </div>
      <Sub>Camada flutuante (Popover) e painel lateral (SidePanel)</Sub>
      <div className="row">
        <button ref={gatilho} type="button" className="btn btn-outline" aria-haspopup="dialog" aria-expanded={pop} onClick={() => setPop((p) => !p)}>
          Preferências
        </button>
        <Button variant="secondary" icon="file" onClick={() => setPainel(true)}>Detalhe do pedido</Button>
      </div>
      <Popover anchor={gatilho.current} open={pop} onClose={() => setPop(false)} role="dialog" label="Preferências">
        <div className="grid" style={{ gap: 12, padding: 16, width: 260 }}>
          <b className="t-h3">Preferências</b>
          <Switch label="Avisos por e-mail" checked={avisos} onChange={(e) => setAvisos(e.target.checked)} />
          <Button size="sm" onClick={() => { setPop(false); toast({ children: 'Preferências salvas' }); }}>Salvar</Button>
        </div>
      </Popover>
      <SidePanel
        open={painel}
        onClose={() => setPainel(false)}
        title="Pedido 1042"
        footer={<><Button variant="ghost" onClick={() => setPainel(false)}>Fechar</Button><Button onClick={() => { setPainel(false); toast({ children: 'Pedido aprovado' }); }}>Aprovar</Button></>}
      >
        <div className="grid" style={{ gap: 12 }}>
          <Badge tone="warning">Aguardando aprovação</Badge>
          <List>
            <ListItem title="Cliente" description="Mercado Bom Preço" />
            <ListItem title="Itens" description="18 produtos, 42 volumes" />
            <ListItem title="Total" description="R$ 4.218,90" />
          </List>
        </div>
      </SidePanel>
      <Drawer
        open={lado !== null}
        side={lado ?? 'right'}
        onClose={() => setLado(null)}
        title={lado === 'left' ? 'Menu' : lado === 'bottom' ? 'Resumo do pedido' : 'Filtros'}
        footer={<><Button variant="ghost" onClick={() => setLado(null)}>Cancelar</Button><Button onClick={() => { setLado(null); toast({ children: 'Filtros aplicados' }); }}>Aplicar</Button></>}
      >
        <div className="grid" style={{ gap: 16 }}>
          <SearchInput label="Produto" placeholder="Nome ou código" />
          <Combobox label="Categorias" multiple options={CATEGORIAS} defaultValue={['mercearia']} />
          <Meter label="Orçamento usado" value={72} low={50} high={90} optimum="low" valueText="R$ 720 de R$ 1.000" />
        </div>
      </Drawer>
    </Example>
  );
}

/* ---------- Árvore ---------- */

const ARVORE: TreeNode[] = [
  { id: 'alimentos', label: 'Alimentos', children: [
    { id: 'mercearia', label: 'Mercearia', children: [
      { id: 'graos', label: 'Grãos', icon: 'bag' }, { id: 'massas', label: 'Massas', icon: 'bag' }, { id: 'enlatados', label: 'Enlatados', icon: 'bag' },
    ] },
    { id: 'hortifruti', label: 'Hortifrúti', children: [{ id: 'frutas', label: 'Frutas', icon: 'bag' }, { id: 'verduras', label: 'Verduras', icon: 'bag' }] },
    { id: 'laticinios', label: 'Laticínios', icon: 'bag' },
  ] },
  { id: 'limpeza', label: 'Limpeza', children: [{ id: 'cozinha', label: 'Cozinha', icon: 'bag' }, { id: 'lavanderia', label: 'Lavanderia', icon: 'bag', disabled: true }] },
  { id: 'relatorio', label: 'Relatório de categorias.pdf', icon: 'file' },
];

export function Arvore() {
  const [sel, setSel] = useState<string | null>('graos');
  const [open, setOpen] = useState(['alimentos', 'mercearia']);
  return (
    <Example code={`
<Tree label="Categorias" nodes={categorias}
      expanded={abertos} onExpandedChange={setAbertos}
      selected={sel} onSelect={setSel} />`}>
      <div className="grid g2">
        <div className="card" style={{ padding: 8 }}>
          <Tree label="Categorias" nodes={ARVORE} expanded={open} onExpandedChange={setOpen} selected={sel} onSelect={setSel} />
        </div>
        <div className="t-small">
          <p>Selecionado: <b style={{ color: 'var(--text)' }}>{sel ?? 'nenhum'}</b></p>
          <p style={{ marginTop: 8 }}>
            Teclado: <Kbd>↑</Kbd> <Kbd>↓</Kbd> andam, <Kbd>→</Kbd> abre ou desce, <Kbd>←</Kbd> fecha ou sobe,
            {' '}<Kbd>Enter</Kbd> seleciona, <Kbd>*</Kbd> abre os irmãos, <Kbd>Home</Kbd> e <Kbd>End</Kbd> vão às pontas.
          </p>
          <div className="row" style={{ marginTop: 12 }}>
            <Button size="sm" variant="secondary" onClick={() => setOpen(['alimentos', 'mercearia', 'hortifruti', 'limpeza'])}>Abrir tudo</Button>
            <Button size="sm" variant="ghost" onClick={() => setOpen([])}>Fechar tudo</Button>
          </div>
        </div>
      </div>
    </Example>
  );
}

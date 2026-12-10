import { useState, type ComponentType } from 'react';
import {
  Alert, Avatar, AvatarGroup, Badge, Bars, Breadcrumbs, Button, Card, Checkbox, Chip, Icon, Input, Modal,
  Pagination, Progress, RadioGroup, Segmented, Select, Slider, Stat, Switch, Table, Tabs, Textarea, Toast, Tooltip,
  useConfirm, useToast, type AlertTone, type Column,
} from '../src';
import logoNegativo from '../image/martim-pescador-logo-negativo.svg';
import { DATAGRID_CODE, DataGridDemo } from './DataGridDemo';
import { Example, Sub } from './frame';
import { Calendario, DataHora, Moeda, Numero } from './campos';
import { Cores, Forma, Gold, Mobile, Social, Sombras, Telas, Tipografia } from './referencia';
import { Esqueleto, LayoutPrimitivos } from './estrutura';
import { Arvore, CamposNativos, Carregamento, EnvioArquivos, Etapas, Gaveta, Listas, Sanfona, Selecao } from './extras';

/* ---------- Início ---------- */

function Inicio() {
  return (
    <>
      <div className="hero">
        <i className="dy" />
        <Badge tone="accent" noDot style={{ marginBottom: 14 }}>v0.2.0 · React + TypeScript</Badge>
        <h1 className="t-display">Uma identidade.<br />Agora em React.</h1>
        <p>
          Os componentes do Flat 2.0 como componentes React tipados. Usam as mesmas classes de <code>kit.css</code>,
          então o visual é idêntico ao kit estático.
        </p>
        <div className="row">
          <a href="#/botoes" className="btn btn-accent btn-lg">Ver componentes</a>
          <a href="#/dashboard" className="btn btn-lg" style={{ background: 'rgba(255,255,255,.2)', color: '#fff' }}>Exemplo de tela</a>
        </div>
      </div>
      <div className="grid g3" style={{ marginTop: 20 }}>
        <Card><div className="stat"><div className="ico ico-blue"><Icon name="shield" /></div><b className="t-h3">Mesmo CSS</b><span className="t-small">Nada de CSS-in-JS: os componentes aplicam as classes canônicas do kit.</span></div></Card>
        <Card><div className="stat"><div className="ico ico-acc"><Icon name="bolt" /></div><b className="t-h3">Tipado</b><span className="t-small">Variantes, tons e tamanhos como tipos: o editor sugere e o build acusa erro.</span></div></Card>
        <Card><div className="stat"><div className="ico ico-ok"><Icon name="checkc" /></div><b className="t-h3">Acessível</b><span className="t-small">Rótulos, foco visível, teclado em abas e modal, e ARIA em cada controle.</span></div></Card>
      </div>
      <Sub>Instalação</Sub>
      <pre className="code" style={{ marginTop: 0 }}>{`npm install @martins/ui-kit-react

// uma vez, na raiz da aplicação
import '@martins/ui-kit-react/styles.css';
import { Button, Card, ToastProvider } from '@martins/ui-kit-react';`}</pre>
    </>
  );
}

/* ---------- Botões ---------- */

function Botoes() {
  const [loading, setLoading] = useState(false);
  return (
    <Example code={`
<Button variant="primary">Primário</Button>
<Button variant="accent">Ação principal</Button>   {/* um por tela */}
<Button variant="danger">Excluir</Button>

<Button variant="accent" size="sm">Pequeno</Button>
<Button icon="plus">Novo produto</Button>
<Button variant="secondary" iconOnly icon="bell" aria-label="Notificações" />

<Button disabled>Desabilitado</Button>
<Button loading={salvando} onClick={salvar}>Salvar</Button>`}>
      <h4 className="t-cap">Variantes</h4>
      <div className="row" style={{ margin: '10px 0 22px' }}>
        <Button variant="primary">Primário</Button>
        <Button variant="accent">Ação principal</Button>
        <Button variant="yellow">Destaque</Button>
        <Button variant="gold">Resgatar</Button>
        <Button variant="secondary">Secundário</Button>
        <Button variant="outline">Contorno</Button>
        <Button variant="ghost">Fantasma</Button>
        <Button variant="danger">Excluir</Button>
        <Button variant="success">Confirmar</Button>
      </div>
      <h4 className="t-cap">Tamanhos e ícones</h4>
      <div className="row" style={{ margin: '10px 0 22px' }}>
        <Button variant="accent" size="sm">Pequeno</Button>
        <Button variant="accent">Médio</Button>
        <Button variant="accent" size="lg">Grande</Button>
        <Button icon="plus">Novo produto</Button>
        <Button variant="outline" iconRight="arrow">Continuar</Button>
        <Button variant="secondary" iconOnly icon="bell" aria-label="Notificações" />
        <Button variant="accent" iconOnly icon="plus" aria-label="Adicionar" />
      </div>
      <h4 className="t-cap">Estados</h4>
      <div className="row" style={{ marginTop: 10 }}>
        <Button>Normal</Button>
        <Button disabled>Desabilitado</Button>
        <Button loading={loading} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1500); }}>
          {loading ? 'Salvando' : 'Clique para carregar'}
        </Button>
      </div>
    </Example>
  );
}

/* ---------- Formulários ---------- */

function Formularios() {
  const [cep, setCep] = useState('80010-01');
  const cepOk = /^\d{5}-?\d{3}$/.test(cep);
  const [termos, setTermos] = useState(true);
  const [alertas, setAlertas] = useState(false);
  const [plano, setPlano] = useState('mensal');
  const [notif, setNotif] = useState(true);
  const [periodo, setPeriodo] = useState<'dia' | 'semana' | 'mes'>('dia');
  const [vel, setVel] = useState(80);
  return (
    <Example code={`
const [cep, setCep] = useState('');
const ok = /^\\d{5}-?\\d{3}$/.test(cep);

<Input label="CEP" value={cep} onChange={(e) => setCep(e.target.value)}
       error={!ok && 'CEP inválido. Use o formato 00000-000.'}
       success={ok && 'CEP válido.'} />
<Input label="Buscar contato" icon="search" placeholder="Nome ou telefone" />
<Select label="Categoria" placeholder="Selecione"
        options={[{ value: 'mercearia', label: 'Mercearia' }]} />

<Checkbox label="Aceitar termos" checked={termos} onChange={(e) => setTermos(e.target.checked)} />
<RadioGroup name="plano" label="Plano" value={plano} onChange={setPlano}
            options={[{ value: 'mensal', label: 'Mensal' }, { value: 'anual', label: 'Anual' }]} />
<Switch label="Notificações" checked={notif} onChange={(e) => setNotif(e.target.checked)} />
<Segmented label="Período" value={periodo} onChange={setPeriodo}
           options={[{ value: 'dia', label: 'Dia' }, { value: 'semana', label: 'Semana' }]} />
<Slider min={40} max={120} value={vel} onChange={setVel} aria-label="Tempo de preparo" />`}>
      <div className="grid g3">
        <Input
          label="CEP"
          placeholder="00000-000"
          value={cep}
          onChange={(e) => setCep(e.target.value)}
          error={cep && !cepOk ? 'CEP inválido. Use o formato 00000-000.' : undefined}
          success={cepOk ? 'CEP válido.' : undefined}
          hint="Digite para validar."
        />
        <Input label="Buscar contato" icon="search" placeholder="Nome ou telefone" />
        <Select
          label="Categoria"
          placeholder="Selecione"
          options={[{ value: 'mercearia', label: 'Mercearia' }, { value: 'hortifruti', label: 'Hortifruti' }, { value: 'limpeza', label: 'Limpeza' }]}
        />
        <Input label="Com erro" defaultValue="12.345" error="Valor fora do intervalo permitido." />
        <Input label="Válido" defaultValue="80010-010" success="CEP válido." />
        <Input label="Desabilitado" value="Somente leitura" disabled readOnly style={{ background: 'var(--blue-50)' }} />
        <Textarea label="Observações" placeholder="Algum recado para quem vai às compras?" fieldClassName="span-all" />
      </div>
      <div className="row" style={{ marginTop: 22, gap: 28 }}>
        <Checkbox label="Aceitar termos" checked={termos} onChange={(e) => setTermos(e.target.checked)} />
        <Checkbox label="Receber alertas" checked={alertas} onChange={(e) => setAlertas(e.target.checked)} />
        <RadioGroup
          name="plano"
          label="Plano"
          value={plano}
          onChange={setPlano}
          options={[{ value: 'mensal', label: 'Mensal' }, { value: 'anual', label: 'Anual' }]}
        />
        <Switch label="Notificações" checked={notif} onChange={(e) => setNotif(e.target.checked)} />
        <Segmented
          label="Período"
          value={periodo}
          onChange={setPeriodo}
          options={[{ value: 'dia', label: 'Dia' }, { value: 'semana', label: 'Semana' }, { value: 'mes', label: 'Mês' }]}
        />
      </div>
      <div style={{ marginTop: 22, maxWidth: 360 }}>
        <label htmlFor="vel" className="t-small" style={{ fontWeight: 600, color: 'var(--text)' }}>
          Tempo de preparo: {vel} min
        </label>
        <Slider id="vel" min={40} max={120} value={vel} onChange={setVel} style={{ marginTop: 10 }} />
      </div>
    </Example>
  );
}

/* ---------- Alertas e feedback ---------- */

const ALERTS: Array<{ tone: AlertTone; title: string; text: string }> = [
  { tone: 'success', title: 'Sucesso', text: 'Lista de compras enviada para a família.' },
  { tone: 'info', title: 'Informação', text: 'Nova versão do aplicativo disponível.' },
  { tone: 'warning', title: 'Atenção', text: 'O leite integral vence em 5 dias.' },
  { tone: 'danger', title: 'Erro', text: 'Não foi possível sincronizar com o mercado.' },
];

function Alertas() {
  const [visible, setVisible] = useState(ALERTS.map((a) => a.tone));
  const toast = useToast();
  const [chip, setChip] = useState('todos');
  const [prog, setProg] = useState(62);
  return (
    <>
      <Example plain code={`
<Alert tone="success" title="Sucesso" onClose={() => setAberto(false)}>
  Lista de compras enviada para a família.
</Alert>`}>
        <div className="grid g2">
          {ALERTS.filter((a) => visible.includes(a.tone)).map((a) => (
            <Alert key={a.tone} tone={a.tone} title={a.title} onClose={() => setVisible((v) => v.filter((t) => t !== a.tone))}>
              {a.text}
            </Alert>
          ))}
        </div>
        {visible.length < ALERTS.length && (
          <Button variant="ghost" size="sm" style={{ marginTop: 12 }} onClick={() => setVisible(ALERTS.map((a) => a.tone))}>
            Mostrar alertas fechados
          </Button>
        )}
      </Example>

      <Sub>Toast</Sub>
      <Example plain code={`
// envolva a aplicação uma vez: <ToastProvider><App /></ToastProvider>
const toast = useToast();
toast({ children: 'Lista salva com sucesso', tone: 'success',
        action: { label: 'Desfazer', onClick: desfazer } });

// ou estático:
<Toast tone="danger">Falha ao enviar</Toast>`}>
        <div className="row">
          <Toast action={{ label: 'Desfazer', onClick: () => undefined }}>Lista salva com sucesso</Toast>
          <Toast tone="danger">Falha ao enviar</Toast>
        </div>
        <div className="row" style={{ marginTop: 14 }}>
          <Button
            variant="primary"
            onClick={() => toast({
              children: 'Lista salva com sucesso',
              action: { label: 'Desfazer', onClick: () => toast({ children: 'Alteração desfeita', tone: 'info' }) },
            })}
          >
            Disparar toast de sucesso
          </Button>
          <Button variant="secondary" onClick={() => toast({ children: 'Falha ao enviar', tone: 'danger' })}>
            Disparar toast de erro
          </Button>
        </div>
      </Example>

      <Sub>Badges e chips</Sub>
      <Example code={`
<Badge tone="success">Em estoque</Badge>
<Badge tone="warning">Acabando</Badge>
<Chip selected={filtro === 'todos'} onChange={() => setFiltro('todos')}>Todos</Chip>`}>
        <div className="row">
          <Badge tone="success">Em estoque</Badge>
          <Badge tone="info">Agendado</Badge>
          <Badge tone="warning">Acabando</Badge>
          <Badge tone="danger">Em falta</Badge>
          <Badge tone="accent">Novo</Badge>
          <Badge tone="yellow">Destaque</Badge>
          <Badge tone="neutral">Inativo</Badge>
          <Badge tone="gold" icon="star">+320 fichas</Badge>
          {['todos', 'lista', 'falta'].map((c) => (
            <Chip key={c} selected={chip === c} onChange={() => setChip(c)}>
              {c === 'todos' ? 'Todos' : c === 'lista' ? 'Na lista' : 'Em falta'}
            </Chip>
          ))}
        </div>
      </Example>

      <Sub>Progresso</Sub>
      <Example code={`
<Progress label="Compra do mês" value={62} />
<Progress label="Meta mensal" value={85} tone="accent" />
<Progress label="Checklist" value={100} tone="success" />`}>
        <div className="grid g3">
          <div>
            <div className="t-small" style={{ marginBottom: 6 }}>Compra do mês · {prog}%</div>
            <Progress label="Compra do mês" value={prog} />
            <div className="row" style={{ marginTop: 10, gap: 8 }}>
              <Button size="sm" variant="secondary" onClick={() => setProg((p) => Math.max(0, p - 10))}>−10%</Button>
              <Button size="sm" variant="secondary" onClick={() => setProg((p) => Math.min(100, p + 10))}>+10%</Button>
            </div>
          </div>
          <div><div className="t-small" style={{ marginBottom: 6 }}>Meta mensal · 85%</div><Progress label="Meta mensal" value={85} tone="accent" /></div>
          <div><div className="t-small" style={{ marginBottom: 6 }}>Checklist · 100%</div><Progress label="Checklist" value={100} tone="success" /></div>
        </div>
      </Example>
    </>
  );
}

/* ---------- Cards ---------- */

const SEMANA = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

function Cards() {
  return (
    <Example plain code={`
<Card>
  <Stat icon="bag" tone="blue" value="128" label="Itens na despensa" delta="+6,2%" />
</Card>

<Card title="Lista compartilhada" extra={<Badge tone="success">3 online</Badge>}>
  <AvatarGroup names={['João Martins', 'Ana Lima', 'Rafael Souza', ...]} />
  <Progress label="Itens comprados" value={70} />
</Card>

<Card title="Gastos da semana" extra={<span className="t-small">reais</span>}>
  <Bars unit="reais" data={[{ label: 'Seg', value: 45 }, ...]} />
</Card>`}>
      <div className="grid g4">
        <Card><Stat icon="bag" tone="blue" value="128" label="Itens na despensa" delta="+6,2%" /></Card>
        <Card><Stat icon="cart" tone="accent" value="R$ 3,4k" label="Gasto no mês" delta="-2,1%" /></Card>
        <Card><Stat icon="star" tone="yellow" value="4,8" label="Avaliação das receitas" delta="+0,2" /></Card>
        <Card><Stat icon="checkc" tone="success" value="97%" label="Compras no orçamento" delta="+1,4%" /></Card>
      </div>
      <div className="grid g2" style={{ marginTop: 16 }}>
        <Card title="Lista compartilhada" extra={<Badge tone="success">3 online</Badge>}>
          <div className="row" style={{ gap: 12, marginBottom: 14 }}>
            <AvatarGroup names={['João Martins', 'Ana Lima', 'Rafael Souza', 'Marina Reis', 'Carlos Dias', 'Bia Nunes', 'Paulo Reis']} />
            <span className="t-small">7 pessoas na lista</span>
          </div>
          <Progress label="Itens comprados" value={70} />
          <div className="t-small" style={{ marginTop: 8 }}>70% da lista já comprada</div>
        </Card>
        <Card title="Gastos da semana" extra={<span className="t-small">reais</span>}>
          <Bars unit="reais" data={[45, 62, 38, 92, 58, 70, 50].map((v, i) => ({ label: SEMANA[i], value: v }))} />
        </Card>
      </div>
    </Example>
  );
}

/* ---------- Navegação ---------- */

type Aba = 'geral' | 'despensa' | 'listas' | 'relatorios';

function Navegacao() {
  const [aba, setAba] = useState<Aba>('geral');
  const [page, setPage] = useState(1);
  return (
    <Example code={`
const [aba, setAba] = useState('geral');
<Tabs label="Seções da casa" value={aba} onChange={setAba} idPrefix="casa"
      items={[{ value: 'geral', label: 'Visão geral' }, { value: 'despensa', label: 'Despensa' }]} />
<div role="tabpanel" id={\`casa-panel-\${aba}\`} aria-labelledby={\`casa-\${aba}\`}>…</div>

<Breadcrumbs items={[{ label: 'Casa', href: '#' }, { label: 'Despensa', href: '#' }, { label: 'Leite integral' }]} />

<Pagination page={page} total={12} onChange={setPage} />`}>
      <div className="grid" style={{ gap: 24 }}>
        <div>
          <Tabs
            label="Seções da casa"
            idPrefix="casa"
            value={aba}
            onChange={setAba}
            items={[
              { value: 'geral', label: 'Visão geral' },
              { value: 'despensa', label: 'Despensa' },
              { value: 'listas', label: 'Listas de compras' },
              { value: 'relatorios', label: 'Relatórios' },
            ]}
          />
          <div role="tabpanel" id={`casa-panel-${aba}`} aria-labelledby={`casa-${aba}`} className="t-small" style={{ paddingTop: 12 }}>
            Conteúdo da aba <b>{aba}</b>. Use as setas do teclado para trocar de aba.
          </div>
        </div>
        <Breadcrumbs items={[{ label: 'Casa', href: '#/navegacao' }, { label: 'Despensa', href: '#/navegacao' }, { label: 'Leite integral' }]} />
        <div className="row">
          <Pagination page={page} total={12} onChange={setPage} />
          <span className="t-small">Página {page} de 12</span>
        </div>
      </div>
    </Example>
  );
}

/* ---------- Tabela ---------- */

interface Item { produto: string; quem: string; loja: string; status: 'estoque' | 'acabando' | 'falta' | 'lista' }
const STATUS = {
  estoque: { tone: 'success', label: 'Em estoque' },
  acabando: { tone: 'warning', label: 'Acabando' },
  falta: { tone: 'danger', label: 'Em falta' },
  lista: { tone: 'info', label: 'Na lista' },
} as const;
const DESPENSA: Item[] = [
  { produto: 'Leite integral', quem: 'João Martins', loja: 'Mercado do Bairro', status: 'estoque' },
  { produto: 'Café torrado', quem: 'Ana Lima', loja: 'Atacado Econômico', status: 'acabando' },
  { produto: 'Arroz 5 kg', quem: 'Rafael Souza', loja: 'Atacado Econômico', status: 'falta' },
  { produto: 'Banana prata', quem: 'Marina Reis', loja: 'Hortifruti Verde', status: 'lista' },
];

function Tabela() {
  const toast = useToast();
  const [filtro, setFiltro] = useState<'todos' | Item['status']>('todos');
  const rows = filtro === 'todos' ? DESPENSA : DESPENSA.filter((v) => v.status === filtro);
  const columns: Array<Column<Item>> = [
    { key: 'produto', header: 'Produto', render: (v) => <b>{v.produto}</b> },
    { key: 'quem', header: 'Quem compra' },
    { key: 'loja', header: 'Onde comprar' },
    { key: 'status', header: 'Status', render: (v) => <Badge tone={STATUS[v.status].tone}>{STATUS[v.status].label}</Badge> },
    {
      key: 'acoes', header: '', align: 'right',
      render: (v) => <Button variant="ghost" size="sm" onClick={() => toast({ children: `Abrindo ${v.produto}`, tone: 'info' })}>Detalhes</Button>,
    },
  ];
  return (
    <Example plain code={`
const columns: Column<Item>[] = [
  { key: 'produto', header: 'Produto', render: (v) => <b>{v.produto}</b> },
  { key: 'quem', header: 'Quem compra' },
  { key: 'status', header: 'Status', render: (v) => <Badge tone="success">Em estoque</Badge> },
  { key: 'acoes', header: '', align: 'right', render: (v) => <Button variant="ghost" size="sm">Detalhes</Button> },
];
<Table caption="Itens da despensa" columns={columns} rows={despensa} rowKey={(v) => v.produto} />`}>
      <div className="row" style={{ marginBottom: 14 }}>
        <Chip selected={filtro === 'todos'} onChange={() => setFiltro('todos')}>Todos</Chip>
        {(Object.keys(STATUS) as Array<Item['status']>).map((s) => (
          <Chip key={s} selected={filtro === s} onChange={() => setFiltro(s)}>{STATUS[s].label}</Chip>
        ))}
      </div>
      <Table caption="Itens da despensa" columns={columns} rows={rows} rowKey={(v) => v.produto} />
    </Example>
  );
}

/* ---------- Modal e tooltip ---------- */

function ModalTooltip() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();
  async function arquivar() {
    const ok = await confirm({
      title: 'Arquivar a lista de março?',
      description: 'Ela sai das listas ativas, mas continua no histórico.',
      tone: 'warning',
      confirmLabel: 'Arquivar',
    });
    toast(ok ? { children: 'Lista arquivada' } : { children: 'Nada foi arquivado', tone: 'info' });
  }
  return (
    <Example code={`
const [aberto, setAberto] = useState(false);
<Button variant="danger" onClick={() => setAberto(true)}>Excluir produto</Button>
<Modal open={aberto} onClose={() => setAberto(false)} tone="danger"
       title="Excluir produto?"
       description="O leite integral e o histórico de compras dele serão removidos. Esta ação não pode ser desfeita."
       actions={<>
         <Button variant="ghost" onClick={() => setAberto(false)}>Cancelar</Button>
         <Button variant="danger" onClick={excluir}>Excluir</Button>
       </>} />

<Tooltip content="Atualizado há 2 min">
  <Button variant="secondary" iconOnly icon="clock" aria-label="Última atualização" />
</Tooltip>

// Confirmação por código: <ConfirmProvider> uma vez na raiz, depois
const confirm = useConfirm();
if (await confirm({ title: 'Arquivar a lista de março?', tone: 'warning', confirmLabel: 'Arquivar' })) arquivar();`}>
      <div className="row" style={{ gap: 48, paddingTop: 40 }}>
        <Button variant="danger" icon="x" onClick={() => setOpen(true)}>Excluir produto</Button>
        <Button variant="secondary" icon="file" onClick={arquivar}>Arquivar lista</Button>
        <Tooltip content="Atualizado há 2 min">
          <Button variant="secondary" iconOnly icon="clock" aria-label="Última atualização" />
        </Tooltip>
        <span className="t-small">Passe o mouse ou foque o botão do relógio com Tab.</span>
      </div>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        tone="danger"
        title="Excluir produto?"
        description="O leite integral e o histórico de compras dele serão removidos. Esta ação não pode ser desfeita."
        actions={(
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button variant="danger" onClick={() => { setOpen(false); toast({ children: 'Produto excluído', tone: 'success' }); }}>Excluir</Button>
          </>
        )}
      />
    </Example>
  );
}

/* ---------- Padrão: dashboard ---------- */

function Dashboard() {
  const [menu, setMenu] = useState('inicio');
  const [aviso, setAviso] = useState(true);
  const toast = useToast();
  const itens = [
    { id: 'inicio', icon: 'home', label: 'Início' },
    { id: 'despensa', icon: 'bag', label: 'Despensa' },
    { id: 'listas', icon: 'cart', label: 'Listas' },
    { id: 'relatorios', icon: 'chart', label: 'Relatórios' },
    { id: 'ajustes', icon: 'sliders', label: 'Ajustes' },
  ] as const;
  return (
    <Example plain code={`
// Composição: menu escuro, cabeçalho com uma única ação laranja,
// alerta, indicadores em Card + Stat e gráfico em Bars.
<Button variant="accent" icon="plus">Nova lista</Button>
<Alert tone="warning" title="3 produtos vencem esta semana">…</Alert>
<div className="grid g3">
  <Card><Stat label="Na despensa" value="86" /></Card>
  …
</div>
<Card title="Itens comprados por dia" extra={<Badge tone="info">Semana</Badge>}>
  <Bars data={compras} unit="itens" />
</Card>`}>
      <div className="dash">
        <nav className="sb" aria-label="Menu do sistema">
          <div className="brand" style={{ padding: '6px 6px 16px' }}>
            <img src={logoNegativo} width={30} height={30} alt="" />
            <span className="name" style={{ fontSize: 18 }}>Arte de Programar</span>
          </div>
          {itens.map((it) => (
            <a
              key={it.id}
              href="#/dashboard"
              className={menu === it.id ? 'on' : undefined}
              aria-current={menu === it.id ? 'page' : undefined}
              onClick={(e) => { e.preventDefault(); setMenu(it.id); }}
            >
              <Icon name={it.icon} />{it.label}
            </a>
          ))}
        </nav>
        <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="row" style={{ gap: 12 }}>
              <Avatar name="João Martins" tone="accent" />
              <div><b className="t-h2">Olá, João</b><div className="t-small">Resumo da casa hoje</div></div>
            </div>
            <Button variant="accent" icon="plus" onClick={() => toast({ children: 'Nova lista criada' })}>Nova lista</Button>
          </div>
          {aviso && (
            <Alert tone="warning" title="3 produtos vencem esta semana" onClose={() => setAviso(false)}>
              Use primeiro o que vence antes, para não desperdiçar.
            </Alert>
          )}
          <div className="grid g3">
            <Card><Stat label="Na despensa" value="86" /></Card>
            <Card><Stat label="Em falta" value="9" /></Card>
            <Card><Stat label="No orçamento" value="97%" /></Card>
          </div>
          <Card title={<b>Itens comprados por dia</b>} extra={<Badge tone="info">Semana</Badge>}>
            <Bars unit="itens" data={[50, 66, 42, 95, 60, 72, 48].map((v, i) => ({ label: SEMANA[i], value: v }))} />
          </Card>
        </div>
      </div>
    </Example>
  );
}

/* ---------- Grade de dados ---------- */

function Grade() {
  return (
    <Example plain code={DATAGRID_CODE}>
      <DataGridDemo />
    </Example>
  );
}

/* ---------- registro das seções (ordem do menu) ---------- */

export interface SectionDef { id: string; title: string; group: string; lead?: string; Body: ComponentType }

export const SECTIONS: SectionDef[] = [
  { id: 'inicio', title: 'Início', group: 'Introdução', Body: Inicio },
  { id: 'cores', title: 'Cores', group: 'Fundamentos', lead: 'Paleta principal em azuis claros, com laranja como acento de ação e amarelo como destaque secundário, mais cores semânticas ajustadas para conviver com o azul.', Body: Cores },
  { id: 'tipografia', title: 'Tipografia', group: 'Fundamentos', lead: 'Duas famílias, dois pesos. Space Grotesk para títulos e números; Manrope para corpo e rótulos. Fontes empacotadas no projeto, sem CDN.', Body: Tipografia },
  { id: 'forma', title: 'Raio e espaçamento', group: 'Fundamentos', lead: 'Cantos generosos e escala de espaçamento em múltiplos de 4.', Body: Forma },
  { id: 'sombras', title: 'Sombras', group: 'Fundamentos', lead: 'Duas versões oficiais. Com sombra: profundidade suave tingida de azul. Sem sombra: contorno de 2px em azul bruma e cores chapadas. Use o seletor no topo da página para alternar todo o kit.', Body: Sombras },
  {
    id: 'grade', title: 'Grade de dados', group: 'Dados',
    lead: 'Grade completa para listas de cadastro e consulta: busca por coluna, filtros por coluna, ordenação, agrupamento por arraste, configuração de colunas, seleção com ações em massa, situação Ativo/Inativo, ações por linha, totais, paginação, detalhe e cards no celular.',
    Body: Grade,
  },
  { id: 'layout', title: 'Layout', group: 'Estrutura', lead: 'Primitivos para montar telas sem CSS próprio: pilha, grade fixa ou automática e largura máxima centralizada.', Body: LayoutPrimitivos },
  { id: 'app-shell', title: 'Esqueleto de tela', group: 'Estrutura', lead: 'Menu lateral, cabeçalho e conteúdo. No celular o menu vira gaveta, com foco preso e Esc para fechar.', Body: Esqueleto },
  { id: 'botoes', title: 'Botões', group: 'Componentes', lead: 'Um botão laranja por tela. Os demais usam azul.', Body: Botoes },
  { id: 'gold', title: 'Botão amarelo (gold)', group: 'Componentes', lead: 'Variante amarela com tokens próprios para tema escuro e claro, estados e contraste calculado.', Body: Gold },
  { id: 'formularios', title: 'Formulários', group: 'Componentes', lead: 'Campos de 44px de altura, contorno de 2px, foco com anel azul claro. Todos controlados com useState.', Body: Formularios },
  { id: 'data-hora', title: 'Data e hora', group: 'Componentes', lead: 'Campos com máscara para data, hora, data e hora, competência e período. O texto é sempre editável; o calendário abre pelo ícone.', Body: DataHora },
  { id: 'calendario', title: 'Calendário', group: 'Componentes', lead: 'O painel que os campos de data abrem pelo ícone, também usável sozinho. Cinco modos, atalhos, limites e hora com segundos e AM/PM.', Body: Calendario },
  { id: 'moeda', title: 'Moeda e cotação', group: 'Componentes', lead: 'Valor em dinheiro digitado como em caixa registradora. Em outra moeda, o campo pede a cotação e mostra quanto dá em real.', Body: Moeda },
  { id: 'numero', title: 'Número com setas', group: 'Componentes', lead: 'Quantidades com setas para cima e para baixo. Segure a seta para repetir; no teclado, setas, PageUp/PageDown, Home e End.', Body: Numero },
  { id: 'alertas', title: 'Alertas e feedback', group: 'Componentes', lead: 'Sucesso, aviso, erro e informação; toasts disparados por hook; badges, chips e progresso.', Body: Alertas },
  { id: 'cards', title: 'Cards', group: 'Componentes', lead: 'Superfície branca, raio de 16px. Elevados na versão com sombra, contornados na versão sem sombra.', Body: Cards },
  { id: 'navegacao', title: 'Navegação', group: 'Componentes', lead: 'Abas com marcador laranja e teclado, trilha de navegação e paginação com reticências.', Body: Navegacao },
  { id: 'tabela', title: 'Tabela', group: 'Componentes', lead: 'Tabela simples, só de leitura. Para busca, filtros, seleção e paginação, use a Grade de dados.', Body: Tabela },
  { id: 'modal', title: 'Modal e tooltip', group: 'Componentes', lead: 'Modal real em portal: prende o foco, fecha com Esc e devolve o foco. No celular vira folha inferior.', Body: ModalTooltip },
  { id: 'campos-nativos', title: 'Campos nativos', group: 'Componentes', lead: 'Os controles nativos do HTML no visual do kit: e-mail, telefone, site, senha com mostrar/ocultar e força, busca, cor, seleção múltipla e grupo de campos.', Body: CamposNativos },
  { id: 'arquivos', title: 'Envio de arquivos', group: 'Componentes', lead: 'Área de arrastar e soltar com lista dos arquivos, tamanho, remover e validação de tipo, tamanho e quantidade.', Body: EnvioArquivos },
  { id: 'selecao', title: 'Lista com busca e etiquetas', group: 'Componentes', lead: 'Autocompletar com uma ou várias escolhas, criação de item novo e etiquetas digitadas.', Body: Selecao },
  { id: 'sanfona', title: 'Sanfona e divisórias', group: 'Componentes', lead: 'Conteúdo que abre e fecha, linhas divisórias com texto e teclas de atalho.', Body: Sanfona },
  { id: 'listas', title: 'Listas e estado vazio', group: 'Componentes', lead: 'Listas com ícone, descrição e conteúdo à direita; estado vazio com o próximo passo.', Body: Listas },
  { id: 'etapas', title: 'Etapas e linha do tempo', group: 'Componentes', lead: 'Processos em etapas, na horizontal ou na vertical, e histórico de eventos.', Body: Etapas },
  { id: 'carregamento', title: 'Carregamento e medidores', group: 'Componentes', lead: 'Spinner, skeleton, medidor com faixas de cor e avaliação por estrelas.', Body: Carregamento },
  { id: 'gaveta', title: 'Gaveta e menu', group: 'Componentes', lead: 'Painel que entra pela lateral ou por baixo, e botão que abre um menu de ações.', Body: Gaveta },
  { id: 'arvore', title: 'Árvore', group: 'Componentes', lead: 'Hierarquias navegáveis pelo teclado: categorias, pastas, plano de contas.', Body: Arvore },
  { id: 'dashboard', title: 'Padrão: dashboard', group: 'Padrões', lead: 'Composição de referência para sistemas web, montada só com os componentes acima.', Body: Dashboard },
  { id: 'social', title: 'Site e redes sociais', group: 'Padrões', lead: 'A mesma linguagem aplicada a peças de comunicação: círculos como elementos gráficos, cantos arredondados, um destaque laranja por peça.', Body: Social },
  { id: 'telas', title: 'Telas: web, Windows e mobile', group: 'Exemplos', lead: 'O mesmo kit aplicado em três plataformas: site na web, aplicativo para Windows e aplicativos para celular. Use o seletor de sombra no topo para alternar todos os exemplos.', Body: Telas },
  { id: 'mobile', title: 'Telas mobile: aplicativo e jogo', group: 'Exemplos', lead: 'Aplicativo e jogo construídos apenas com os tokens e componentes do kit. Cada tela aparece em duas versões: com sombra e sem sombra.', Body: Mobile },
];

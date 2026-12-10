import { useState } from 'react';
import {
  AppShell, Avatar, Badge, Breadcrumbs, Button, Card, Container, Grid, SideNav, Stack, Stat, useToast, type NavGroup,
} from '../src';
import logoNegativo from '../image/martim-pescador-logo-negativo.svg';
import { Example, Sub } from './frame';

/* ---------- Layout: Stack, Grid, Container ---------- */

function Caixa({ children }: { children: string }) {
  return <div className="lay-box">{children}</div>;
}

export function LayoutPrimitivos() {
  return (
    <Example code={`
// Pilha: coluna (padrão) ou linha, com espaço uniforme
<Stack gap={12}>...</Stack>
<Stack direction="row" gap={8} justify="between" align="center" wrap>...</Stack>

// Grade fixa: 3 colunas, uma só no celular
<Grid columns={3} gap={16}>...</Grid>

// Grade automática: quantas colunas de 180px couberem
<Grid minItemWidth={180}>...</Grid>

// Largura máxima centralizada: sm 640, md 960, lg 1200, xl 1440
<Container size="md">...</Container>

// Qualquer um deles pode trocar a tag
<Stack as="ul" gap={4}>...</Stack>`}>
      <Sub>Stack</Sub>
      <Grid columns={2} gap={24}>
        <Stack gap={8}>
          <Caixa>Coluna 1</Caixa><Caixa>Coluna 2</Caixa><Caixa>Coluna 3</Caixa>
        </Stack>
        <Stack direction="row" gap={8} justify="between" wrap>
          <Caixa>Linha 1</Caixa><Caixa>Linha 2</Caixa><Caixa>Linha 3</Caixa>
        </Stack>
      </Grid>
      <Sub>Grid fixa (3 colunas) e automática (mínimo 140px)</Sub>
      <Stack gap={16}>
        <Grid columns={3} gap={12}>
          {['A', 'B', 'C', 'D', 'E', 'F'].map((x) => <Caixa key={x}>{x}</Caixa>)}
        </Grid>
        <Grid minItemWidth={140} gap={12}>
          {['1', '2', '3', '4', '5', '6', '7'].map((x) => <Caixa key={x}>{x}</Caixa>)}
        </Grid>
      </Stack>
      <Sub>Container</Sub>
      <div className="lay-outer">
        <Container size="sm"><Caixa>Container sm: até 640px, centralizado</Caixa></Container>
      </div>
    </Example>
  );
}

/* ---------- AppShell e SideNav ---------- */

const MENU: NavGroup[] = [
  { items: [
    { key: 'inicio', label: 'Início', icon: 'home' },
    { key: 'despensa', label: 'Despensa', icon: 'bag', badge: 9 },
    { key: 'listas', label: 'Listas', icon: 'cart' },
  ] },
  { title: 'Gestão', items: [
    { key: 'relatorios', label: 'Relatórios', icon: 'chart' },
    { key: 'ajustes', label: 'Ajustes', icon: 'sliders' },
    { key: 'auditoria', label: 'Auditoria', icon: 'file', disabled: true },
  ] },
];

export function Esqueleto() {
  const [tela, setTela] = useState('inicio');
  const toast = useToast();
  const titulo = MENU.flatMap((g) => g.items).find((i) => i.key === tela)?.label;
  return (
    <Example plain code={`
const menu: NavGroup[] = [
  { items: [
    { key: 'inicio', label: 'Início', icon: 'home' },
    { key: 'despensa', label: 'Despensa', icon: 'bag', badge: 9 },
  ] },
  { title: 'Gestão', items: [{ key: 'relatorios', label: 'Relatórios', icon: 'chart', href: '/relatorios' }] },
];

<AppShell
  sidebar={<SideNav brand={<><img src={logo} /> Arte de Programar</>}
                    groups={menu} value={tela} onSelect={setTela}
                    footer={<Avatar name="João Martins" />} />}
  header={<><Breadcrumbs items={[{ label: 'Kit' }, { label: titulo }]} />
            <Button variant="accent" icon="plus">Nova lista</Button></>}
>
  {conteúdo da tela}
</AppShell>

// Até 960px o menu vira gaveta: o botão de menu aparece no cabeçalho,
// e escolher um item fecha a gaveta. useAppShell() dá { mobile, closeSidebar }.`}>
      <div className="shell-demo">
        <AppShell
          sidebar={(
            <SideNav
              brand={<><img src={logoNegativo} width={30} height={30} alt="" />Arte de Programar</>}
              groups={MENU}
              value={tela}
              onSelect={setTela}
              footer={<Stack direction="row" gap={10}><Avatar name="João Martins" tone="accent" size={32} /><span className="t-small shell-demo-user">João Martins</span></Stack>}
            />
          )}
          header={(
            <Stack direction="row" justify="between" className="shell-demo-hd">
              <Breadcrumbs items={[{ label: 'Casa' }, { label: String(titulo) }]} />
              <Button variant="accent" icon="plus" onClick={() => toast({ children: 'Nova lista criada' })}>Nova lista</Button>
            </Stack>
          )}
        >
          <Stack gap={16}>
            <b className="t-h2">{titulo}</b>
            <Grid columns={3} gap={16}>
              <Card><Stat label="Na despensa" value="86" /></Card>
              <Card><Stat label="Em falta" value="9" /></Card>
              <Card><Stat label="No orçamento" value="97%" /></Card>
            </Grid>
            <Card title={<b>Próximas compras</b>} extra={<Badge tone="info">Semana</Badge>}>
              <p className="t-small">Diminua a janela do navegador para ver o menu virar gaveta.</p>
            </Card>
          </Stack>
        </AppShell>
      </div>
    </Example>
  );
}

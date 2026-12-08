import { useState } from 'react';
import {
  Button, Calendar, CURRENCIES, Checkbox, DateTimeInput, MoneyInput, NumberInput, RateDialog, Segmented,
  type CalendarMode, type DateTimeKind, type MoneyChange, type MoneyInputProps, type RateDialogResult,
} from '../src';
import { Example, Sub } from './frame';

/** Valor que o campo devolve, logo abaixo dele (para ver o formato canônico). */
function Out({ v }: { v: string | number | null }) {
  return <span className="t-small" style={{ color: 'var(--text-2)' }}>Valor: <code>{v === null || v === '' ? '(vazio)' : String(v)}</code></span>;
}

/* ---------- Data e hora ---------- */

function Campo(props: { type: DateTimeKind; label: string; seconds?: boolean; ampm?: boolean; value?: string }) {
  const [v, setV] = useState(props.value ?? '');
  return (
    <div className="stack" style={{ display: 'grid', gap: 6 }}>
      <DateTimeInput type={props.type} label={props.label} seconds={props.seconds} ampm={props.ampm} value={v} onChange={(x) => setV(x)} />
      <Out v={v} />
    </div>
  );
}

export function DataHora() {
  const [mov, setMov] = useState('');
  const [entrega, setEntrega] = useState('');
  const [ferias, setFerias] = useState('');
  const [aniversario, setAniversario] = useState('2026-03-14');
  const [cadastro, setCadastro] = useState('');
  const [de, setDe] = useState('');
  const [ate, setAte] = useState('');
  const [sm, setSm] = useState('');
  const [md, setMd] = useState('');
  const [lg, setLg] = useState('');
  return (
    <>
      <Sub>Tipos</Sub>
      <Example code={`
const [data, setData] = useState('');   // aaaa-mm-dd

<DateTimeInput type="date" label="Data da compra" value={data} onChange={setData} />
<DateTimeInput type="time" label="Hora do lembrete" value={hora} onChange={setHora} />
<DateTimeInput type="datetime" label="Entrega" value={entrega} onChange={setEntrega} />
<DateTimeInput type="month" label="Mês da conta" value={mes} onChange={setMes} />
<DateTimeInput type="period" label="Período" value={periodo} onChange={setPeriodo} />
<DateTimeInput type="time" seconds label="Hora exata" ... />
<DateTimeInput type="datetime" ampm label="Data e hora (12h)" ... />`}>
        <div className="grid g3">
          <Campo type="date" label="Data da compra" value="2026-12-08" />
          <Campo type="time" label="Hora do lembrete" />
          <Campo type="datetime" label="Entrega" />
          <Campo type="month" label="Mês da conta" />
          <Campo type="period" label="Período das férias" />
          <Campo type="time" seconds label="Hora exata" />
          <Campo type="datetime" ampm label="Data e hora (12h)" />
          <Campo type="time" ampm seconds label="Hora (12h com segundos)" />
        </div>
        <p className="t-small" style={{ marginTop: 18, color: 'var(--text-2)' }}>
          Digite só os números: a máscara põe as barras e os dois-pontos. Com o campo completo, digitar ou apagar troca só o dígito
          sob o cursor. <b>H</b> preenche hoje (ou agora); no formato 12h, <b>A</b> e <b>P</b> trocam AM/PM. Alt+seta para baixo abre o calendário.
        </p>
      </Example>

      <Sub>Limites e validação</Sub>
      <Example code={`
<DateTimeInput label="Data do gasto" max="hoje" ... />        // amanhã em diante: recusado
<DateTimeInput label="Entrega agendada" min="hoje" clearable ... />
<DateTimeInput type="period" label="Férias" maxRange={30} ... />
<DateTimeInput label="Aniversário" error={!data && 'Informe a data do aniversário.'} ... />`}>
        <div className="grid g2">
          <div style={{ display: 'grid', gap: 6 }}>
            <DateTimeInput label="Data do gasto" max="hoje" hint="Não aceita data futura." value={mov} onChange={(x) => setMov(x)} />
            <Out v={mov} />
          </div>
          <div style={{ display: 'grid', gap: 6 }}>
            <DateTimeInput label="Entrega agendada" min="hoje" clearable hint="A partir de hoje." value={entrega} onChange={(x) => setEntrega(x)} />
            <Out v={entrega} />
          </div>
          <div style={{ display: 'grid', gap: 6 }}>
            <DateTimeInput type="period" label="Férias" maxRange={30} hint="Até 30 dias." value={ferias} onChange={(x) => setFerias(x)} />
            <Out v={ferias} />
          </div>
          <div style={{ display: 'grid', gap: 6 }}>
            <DateTimeInput
              label="Aniversário"
              clearable
              value={aniversario}
              onChange={(x) => setAniversario(x)}
              error={!aniversario ? 'Informe a data do aniversário.' : undefined}
            />
            <Out v={aniversario} />
          </div>
        </div>
        <p className="t-small" style={{ marginTop: 18, color: 'var(--text-2)' }}>
          O erro aparece depois do primeiro blur: data que não existe (31/02, 29/02 fora de ano bissexto), hora 25:00,
          data fora do limite ou período maior que o teto.
        </p>
      </Example>

      <Sub>Preenchimento por contexto</Sub>
      <Example code={`
<DateTimeInput type="datetime" seconds context="cadastro" label="Registrado em" ... />   // nasce no agora
<DateTimeInput type="datetime" seconds context="filtro" label="De" ... />                // hoje 00:00:00
<DateTimeInput type="datetime" seconds context="filtro" defaultTime="23:59:59" label="Até" ... />`}>
        <div className="grid g3">
          <div style={{ display: 'grid', gap: 6 }}>
            <DateTimeInput type="datetime" seconds context="cadastro" label="Registrado em" value={cadastro} onChange={(x) => setCadastro(x)} />
            <Out v={cadastro} />
          </div>
          <div style={{ display: 'grid', gap: 6 }}>
            <DateTimeInput type="datetime" seconds context="filtro" label="De" value={de} onChange={(x) => setDe(x)} />
            <Out v={de} />
          </div>
          <div style={{ display: 'grid', gap: 6 }}>
            <DateTimeInput type="datetime" seconds context="filtro" defaultTime="23:59:59" label="Até" value={ate} onChange={(x) => setAte(x)} />
            <Out v={ate} />
          </div>
        </div>
      </Example>

      <Sub>Tamanhos e estados</Sub>
      <Example code={`
<DateTimeInput size="sm" label="Pequeno" ... />
<DateTimeInput label="Médio (padrão)" ... />
<DateTimeInput size="lg" label="Grande" ... />
<DateTimeInput label="Desabilitado" disabled ... />
<DateTimeInput label="Somente leitura" readOnly ... />`}>
        <div className="grid g3">
          <DateTimeInput size="sm" label="Pequeno" value={sm} onChange={(x) => setSm(x)} />
          <DateTimeInput label="Médio (padrão)" value={md} onChange={(x) => setMd(x)} />
          <DateTimeInput size="lg" label="Grande" value={lg} onChange={(x) => setLg(x)} />
          <DateTimeInput label="Desabilitado" disabled value="2026-12-24" onChange={() => {}} />
          <DateTimeInput label="Somente leitura" readOnly value="2026-12-25" onChange={() => {}} />
          <DateTimeInput label="Sem calendário" calendar={false} value="" onChange={() => {}} />
        </div>
      </Example>
    </>
  );
}

/* ---------- Calendário ---------- */

const MODES: Array<{ value: CalendarMode; label: string }> = [
  { value: 'date', label: 'Data' },
  { value: 'month', label: 'Competência' },
  { value: 'range', label: 'Período' },
  { value: 'time', label: 'Hora' },
  { value: 'datetime', label: 'Data e hora' },
];

export function Calendario() {
  const [mode, setMode] = useState<CalendarMode>('date');
  const [seconds, setSeconds] = useState(false);
  const [ampm, setAmpm] = useState(false);
  const [presets, setPresets] = useState(true);
  const [limit, setLimit] = useState(false);
  const [applied, setApplied] = useState('');
  const [n, setN] = useState(0);
  return (
    <>
      <Sub>Painel sozinho</Sub>
      <Example code={`
<Calendar
  mode="${mode}"${seconds ? '\n  seconds' : ''}${ampm ? '\n  ampm' : ''}${!presets ? '\n  presets={false}' : ''}${limit ? '\n  max="hoje"' : ''}
  value={valor}
  onApply={(v) => setValor(v)}
  onCancel={() => fechar()}
/>`}>
        <div className="row" style={{ gap: 20, flexWrap: 'wrap', marginBottom: 18, alignItems: 'center' }}>
          <Segmented label="Modo" value={mode} onChange={(m) => { setMode(m); setApplied(''); setN((x) => x + 1); }} options={MODES} />
          <Checkbox label="Segundos" checked={seconds} disabled={mode !== 'time' && mode !== 'datetime'} onChange={(e) => { setSeconds(e.target.checked); setN((x) => x + 1); }} />
          <Checkbox label="12h (AM/PM)" checked={ampm} disabled={mode !== 'time' && mode !== 'datetime'} onChange={(e) => { setAmpm(e.target.checked); setN((x) => x + 1); }} />
          <Checkbox label="Atalhos" checked={presets} onChange={(e) => { setPresets(e.target.checked); setN((x) => x + 1); }} />
          <Checkbox label="Até hoje (max)" checked={limit} onChange={(e) => { setLimit(e.target.checked); setN((x) => x + 1); }} />
        </div>
        <div className="mk-demo-cal">
          <Calendar
            key={`${mode}-${n}`}
            mode={mode}
            seconds={seconds}
            ampm={ampm}
            presets={presets}
            max={limit ? 'hoje' : undefined}
            value={applied}
            onApply={setApplied}
            onCancel={() => { setApplied(''); setN((x) => x + 1); }}
          />
        </div>
        <p className="t-small" style={{ marginTop: 14 }}>Aplicado: <code>{applied || '(nada)'}</code></p>
      </Example>
      <p className="t-small" style={{ color: 'var(--text-2)', maxWidth: 760 }}>
        Clique no título do mês para escolher o mês; clique de novo para a lista de anos. No período, a seleção é em dois cliques
        (início e fim) e cada mês navega sozinho. Data e competência aplicam no clique; período, hora e data e hora pedem Aplicar.
        Teclado: setas, Home/End, PageUp/PageDown (com Shift, o ano) e H para hoje. No celular o painel vira folha inferior.
      </p>
    </>
  );
}

/* ---------- Moeda e cotação ---------- */

function Detail({ d }: { d: MoneyChange | null }) {
  return (
    <pre className="code" style={{ margin: 0, fontSize: 12 }}>
      {d ? JSON.stringify(d, null, 2) : 'Digite um valor ou troque a moeda.'}
    </pre>
  );
}

function Estado({ label, title, ...p }: { label: string; title: string } & Partial<MoneyInputProps>) {
  const [v, setV] = useState<number | null>(p.value ?? null);
  return (
    <div style={{ display: 'grid', gap: 4, alignContent: 'start' }}>
      <b className="t-small">{title}</b>
      <MoneyInput currencies={CURRENCIES} label={label} {...p} value={v} onChange={(x) => setV(x)} />
    </div>
  );
}

export function Moeda() {
  const [valor, setValor] = useState<number | null>(1200);
  const [detalhe, setDetalhe] = useState<MoneyChange | null>(null);
  const [simples, setSimples] = useState<number | null>(null);
  const [compra, setCompra] = useState<number | null>(null);
  const [frete, setFrete] = useState<number | null>(null);
  const [aberto, setAberto] = useState(false);
  const [res, setRes] = useState<RateDialogResult | null>(null);
  return (
    <>
      <Sub>Campo</Sub>
      <Example code={`
import { CURRENCIES, MoneyInput } from '@martins/ui-kit-react';

const [valor, setValor] = useState<number | null>(1200);

<MoneyInput
  label="Valor da compra"
  currencies={CURRENCIES}        // a moeda com default: true é a padrão (real)
  currency="USD"
  rateGroup="viagem"
  value={valor}
  onChange={(v, detalhe) => setValor(v)}
/>`}>
        <div className="grid g2" style={{ alignItems: 'start' }}>
          <MoneyInput
            label="Valor da compra"
            currencies={CURRENCIES}
            currency="USD"
            rateGroup="viagem"
            value={valor}
            onChange={(v, d) => { setValor(v); setDetalhe(d); }}
          />
          <Detail d={detalhe} />
        </div>
      </Example>

      <Sub>Moeda fixa (só real)</Sub>
      <Example code={`
<MoneyInput label="Preço" value={preco} onChange={setPreco} />            // sem catálogo: R$ fixo
<MoneyInput label="Ajuste" allowNegative max={10000} ... />                 // "-" troca o sinal`}>
        <div className="grid g3">
          <MoneyInput label="Preço" value={simples} onChange={(v) => setSimples(v)} />
          <Estado title="Com sinal" label="Ajuste do saldo" allowNegative max={10000} currencies={[CURRENCIES[0]]} hint='Tecle "-" para trocar o sinal.' />
          <Estado title="Erro" label="Valor pago" currencies={[CURRENCIES[0]]} value={0} error="Informe um valor maior que zero." />
        </div>
      </Example>

      <Sub>Estados</Sub>
      <Example code={`
<MoneyInput currencies={CURRENCIES} currency="USD" ... />                    // sem cotação: pede
<MoneyInput currencies={CURRENCIES} currency="EUR" rate={5.6} ... />         // cotação própria
<MoneyInput ... readOnly />  <MoneyInput ... rateReadonly />  <MoneyInput ... disabled />
<MoneyInput ... rateDate={false} />  <MoneyInput ... rateMax="10" />`}>
        <div className="grid g3">
          <Estado title="Moeda padrão" label="Valor" />
          <Estado title="Estrangeira sem cotação" label="Valor" currency="USD" value={1200} rateGroup="estados-1" autoOpenRate={false} />
          <Estado title="Com cotação própria" label="Valor" currency="EUR" value={100} rate={5.6} rateAt="2026-12-08T09:30:00" rateGroup="estados-2" />
          <Estado title="Somente leitura" label="Valor" currency="USD" value={1200} rate={5.45} readOnly rateGroup="estados-3" />
          <Estado title="Cotação somente leitura" label="Valor" currency="USD" value={1200} rate={5.45} rateReadonly rateGroup="estados-4" />
          <Estado title="Desabilitado" label="Valor" currency="EUR" value={100} rate={5.6} disabled rateGroup="estados-5" />
          <Estado title="Sem data na cotação" label="Valor" currency="EUR" value={100} rateDate={false} rateGroup="estados-6" />
          <Estado title="Teto de 10,0000" label="Valor recebido" currency="PYG" value={5000000} rateMax="10" rateGroup="estados-7" />
          <Estado title="Sem a caixa Guardar" label="Valor" currency="USD" rateSave={false} rateGroup="estados-8" />
        </div>
      </Example>

      <Sub>Cotação guardada</Sub>
      <Example code={`
// Os dois campos estão no mesmo rateGroup: guarde a cotação do euro em um e o outro já nasce convertido.
<MoneyInput label="Valor da compra" rateGroup="viagem-2" ... />
<MoneyInput label="Taxa de entrega" rateGroup="viagem-2" ... />`}>
        <div className="grid g2">
          <MoneyInput label="Valor da compra" currencies={CURRENCIES} rateGroup="viagem-2" value={compra} onChange={(v) => setCompra(v)} />
          <MoneyInput label="Taxa de entrega" currencies={CURRENCIES} rateGroup="viagem-2" value={frete} onChange={(v) => setFrete(v)} />
        </div>
        <p className="t-small" style={{ marginTop: 14, color: 'var(--text-2)' }}>
          Troque um deles para euro, informe a cotação e marque “Guardar para todos os campos em euro”. Troque o outro para euro:
          ele já nasce convertido. A cotação própria de um campo vence a guardada; trocar de moeda zera a própria.
        </p>
      </Example>

      <Sub>Diálogo de cotação sozinho</Sub>
      <Example code={`
<RateDialog
  open={aberto}
  currency={dolar}
  defaultCurrency={real}
  amount={250}
  onConfirm={(r) => { setAberto(false); salvar(r); }}   // { rate, rateDate, save, convertedValue }
  onCancel={() => setAberto(false)}
/>`}>
        <div className="row" style={{ gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          <Button icon="exchange" onClick={() => setAberto(true)}>Informar cotação</Button>
          <code className="t-small">{res ? JSON.stringify(res) : 'Nenhuma cotação confirmada.'}</code>
        </div>
        <RateDialog
          open={aberto}
          currency={CURRENCIES[1]}
          defaultCurrency={CURRENCIES[0]}
          amount={250}
          onConfirm={(r) => { setAberto(false); setRes(r); }}
          onCancel={() => setAberto(false)}
        />
      </Example>
    </>
  );
}

/* ---------- Número ---------- */

export function Numero() {
  const [qtd, setQtd] = useState<number | null>(2);
  const [peso, setPeso] = useState<number | null>(1.5);
  const [porcoes, setPorcoes] = useState<number | null>(4);
  const [desconto, setDesconto] = useState<number | null>(10);
  const [livre, setLivre] = useState<number | null>(null);
  return (
    <Example code={`
<NumberInput label="Quantidade" min={0} max={99} suffix="un" value={qtd} onChange={setQtd} />
<NumberInput label="Peso" min={0} step={0.5} suffix="kg" value={peso} onChange={setPeso} />
<NumberInput label="Porções" min={1} max={12} value={porcoes} onChange={setPorcoes} />
<NumberInput label="Desconto" min={0} max={100} step={5} suffix="%" ... />`}>
      <div className="grid g3">
        <div style={{ display: 'grid', gap: 6 }}>
          <NumberInput label="Quantidade" min={0} max={99} suffix="un" value={qtd} onChange={setQtd} />
          <Out v={qtd} />
        </div>
        <div style={{ display: 'grid', gap: 6 }}>
          <NumberInput label="Peso" min={0} step={0.5} suffix="kg" value={peso} onChange={setPeso} />
          <Out v={peso} />
        </div>
        <div style={{ display: 'grid', gap: 6 }}>
          <NumberInput label="Porções" min={1} max={12} hint="De 1 a 12." value={porcoes} onChange={setPorcoes} />
          <Out v={porcoes} />
        </div>
        <div style={{ display: 'grid', gap: 6 }}>
          <NumberInput label="Desconto" min={0} max={100} step={5} suffix="%" value={desconto} onChange={setDesconto} />
          <Out v={desconto} />
        </div>
        <div style={{ display: 'grid', gap: 6 }}>
          <NumberInput label="Sem limites" value={livre} onChange={setLivre} placeholder="0" />
          <Out v={livre} />
        </div>
        <NumberInput label="Desabilitado" disabled value={3} onChange={() => {}} />
        <NumberInput size="sm" label="Pequeno" min={0} value={qtd} onChange={setQtd} />
        <NumberInput size="lg" label="Grande" min={0} value={qtd} onChange={setQtd} />
      </div>
    </Example>
  );
}

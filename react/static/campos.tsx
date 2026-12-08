/* ==========================================================
   Campos do kit para páginas HTML sem React (index.html).
   Gera campos/campos.js + campos/campos.css (npm run build:campos), com o React embutido.

   Uso:
     <link rel="stylesheet" href="campos/campos.css">
     <script src="campos/campos.js" defer></script>
     <div data-campo="data" data-label="Data da compra" data-name="data_compra"></div>

   data-campo: data · hora · data-hora · competencia · periodo · moeda · numero · calendario
   Os demais data-* viram propriedades do componente (data-max-range="30" → maxRange: 30;
   atributo sem valor → true). Com data-name, um <input type="hidden"> leva o valor no formulário.
   A cada mudança o elemento dispara o evento "campo-change" (detail: { value, ... }).
   ========================================================== */
import { StrictMode, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import '../src/react.css';
import '../src/datagrid.css';
import {
  Calendar, CURRENCIES, DateTimeInput, MoneyInput, NumberInput, clearSavedRates, getSavedRate, setSavedRate,
  type DateTimeKind,
} from '../src';

type Props = Record<string, unknown>;

const KINDS: Record<string, DateTimeKind> = {
  data: 'date', hora: 'time', 'data-hora': 'datetime', competencia: 'month', periodo: 'period',
};

/** data-readonly chega como `readonly`; o React espera `readOnly`. */
const ALIAS: Record<string, string> = { readonly: 'readOnly' };

/** Atributos que são números (o resto fica texto, menos true/false). */
const NUMERIC = new Set(['maxRange', 'step', 'decimals', 'rateDecimals', 'rateDisplayMin']);

function readProps(el: HTMLElement, kind: string): Props {
  const p: Props = {};
  for (const [k, raw] of Object.entries(el.dataset)) {
    if (k === 'campo' || raw === undefined) continue;
    let v: unknown = raw;
    if (raw === '' || raw === 'true') v = true;
    else if (raw === 'false') v = false;
    else if (NUMERIC.has(k) || ((kind === 'numero') && (k === 'min' || k === 'max' || k === 'value'))
      || (kind === 'moeda' && (k === 'value' || k === 'max'))) {
      const n = Number(raw.replace(',', '.'));
      v = Number.isFinite(n) ? n : raw;
    }
    p[ALIAS[k] ?? k] = v;
  }
  if (kind === 'moeda' && p.currencies !== undefined) {
    p.currencies = p.currencies === true || p.currencies === 'todas'
      ? CURRENCIES
      : JSON.parse(String(p.currencies));
  }
  return p;
}

function emit(el: HTMLElement, detail: Props) {
  el.dispatchEvent(new CustomEvent('campo-change', { detail, bubbles: true }));
}

/** Um campo montado: guarda o valor e repassa para o input escondido e para o evento. */
function Field({ el, kind, props }: { el: HTMLElement; kind: string; props: Props }) {
  const { name, value: initial, ...rest } = props;
  const isNumber = kind === 'moeda' || kind === 'numero';
  const [value, setValue] = useState<unknown>(isNumber ? (typeof initial === 'number' ? initial : null) : (initial ?? ''));
  const hidden = name ? <input type="hidden" name={String(name)} value={value === null || value === undefined ? '' : String(value)} /> : null;

  if (kind === 'calendario') {
    return (
      <>
        <Calendar
          {...(rest as object)}
          value={String(value ?? '')}
          onApply={(v) => { setValue(v); emit(el, { value: v }); }}
          onCancel={rest.cancel ? () => emit(el, { value: null, cancel: true }) : undefined}
        />
        {hidden}
      </>
    );
  }
  if (kind === 'moeda') {
    return (
      <>
        <MoneyInput {...(rest as object)} value={value as number | null} onChange={(v, d) => { setValue(v); emit(el, { ...d }); }} />
        {hidden}
      </>
    );
  }
  if (kind === 'numero') {
    return (
      <>
        <NumberInput {...(rest as object)} value={value as number | null} onChange={(v) => { setValue(v); emit(el, { value: v }); }} />
        {hidden}
      </>
    );
  }
  return (
    <>
      <DateTimeInput
        {...(rest as object)}
        type={KINDS[kind] ?? 'date'}
        value={String(value ?? '')}
        onChange={(v, info) => { setValue(v); emit(el, { value: v, ...info }); }}
      />
      {hidden}
    </>
  );
}

const roots = new WeakMap<HTMLElement, Root>();

/** Monta (ou remonta) um campo em `el`. `props` soma-se aos data-* do elemento. */
function mount(el: HTMLElement, kind = el.dataset.campo ?? 'data', props: Props = {}) {
  let root = roots.get(el);
  if (!root) { root = createRoot(el); roots.set(el, root); }
  const all = { ...readProps(el, kind), ...props };
  root.render(
    <StrictMode>
      <Field key={JSON.stringify(all)} el={el} kind={kind} props={all} />
    </StrictMode>,
  );
  return { update: (p: Props) => mount(el, kind, { ...props, ...p }), unmount: () => { root!.unmount(); roots.delete(el); } };
}

/** Monta todo [data-campo] dentro de `root` que ainda não foi montado. */
function init(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-campo]').forEach((el) => { if (!roots.has(el)) mount(el); });
}

const api = { init, mount, CURRENCIES, setSavedRate, getSavedRate, clearSavedRates };
(window as unknown as { MartinsCampos: typeof api }).MartinsCampos = api;

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init());
else init();

export default api;

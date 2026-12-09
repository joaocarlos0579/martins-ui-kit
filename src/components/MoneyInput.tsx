import {
  forwardRef, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore,
  type InputHTMLAttributes, type KeyboardEvent,
} from 'react';
import { cx } from '../cx';
import { Button } from './Button';
import { Checkbox } from './Choice';
import { FieldShell, type FieldCommon } from './Field';
import { Icon } from './Icon';
import { Modal, Tooltip } from './Overlay';
import { Popover } from './DataGrid/Popover';
import { DateTimeInput, type FieldSize } from './DateTimeInput';
import { formatTime, nowHms, todayIso, valueToText } from './datetime';
import {
  CURRENCIES, compareRate, convert, fold, formatAmount, formatRate, getSavedRate, nameOf, normalizeRate, ofThe, pluralOf,
  ratesVersion, setSavedRate, subscribeRates, type Currency,
} from './money';

/* ======================= Diálogo de cotação ======================= */

export interface RateDialogResult {
  /** Cotação em texto decimal exato, com ponto ("5.45"). */
  rate: string;
  /** dd/mm/aaaa hh:mm:ss, ou null sem o campo de data. */
  rateDate: string | null;
  /** Caixa "Guardar para todos os campos" marcada. */
  save: boolean;
  /** Valor convertido para a moeda padrão, ou null sem valor. */
  convertedValue: number | null;
}

export interface RateDraft { rate: string; at: string; save: boolean }

export interface RateDialogProps {
  open: boolean;
  /** Moeda da cotação. */
  currency: Currency;
  /** Moeda padrão (para onde converte). */
  defaultCurrency: Currency;
  /** Valor da conferência. Sem ele, a conta usa 1 unidade com o rótulo "Exemplo". */
  amount?: number | null;
  /** Cotação inicial. */
  rate?: number | string | null;
  /** Data e hora iniciais (`aaaa-mm-ddTHH:MM:SS`). Padrão: agora. */
  rateAt?: string | null;
  /** Pede a data e a hora da cotação. Padrão true. */
  rateDate?: boolean;
  /** Casas aceitas no campo Cotação (padrão 10; a 11ª é ignorada). */
  rateDecimals?: number;
  /** Casas mínimas na leitura (padrão 4): 5,45 lê "5,4500". */
  rateDisplayMin?: number;
  /** Teto da cotação. */
  rateMax?: number | string;
  /** Mostra a caixa "Guardar para todos os campos em …". */
  showSave?: boolean;
  /** A caixa já vem marcada. */
  saved?: boolean;
  onConfirm: (r: RateDialogResult) => void;
  /** Cancelar, Esc, X ou clique fora. Recebe o rascunho, para reabrir como estava. */
  onCancel: (draft: RateDraft) => void;
}

const nowIso = () => `${todayIso()}T${formatTime(nowHms(), true)}`;

/** Diálogo para informar a cotação de uma moeda, com data e hora e a conta de conferência. */
export function RateDialog({
  open, currency, defaultCurrency, amount, rate, rateAt, rateDate = true, rateDecimals = 10, rateDisplayMin = 4,
  rateMax, showSave, saved, onConfirm, onCancel,
}: RateDialogProps) {
  const initRate = normalizeRate(rate ?? null);
  const [text, setText] = useState(initRate ? formatRate(initRate, rateDisplayMin) : '');
  const [at, setAt] = useState(rateAt || nowIso());
  const [atText, setAtText] = useState('');
  const [save, setSave] = useState(!!saved);
  const [touched, setTouched] = useState({ rate: false, at: false });
  const rateRef = useRef<HTMLInputElement>(null);
  const atRef = useRef<HTMLInputElement>(null);
  const ids = useId();

  // Reabre com os valores recebidos.
  useEffect(() => {
    if (!open) return;
    const r = normalizeRate(rate ?? null);
    setText(r ? formatRate(r, rateDisplayMin) : '');
    setAt(rateAt || nowIso());
    setAtText('');
    setSave(!!saved);
    setTouched({ rate: false, at: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const r = normalizeRate(text);
  const max = normalizeRate(rateMax ?? null);
  let rateErr: string | undefined;
  if (!r) rateErr = 'Informe a cotação.';
  else if (compareRate(r, '0') === 0) rateErr = 'A cotação deve ser maior que zero.';
  else if (max && compareRate(r, max) > 0) rateErr = `A cotação não pode exceder ${formatRate(max, rateDisplayMin)}.`;

  let atErr: string | undefined;
  if (rateDate) {
    if (!at && !atText) atErr = 'Informe a data e a hora da cotação.';
    else if (!at) atErr = 'Data e hora inválidas.';
    else {
      const [d, t] = at.split('T');
      const [y, mo, da] = d.split('-').map(Number);
      const [h, mi, s = 0] = t.split(':').map(Number);
      if (new Date(y, mo - 1, da, h, mi, s).getTime() > Date.now() + 60_000) atErr = 'A data da cotação não pode ser futura.';
    }
  }

  const base = amount ?? 1;
  const result = r && !rateErr ? convert(base, r) : null;

  function confirm() {
    setTouched({ rate: true, at: true });
    if (rateErr) { rateRef.current?.focus(); return; }
    if (atErr) { atRef.current?.focus(); return; }
    onConfirm({
      rate: r,
      rateDate: rateDate ? valueToText('datetime', at, { seconds: true }).text : null,
      save: !!showSave && save,
      convertedValue: amount === null || amount === undefined ? null : convert(amount, r),
    });
  }

  function onRateType(raw: string) {
    let s = raw.replace(/[^\d,.]/g, '');
    const comma = s.indexOf(',');
    if (comma >= 0) {
      const frac = s.slice(comma + 1).replace(/[,.]/g, '').slice(0, rateDecimals);
      s = `${s.slice(0, comma)},${frac}`;
    }
    setText(s);
    setTouched((t) => ({ ...t, rate: true }));
  }

  const enter = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) { e.preventDefault(); confirm(); }
  };
  const cancel = () => onCancel({ rate: text, at, save });

  return (
    <Modal
      open={open}
      onClose={cancel}
      style={{ maxWidth: 640, position: 'relative' }}
      title={<span className="mk-rate-title"><span className="mk-rate-ico"><Icon name="exchange" /></span>Cotação {ofThe(currency)}</span>}
      actions={
        <>
          <Button variant="ghost" onClick={cancel}>Cancelar</Button>
          <Button onClick={confirm}>Usar esta cotação</Button>
          <button type="button" className="mk-rate-x" aria-label="Fechar" title="Fechar" onClick={cancel}><Icon name="x" /></button>
        </>
      }
    >
      <div className="mk-rate">
        <div className={cx('mk-rate-fields', !rateDate && 'is-one')}>
          <div className="field">
            <label htmlFor={`${ids}-r`}>Cotação <span className="mk-req" aria-hidden="true">*</span></label>
            <span className="mk-rate-help" id={`${ids}-rh`}>Quanto vale {currency.symbol} 1 em {pluralOf(defaultCurrency)}.</span>
            <input
              ref={rateRef}
              id={`${ids}-r`}
              className={cx('input', touched.rate && rateErr && 'is-error')}
              inputMode="decimal"
              autoComplete="off"
              placeholder="0,0000"
              value={text}
              aria-required="true"
              aria-invalid={touched.rate && rateErr ? true : undefined}
              aria-describedby={`${ids}-rh${touched.rate && rateErr ? ` ${ids}-re` : ''}`}
              onChange={(e) => onRateType(e.target.value)}
              onPaste={(e) => {
                // "5.4512", "R$ 5,4512" e "5,4512" valem o mesmo; ponto sem vírgula é a casa decimal.
                e.preventDefault();
                let p = e.clipboardData.getData('text').replace(/[^\d,.]/g, '');
                if (!p.includes(',') && (p.match(/\./g) ?? []).length === 1) p = p.replace('.', ',');
                onRateType(p);
              }}
              onBlur={() => { if (r && !rateErr) setText(formatRate(r, rateDisplayMin)); setTouched((t) => ({ ...t, rate: true })); }}
              onKeyDown={enter}
            />
            {touched.rate && rateErr && <span className="hint err" id={`${ids}-re`} role="alert">{rateErr}</span>}
          </div>
          {rateDate && (
            <div className="mk-rate-at">
              <DateTimeInput
                ref={atRef}
                type="datetime"
                seconds
                max="hoje"
                label={<>Data e hora da cotação <span className="mk-req" aria-hidden="true">*</span></>}
                hint="Momento a que esta cotação se refere."
                aria-required="true"
                value={at}
                presets
                onChange={(v, info) => { setAt(v); setAtText(info.text); setTouched((t) => ({ ...t, at: true })); }}
                error={touched.at ? atErr : undefined}
                onKeyDown={enter}
              />
            </div>
          )}
        </div>

        <div className="mk-rate-diagram" role="group" aria-label="Conferência da conta">
          <div>
            <span className="mk-rate-lbl">{amount === null || amount === undefined ? 'Exemplo' : 'Valor informado'}</span>
            <b>{currency.symbol} {formatAmount(base)}</b>
          </div>
          <span className="mk-rate-arrow" aria-hidden="true">→</span>
          <div>
            <span className="mk-rate-lbl">Em {nameOf(defaultCurrency)}</span>
            {result === null
              ? <><b className="is-muted" aria-hidden="true">{defaultCurrency.symbol} -,--</b><span className="mk-sr">Sem resultado</span></>
              : <b>{defaultCurrency.symbol} {formatAmount(result)}</b>}
          </div>
        </div>

        {showSave && (
          <Checkbox
            label={`Guardar para todos os campos em ${nameOf(currency)}`}
            checked={save}
            onChange={(e) => setSave(e.target.checked)}
          />
        )}
      </div>
    </Modal>
  );
}

/* ======================= Campo de moeda ======================= */

export interface MoneyChange {
  value: number | null;
  currency: string;
  /** Cotação em uso: "1" na moeda padrão, null se falta. */
  rate: string | null;
  rateDate: string | null;
  /** Valor na moeda padrão (2 casas, arredondando para longe do zero), ou null. */
  convertedValue: number | null;
  /** `own` cotação deste campo · `saved` guardada no grupo · null na moeda padrão ou sem cotação. */
  rateSource: 'own' | 'saved' | null;
}

export interface MoneyInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'size' | 'max'>,
    FieldCommon {
  /** Valor em unidades da moeda (1200 = 1.200,00), ou null com o campo vazio. */
  value: number | null;
  /** A cada digitação, troca de moeda e cotação confirmada. */
  onChange: (value: number | null, detail: MoneyChange) => void;
  /** Catálogo. Com uma moeda só (padrão: só o real), o símbolo vira prefixo fixo, sem seletor nem cotação. */
  currencies?: Currency[];
  /** Código da moeda inicial. Padrão: a moeda `default`. */
  currency?: string;
  /** Cotação própria inicial e a data dela (`aaaa-mm-ddTHH:MM:SS`). */
  rate?: number | string;
  rateAt?: string;
  /** Pede data e hora da cotação. Padrão true. */
  rateDate?: boolean;
  rateDecimals?: number;
  rateDisplayMin?: number;
  /** Teto da cotação. */
  rateMax?: number | string;
  /** Só a cotação fica somente leitura; o valor segue editável. */
  rateReadonly?: boolean;
  /** Clique no botão de cotação com `rateReadonly`. */
  onRateBlocked?: () => void;
  /** Campos do mesmo grupo compartilham a cotação guardada. Padrão: um grupo da página. */
  rateGroup?: string;
  /** Oferece "Guardar para todos os campos". Padrão true. */
  rateSave?: boolean;
  /** Trocar para moeda sem cotação abre o diálogo. Padrão true. */
  autoOpenRate?: boolean;
  /** false: esconde o seletor e deixa o símbolo fixo. */
  currencySelector?: boolean;
  /** Aceita valor negativo: tecle "-" para trocar o sinal. */
  allowNegative?: boolean;
  /** Valor máximo (em módulo). */
  max?: number;
  size?: FieldSize;
}

const DEFAULT_CATALOG = [CURRENCIES[0]];

/**
 * Campo de valor em dinheiro, digitado como em caixa registradora (1234 → 12,34).
 * Com mais de uma moeda no catálogo: seletor de moeda com busca à esquerda, botão de
 * cotação à direita e, abaixo do campo, quanto o valor dá na moeda padrão.
 */
export const MoneyInput = forwardRef<HTMLInputElement, MoneyInputProps>(function MoneyInput(
  {
    label, hint, error, success, id, className, fieldClassName, value, onChange, currencies = DEFAULT_CATALOG, currency,
    rate, rateAt, rateDate = true, rateDecimals = 10, rateDisplayMin = 4, rateMax, rateReadonly, onRateBlocked,
    rateGroup = 'pagina', rateSave = true, autoOpenRate = true, currencySelector, allowNegative, max, size = 'md',
    disabled, readOnly, onKeyDown, ...rest
  },
  ref,
) {
  const auto = useId();
  const fid = id ?? auto;
  const def = currencies.find((c) => c.default) ?? currencies[0];
  const [code, setCode] = useState(currency ?? def.value);
  const cur = currencies.find((c) => c.value === code) ?? def;
  const isDefault = cur.value === def.value;
  const selector = (currencySelector ?? true) && currencies.length > 1;

  const [own, setOwn] = useState<{ rate: string; at: string | null } | null>(() => {
    const r = normalizeRate(rate ?? null);
    return r ? { rate: r, at: rateAt ?? null } : null;
  });
  const drafts = useRef(new Map<string, { rate: string; at: string; save: boolean }>());
  const [listOpen, setListOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [hi, setHi] = useState(0);
  const [dialog, setDialog] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement | null>(null);
  const curBtn = useRef<HTMLButtonElement>(null);
  const rateBtn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const caretEnd = useRef(false);

  useSyncExternalStore(subscribeRates, ratesVersion, ratesVersion);
  // Guardar uma cotação no grupo apaga as próprias da mesma moeda nos outros campos.
  useEffect(() => subscribeRates((e) => {
    if (e && e.group === rateGroup && e.code === code) setOwn(null);
  }), [rateGroup, code]);

  const saved = isDefault ? null : getSavedRate(rateGroup, cur.value);
  const eff = isDefault
    ? { rate: '1', at: null as string | null, source: null as MoneyChange['rateSource'] }
    : own ? { rate: own.rate, at: own.at, source: 'own' as const }
      : saved ? { rate: saved.rate, at: saved.rateDate, source: 'saved' as const } : null;

  function detail(v: number | null, c: Currency = cur, e = eff): MoneyChange {
    const isDef = c.value === def.value;
    return {
      value: v,
      currency: c.value,
      rate: e?.rate ?? null,
      rateDate: e?.at ?? null,
      convertedValue: v === null || !e ? null : isDef ? v : convert(v, e.rate),
      rateSource: isDef ? null : e?.source ?? null,
    };
  }

  /* ---------- valor ---------- */

  const shown = value === null ? '' : `${value < 0 ? '-' : ''}${formatAmount(Math.abs(value))}`;

  useLayoutEffect(() => {
    if (!caretEnd.current || !input.current) return;
    caretEnd.current = false;
    const n = input.current.value.length;
    input.current.setSelectionRange(n, n);
  });

  function type(raw: string) {
    const digits = raw.replace(/\D/g, '').replace(/^0+/, '').slice(0, 15);
    if (!digits) { onChange(null, detail(null)); return; }
    const neg = !!allowNegative && raw.includes('-');
    const v = (neg ? -1 : 1) * (parseInt(digits, 10) / 100);
    if (max !== undefined && Math.abs(v) > max) return;
    caretEnd.current = true;
    onChange(v, detail(v));
  }

  function key(e: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(e);
    if (e.defaultPrevented || readOnly) return;
    if (allowNegative && (e.key === '-' || e.key === '+')) {
      e.preventDefault();
      if (value === null) return;
      const v = e.key === '-' ? -value : Math.abs(value);
      caretEnd.current = true;
      onChange(v, detail(v));
    }
  }

  /* ---------- moeda ---------- */

  const q = fold(query.trim());
  const found = currencies.filter((c) => !q || fold(c.label).includes(q) || c.value.toLowerCase().includes(q) || fold(c.symbol).includes(q));

  function openList() {
    if (disabled || readOnly) return;
    setQuery('');
    setHi(Math.max(0, currencies.findIndex((c) => c.value === code)));
    setListOpen(true);
  }

  useEffect(() => {
    if (!listOpen) return;
    list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [listOpen, hi]);

  function choose(c: Currency) {
    setListOpen(false);
    input.current?.focus();
    if (c.value === code) return;
    setCode(c.value);
    setOwn(null); // trocar de moeda zera a cotação própria
    const s = c.value === def.value ? null : getSavedRate(rateGroup, c.value);
    const e = c.value === def.value ? { rate: '1', at: null, source: null } : s ? { rate: s.rate, at: s.rateDate, source: 'saved' as const } : null;
    onChange(value, detail(value, c, e));
    if (autoOpenRate && c.value !== def.value && !s && !rateReadonly && !readOnly) setTimeout(() => setDialog(true), 0);
  }

  function listKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi((i) => Math.min(found.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((i) => Math.max(0, i - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (found[hi]) choose(found[hi]); }
    else if (e.key === 'Tab') { e.preventDefault(); setListOpen(false); input.current?.focus(); }
  }

  /* ---------- cotação ---------- */

  function openRate() {
    if (disabled || readOnly) return;
    if (rateReadonly) { onRateBlocked?.(); return; }
    setDialog(true);
  }

  const draft = drafts.current.get(code);
  const rateLabel = eff && !isDefault
    ? `Cotação ${ofThe(cur)}: ${formatRate(eff.rate, rateDisplayMin)}${eff.at ? `, de ${eff.at}` : ''} (${eff.source === 'own' ? 'só deste campo' : 'guardada'})`
    : `Informar a cotação ${ofThe(cur)}`;

  /* ---------- mensagem de conversão ---------- */

  let conv: { text: string; warn: boolean } | null = null;
  if (!isDefault) {
    if (!eff) conv = { text: `Informe a cotação para saber quanto isto dá em ${nameOf(def)}.`, warn: value !== null };
    else if (value === null) conv = { text: `Cotação de ${formatRate(eff.rate, rateDisplayMin)}.`, warn: false };
    else {
      conv = {
        text: `${cur.symbol} ${formatAmount(value)} equivale a ${def.symbol} ${formatAmount(convert(value, eff.rate))}, pela cotação de ${formatRate(eff.rate, rateDisplayMin)}.`,
        warn: false,
      };
    }
  }

  // Leitor de tela: anuncia a conta ~500 ms depois da última tecla, sem inundar.
  const [spoken, setSpoken] = useState('');
  useEffect(() => {
    const t = window.setTimeout(() => setSpoken(conv?.text ?? ''), 500);
    return () => clearTimeout(t);
  }, [conv?.text]);

  const describedBy = [`${fid}-cur`, conv && `${fid}-conv`, (error || success || hint) && `${fid}-hint`].filter(Boolean).join(' ');
  const err = error;

  return (
    <FieldShell id={fid} label={label} hint={hint} error={err} success={err ? undefined : success} className={fieldClassName}>
      <div className={cx('mk-money', `mk-sz-${size}`, selector && 'has-selector', !isDefault && 'has-rate')} ref={wrap}>
        {selector ? (
          <button
            ref={curBtn}
            type="button"
            className="mk-cur-btn"
            aria-haspopup="listbox"
            aria-expanded={listOpen}
            aria-label={`Moeda: ${cur.label}`}
            title={`Moeda: ${cur.label}`}
            disabled={disabled}
            aria-disabled={readOnly || undefined}
            onClick={() => (listOpen ? setListOpen(false) : openList())}
            onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); openList(); } }}
          >
            <span>{cur.symbol}</span>
            <Icon name={listOpen ? 'chevu' : 'chevd'} />
          </button>
        ) : (
          <span className="mk-prefix" aria-hidden="true">{cur.symbol}</span>
        )}
        <input
          ref={(el) => {
            input.current = el;
            if (typeof ref === 'function') ref(el);
            else if (ref) ref.current = el;
          }}
          id={fid}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className={cx('input', err ? 'is-error' : success ? 'is-ok' : undefined, className)}
          placeholder="0,00"
          value={shown}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={err ? true : undefined}
          aria-describedby={describedBy}
          onChange={(e) => type(e.target.value)}
          onKeyDown={key}
          {...rest}
        />
        {!isDefault && (
          <Tooltip content={rateLabel}>
            <button
              ref={rateBtn}
              type="button"
              className={cx('mk-rate-btn', !eff && 'is-pending')}
              aria-label={rateLabel}
              aria-haspopup={readOnly || rateReadonly ? undefined : 'dialog'}
              aria-expanded={dialog}
              aria-disabled={readOnly || rateReadonly || undefined}
              disabled={disabled}
              onClick={openRate}
            >
              <Icon name="exchange" />
            </button>
          </Tooltip>
        )}
        <span className="mk-sr" id={`${fid}-cur`}>Em {nameOf(cur)}</span>
      </div>

      {conv && (
        <span className={cx('hint mk-conv', conv.warn && 'is-warn')} id={`${fid}-conv`}>
          <Icon name={conv.warn ? 'alert' : 'info'} />
          {conv.text}
        </span>
      )}
      <span className="mk-sr" aria-live="polite">{spoken}</span>

      {selector && (
        <Popover
          anchor={wrap.current}
          open={listOpen}
          onClose={() => { setListOpen(false); curBtn.current?.focus(); }}
          label="Escolher a moeda"
          className="mk-cur-pop"
        >
          <div className="mk-cur-search">
            <Icon name="search" />
            <input
              className="input"
              placeholder="Buscar moeda ou código"
              aria-label="Buscar moeda ou código"
              role="combobox"
              aria-expanded="true"
              aria-controls={`${fid}-list`}
              aria-activedescendant={found[hi] ? `${fid}-o-${found[hi].value}` : undefined}
              value={query}
              onChange={(e) => { setQuery(e.target.value); setHi(0); }}
              onKeyDown={listKey}
            />
          </div>
          {found.length > 0 ? (
            <ul ref={list} className="mk-cur-list" role="listbox" id={`${fid}-list`} aria-label="Moedas">
              {found.map((c, i) => (
                <li
                  key={c.value}
                  id={`${fid}-o-${c.value}`}
                  role="option"
                  aria-selected={i === hi}
                  className={cx(c.value === code && 'is-current')}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setHi(i)}
                  onClick={() => choose(c)}
                >
                  <code>{c.value}</code>
                  <span>{c.label}</span>
                  <span className="mk-cur-sym">{c.symbol}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mk-cur-empty"><Icon name="search" />Nenhuma moeda encontrada.</div>
          )}
        </Popover>
      )}

      {!isDefault && (
        <RateDialog
          open={dialog}
          currency={cur}
          defaultCurrency={def}
          amount={value}
          rate={own?.rate ?? draft?.rate ?? saved?.rate ?? null}
          rateAt={own?.at ? brToIsoDateTime(own.at) : draft?.at ?? (saved?.rateDate ? brToIsoDateTime(saved.rateDate) : null)}
          rateDate={rateDate}
          rateDecimals={rateDecimals}
          rateDisplayMin={rateDisplayMin}
          rateMax={rateMax}
          showSave={rateSave}
          saved={eff?.source === 'saved' || draft?.save}
          onCancel={(d) => { drafts.current.set(code, d); setDialog(false); rateBtn.current?.focus(); }}
          onConfirm={(r) => {
            drafts.current.delete(code);
            setDialog(false);
            rateBtn.current?.focus();
            let e: { rate: string; at: string | null; source: 'own' | 'saved' };
            if (r.save) {
              setSavedRate(rateGroup, code, r.rate, r.rateDate);
              setOwn(null);
              e = { rate: r.rate, at: r.rateDate, source: 'saved' };
            } else {
              setOwn({ rate: r.rate, at: r.rateDate });
              e = { rate: r.rate, at: r.rateDate, source: 'own' };
            }
            onChange(value, detail(value, cur, e));
          }}
        />
      )}
    </FieldShell>
  );
});

/** dd/mm/aaaa hh:mm[:ss] → aaaa-mm-ddTHH:MM:SS (o que o campo de data e hora do diálogo recebe). */
function brToIsoDateTime(s: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})(?::(\d{2}))?$/.exec(s);
  return m ? `${m[3]}-${m[2]}-${m[1]}T${m[4]}:${m[5]}:${m[6] ?? '00'}` : s.includes('T') ? s : null;
}

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../cx';
import { Button } from './Button';
import { Icon } from './Icon';
import {
  addDays, addMonths, diffDays, formatTime, inLimits, isoToBr, monthLong, monthShort, monthTitle, nowHms, pad2,
  parseIsoDate, parseTime, resolveLimit, toIsoDate, todayIso, weekStart, type Hms,
} from './datetime';

export type CalendarMode = 'date' | 'month' | 'range' | 'time' | 'datetime';

export interface CalendarProps {
  /** `date` data · `month` competência · `range` período · `time` hora · `datetime` data e hora. */
  mode?: CalendarMode;
  /**
   * Valor do modo: `aaaa-mm-dd`, `aaaa-mm`, `aaaa-mm-dd/aaaa-mm-dd`, `HH:MM[:SS]`
   * ou `aaaa-mm-ddTHH:MM[:SS]`.
   */
  value?: string;
  /** Escolha confirmada: clique no dia ou no mês (date, month) ou Aplicar (range, time, datetime). */
  onApply: (value: string) => void;
  /** Mostra o botão Cancelar. */
  onCancel?: () => void;
  /** Primeira e última data aceitas: ISO, `dd/mm/aaaa` ou `hoje`. Os dias fora delas nascem desabilitados. */
  min?: string;
  max?: string;
  /** Período: número máximo de dias entre início e fim (contando os dois). */
  maxRange?: number;
  /** Coluna de segundos (time, datetime). */
  seconds?: boolean;
  /** Formato 12h com AM/PM nos seletores de hora. O valor continua em 24h. */
  ampm?: boolean;
  /** Hora inicial dos seletores quando o valor não traz hora (`HH:MM[:SS]`). Padrão 00:00. */
  defaultTime?: string;
  /** Coluna de atalhos (Hoje, Ontem... ou Esta semana, Este mês...). Padrão true. */
  presets?: boolean;
  /** Foca o painel ao montar (o dia escolhido, o mês ou a hora). */
  autoFocus?: boolean;
  locale?: string;
  className?: string;
}

interface DayState { sel: boolean; inRange: boolean; start: boolean; end: boolean; disabled: boolean }

/**
 * Painel de calendário com cinco modos. Semana começando na segunda, título que alterna
 * dias → meses → anos, atalhos de data e de período, limites (min, max, maxRange) e
 * seletores de hora com segundos e AM/PM opcionais.
 *
 * Teclado: setas mudam o dia; Home/End vão ao início e ao fim da semana; PageUp/PageDown
 * mudam o mês (com Shift, o ano); H escolhe hoje (ou agora). Nos seletores de hora, setas
 * para cima e para baixo mudam o número.
 */
export function Calendar({
  mode = 'date', value = '', onApply, onCancel, maxRange, seconds = false, ampm = false, defaultTime, presets = true,
  autoFocus, locale = 'pt-BR', className, ...limits
}: CalendarProps) {
  const min = resolveLimit(limits.min), max = resolveLimit(limits.max);
  const today = todayIso();
  const baseTime: Hms = parseTime(defaultTime) ?? { h: 0, m: 0, s: 0 };

  const [date, setDate] = useState(() => {
    const d = mode === 'datetime' ? value.slice(0, 10) : value;
    return (mode === 'date' || mode === 'datetime') && parseIsoDate(d) ? d : '';
  });
  const [time, setTime] = useState<Hms>(() =>
    (mode === 'time' ? parseTime(value) : mode === 'datetime' ? parseTime(value.slice(11)) : null) ?? baseTime);
  const [start, setStart] = useState(() => (mode === 'range' && parseIsoDate(value.split('/')[0]) ? value.split('/')[0] : ''));
  const [end, setEnd] = useState(() => (mode === 'range' && parseIsoDate(value.split('/')[1]) ? value.split('/')[1] : ''));
  const [hover, setHover] = useState('');
  const [preset, setPreset] = useState('');
  // `jump` remonta as grades para mostrar uma data escolhida por atalho.
  const [view, setView] = useState(() => {
    if (mode === 'month' && /^\d{4}-\d{2}$/.test(value)) return `${value}-01`;
    return date || start || today;
  });
  const [jump, setJump] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoFocus && mode === 'time') root.current?.querySelector<HTMLInputElement>('.mk-spin-input')?.focus();
  }, [autoFocus, mode]);

  function show(iso: string) { setView(iso); setJump((n) => n + 1); }

  /* ---------- dias ---------- */

  const lo = start && (end || hover) ? (start < (end || hover) ? start : end || hover) : start;
  const hi = start && (end || hover) ? (start < (end || hover) ? end || hover : start) : '';

  function dayState(iso: string): DayState {
    let disabled = !inLimits(iso, min, max);
    if (mode === 'range' && maxRange && start && !end && Math.abs(diffDays(start, iso)) + 1 > maxRange) disabled = true;
    if (mode === 'range') {
      const band = !!hi && hi !== lo;
      return {
        sel: iso === start || iso === end,
        inRange: band && iso > lo && iso < hi,
        start: band && iso === lo,
        end: band && iso === hi,
        disabled,
      };
    }
    return { sel: iso === date, inRange: false, start: false, end: false, disabled };
  }

  function pickDay(iso: string) {
    if (mode === 'date') { onApply(iso); return; }
    if (mode === 'datetime') { setDate(iso); return; }
    setPreset('');
    if (!start || end) { setStart(iso); setEnd(''); }
    else if (iso < start) { setEnd(start); setStart(iso); }
    else setEnd(iso);
    setHover('');
  }

  /* ---------- atalhos ---------- */

  type Preset = { key: string; label: string; start: string; end: string; disabled: boolean };
  const presetList: Preset[] = [];
  if (presets && (mode === 'date' || mode === 'datetime')) {
    const items: Array<[string, string, string]> = [
      ['hoje', mode === 'datetime' ? 'Agora' : 'Hoje', today],
      ['ontem', 'Ontem', addDays(today, -1)],
      ['amanha', 'Amanhã', addDays(today, 1)],
      ['semana', 'Há uma semana', addDays(today, -7)],
      ['mes', 'Há um mês', addMonths(today, -1)],
      ['ano', 'Há um ano', addMonths(today, -12)],
    ];
    for (const [key, label, iso] of items) presetList.push({ key, label, start: iso, end: iso, disabled: !inLimits(iso, min, max) });
  }
  if (presets && mode === 'range') {
    const d = parseIsoDate(today)!;
    const y = d.getFullYear(), m = d.getMonth(), q = Math.floor(m / 3) * 3;
    const ws = weekStart(today);
    const monthRange = (yy: number, mm: number, n = 1): [string, string] =>
      [toIsoDate(new Date(yy, mm, 1)), toIsoDate(new Date(yy, mm + n, 0))];
    const items: Array<[string, string, [string, string]]> = [
      ['hoje', 'Hoje', [today, today]],
      ['semana', 'Esta semana', [ws, addDays(ws, 6)]],
      ['semana-passada', 'Semana passada', [addDays(ws, -7), addDays(ws, -1)]],
      ['mes', 'Este mês', monthRange(y, m)],
      ['mes-passado', 'Mês passado', monthRange(y, m - 1)],
      ['trimestre', 'Este trimestre', monthRange(y, q, 3)],
      ['trimestre-passado', 'Último trimestre', monthRange(y, q - 3, 3)],
      ['ano', 'Este ano', monthRange(y, 0, 12)],
      ['ano-passado', 'Ano passado', monthRange(y - 1, 0, 12)],
    ];
    for (const [key, label, [s0, e0]] of items) {
      // A parte do atalho que passa do limite é aparada (com max = hoje, "Este mês" vai até hoje).
      const s = min && s0 < min ? min : s0;
      const e = max && e0 > max ? max : e0;
      const disabled = s > e || (!!maxRange && diffDays(s, e) + 1 > maxRange);
      presetList.push({ key, label, start: s, end: e, disabled });
    }
  }

  function applyPreset(p: Preset) {
    if (p.disabled) return;
    if (mode === 'date') { onApply(p.start); return; }
    if (mode === 'datetime') {
      setDate(p.start);
      if (p.key === 'hoje') setTime(nowHms());
      show(p.start);
      return;
    }
    setStart(p.start); setEnd(p.end); setPreset(p.key); setHover('');
    show(p.start);
  }

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey
      && (e.target as HTMLElement).tagName !== 'INPUT' && (mode === 'date' || mode === 'datetime')) {
      e.preventDefault();
      const p = presetList.find((x) => x.key === 'hoje');
      if (p) applyPreset(p);
    }
  }

  /* ---------- confirmar ---------- */

  const hasApply = mode === 'range' || mode === 'time' || mode === 'datetime';
  const canApply = mode === 'range' ? !!(start && end) : mode === 'datetime' ? !!date : true;
  function apply() {
    if (!canApply) return;
    if (mode === 'range') onApply(`${start}/${end}`);
    else if (mode === 'time') onApply(formatTime(time, seconds));
    else onApply(`${date}T${formatTime(time, seconds)}`);
  }

  let status: ReactNode = null;
  if (mode === 'date') status = 'Selecione uma data';
  else if (mode === 'month') status = 'Selecione o mês';
  else if (mode === 'datetime') status = date ? `${isoToBr(date)} ${formatTime(time, seconds)}` : 'Selecione data e hora';
  else if (mode === 'range') {
    if (!start) status = <span className="mk-calp-cue">Selecione a data inicial</span>;
    else if (!end) {
      status = (
        <>
          <b>{isoToBr(start)}</b>
          <span className="mk-calp-arrow" aria-hidden="true">→</span>
          <span className="mk-calp-cue">selecione a data final</span>
        </>
      );
    } else {
      const n = diffDays(start, end) + 1;
      status = (
        <button type="button" className="mk-calp-reset" onClick={() => { setStart(''); setEnd(''); setPreset(''); }} title="Recomeçar a seleção">
          <b>{start === end ? isoToBr(start) : `${isoToBr(start)} a ${isoToBr(end)}`}</b>
          <span className="mk-calp-count">{n === 1 ? '1 dia' : `${n} dias`}</span>
        </button>
      );
    }
  }

  const blocks = mode === 'range' ? [view, addMonths(view, 1)] : [view];

  return (
    <div ref={root} className={cx('mk-calp', `mk-calp--${mode}`, className)} onKeyDown={onKey}>
      {presetList.length > 0 && (
        <div className="mk-calp-chips" role="group" aria-label="Atalhos">
          {presetList.map((p, i) => (
            <button
              key={p.key}
              type="button"
              className={cx('mk-calp-chip', preset === p.key && 'is-on')}
              aria-pressed={mode === 'range' ? preset === p.key : undefined}
              disabled={p.disabled}
              title={i === 0 && mode !== 'range' ? 'Atalho do teclado: H' : undefined}
              onClick={() => applyPreset(p)}
            >
              {p.label}
              {i === 0 && mode !== 'range' && <kbd className="mk-kbd" aria-hidden="true">H</kbd>}
            </button>
          ))}
        </div>
      )}
      <div className="mk-calp-main">
        {status && <div className="mk-calp-status" aria-live="polite">{status}</div>}
        <div className="mk-calp-body">
          {mode !== 'time' && (
            <div className={cx('mk-calp-blocks', blocks.length > 1 && 'is-two')}>
              {blocks.map((b, i) => (
                <MonthBlock
                  key={`${jump}-${i}`}
                  initial={b}
                  monthMode={mode === 'month'}
                  selectedMonth={mode === 'month' ? value : ''}
                  today={today}
                  min={min}
                  max={max}
                  locale={locale}
                  dayState={dayState}
                  onPickDay={pickDay}
                  onPickMonth={onApply}
                  onHover={mode === 'range' && start && !end ? setHover : undefined}
                  autoFocus={!!autoFocus && i === 0 && jump === 0}
                  className={i > 0 ? 'mk-calp-second' : undefined}
                />
              ))}
            </div>
          )}
          {(mode === 'time' || mode === 'datetime') && (
            <TimeSpinners value={time} onChange={setTime} seconds={seconds} ampm={ampm} />
          )}
        </div>
        {(onCancel || hasApply) && (
          <div className="mk-calp-foot">
            {onCancel && <Button variant="ghost" size="sm" icon="xc" onClick={onCancel}>Cancelar</Button>}
            {hasApply && <Button size="sm" disabled={!canApply} onClick={apply}>Aplicar</Button>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- um mês (dias, meses ou anos) ---------------- */

interface MonthBlockProps {
  initial: string;
  monthMode: boolean;
  selectedMonth: string;
  today: string;
  min?: string;
  max?: string;
  locale: string;
  dayState: (iso: string) => DayState;
  onPickDay: (iso: string) => void;
  onPickMonth: (ym: string) => void;
  onHover?: (iso: string) => void;
  autoFocus: boolean;
  className?: string;
}

type View = 'days' | 'months' | 'years';

function MonthBlock({
  initial, monthMode, selectedMonth, today, min, max, locale, dayState, onPickDay, onPickMonth, onHover, autoFocus, className,
}: MonthBlockProps) {
  const [active, setActive] = useState(initial);
  const [view, setView] = useState<View>(monthMode ? 'months' : 'days');
  const focusNext = useRef(autoFocus);
  const body = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!focusNext.current) return;
    focusNext.current = false;
    body.current?.querySelector<HTMLElement>('[data-active="true"]')?.focus();
  }, [active, view]);

  const d = parseIsoDate(active)!;
  const y = d.getFullYear(), m = d.getMonth();
  const y0 = Math.floor(y / 12) * 12;

  const STEP: Record<View, number> = { days: 1, months: 12, years: 144 };
  const LABELS: Record<View, [string, string]> = {
    days: ['Mês anterior', 'Próximo mês'],
    months: ['Ano anterior', 'Próximo ano'],
    years: ['Anos anteriores', 'Próximos anos'],
  };
  const title = view === 'days' ? monthTitle(active, locale) : view === 'months' ? String(y) : `${y0} – ${y0 + 11}`;
  const titleAria = view === 'days' ? `${title}. Escolher o mês` : view === 'months' ? `${y}. Escolher o ano` : monthMode ? 'Voltar aos meses' : 'Voltar aos dias';

  function go(to: string, focus: boolean) {
    focusNext.current = focus;
    setActive(to);
  }

  function onGridKey(e: KeyboardEvent<HTMLElement>) {
    let to: string | undefined;
    if (view === 'days') {
      switch (e.key) {
        case 'ArrowLeft': to = addDays(active, -1); break;
        case 'ArrowRight': to = addDays(active, 1); break;
        case 'ArrowUp': to = addDays(active, -7); break;
        case 'ArrowDown': to = addDays(active, 7); break;
        case 'Home': to = weekStart(active); break;
        case 'End': to = addDays(weekStart(active), 6); break;
        case 'PageUp': to = addMonths(active, e.shiftKey ? -12 : -1); break;
        case 'PageDown': to = addMonths(active, e.shiftKey ? 12 : 1); break;
      }
    } else {
      const unit = view === 'months' ? 1 : 12;
      switch (e.key) {
        case 'ArrowLeft': to = addMonths(active, -unit); break;
        case 'ArrowRight': to = addMonths(active, unit); break;
        case 'ArrowUp': to = addMonths(active, -unit * 3); break;
        case 'ArrowDown': to = addMonths(active, unit * 3); break;
        case 'PageUp': to = addMonths(active, -unit * 12); break;
        case 'PageDown': to = addMonths(active, unit * 12); break;
      }
    }
    if (!to) return;
    e.preventDefault();
    go(to, true);
  }

  const monthDisabled = (yy: number, mm: number) => {
    if (!monthMode) return false;
    const s = toIsoDate(new Date(yy, mm, 1)), e = toIsoDate(new Date(yy, mm + 1, 0));
    return (!!min && e < min) || (!!max && s > max);
  };

  let content: ReactNode;
  if (view === 'days') {
    const first = new Date(y, m, 1);
    const start = new Date(y, m, 1 - ((first.getDay() + 6) % 7));
    const days = Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
    // 5/1/2026 é segunda-feira: daí saem os nomes dos dias, de segunda a domingo.
    const wd = Array.from({ length: 7 }, (_, i) => new Date(2026, 0, 5 + i));
    const short = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    const long = new Intl.DateTimeFormat(locale, { weekday: 'long' });
    const dayLabel = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' });
    content = (
      <table className="mk-cal-grid" role="grid" aria-labelledby={titleId} onKeyDown={onGridKey} onMouseLeave={() => onHover?.('')}>
        <thead>
          <tr>
            {wd.map((w) => {
              const s = short.format(w).replace('.', '');
              return <th key={w.getDay()} scope="col" abbr={long.format(w)}>{s.charAt(0).toUpperCase() + s.slice(1, 3)}</th>;
            })}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 6 }, (_, w) => (
            <tr key={w}>
              {days.slice(w * 7, w * 7 + 7).map((day) => {
                const iso = toIsoDate(day);
                const out = day.getMonth() !== m;
                const st = dayState(iso);
                // A faixa do período só pinta os dias do próprio mês (com dois meses lado a lado, o vizinho já mostra o resto).
                if (out) { st.inRange = false; st.start = false; st.end = false; }
                return (
                  <td
                    key={iso}
                    className={cx(st.inRange && 'in-range', st.start && 'range-start', st.end && 'range-end')}
                    aria-selected={st.sel}
                  >
                    <button
                      type="button"
                      className={cx('mk-cal-day', out && 'is-out', iso === today && 'is-today', st.sel && 'is-sel')}
                      data-active={iso === active}
                      tabIndex={iso === active ? 0 : -1}
                      disabled={st.disabled}
                      aria-disabled={st.disabled || undefined}
                      aria-label={dayLabel.format(day)}
                      aria-current={iso === today ? 'date' : undefined}
                      onClick={() => { setActive(iso); onPickDay(iso); }}
                      onMouseEnter={() => onHover?.(iso)}
                      onFocus={() => onHover?.(iso)}
                    >
                      {day.getDate()}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    );
  } else if (view === 'months') {
    const nowYm = today.slice(0, 7);
    content = (
      <div className="mk-cal-cells" role="group" aria-labelledby={titleId} onKeyDown={onGridKey}>
        {Array.from({ length: 12 }, (_, i) => {
          const ym = `${y}-${pad2(i + 1)}`;
          const sel = monthMode ? ym === selectedMonth : i === m;
          return (
            <button
              key={i}
              type="button"
              className={cx('mk-cal-cell', sel && 'is-sel', ym === nowYm && 'is-today')}
              data-active={i === m}
              tabIndex={i === m ? 0 : -1}
              aria-pressed={sel}
              aria-label={`${monthLong(i, locale)} ${y}`}
              aria-current={ym === nowYm ? 'date' : undefined}
              disabled={monthDisabled(y, i)}
              onClick={() => {
                const last = new Date(y, i + 1, 0).getDate();
                const to = toIsoDate(new Date(y, i, Math.min(d.getDate(), last)));
                if (monthMode) { setActive(to); onPickMonth(ym); return; }
                focusNext.current = true;
                setActive(to);
                setView('days');
              }}
            >
              {monthShort(i, locale)}
            </button>
          );
        })}
      </div>
    );
  } else {
    const nowY = +today.slice(0, 4);
    content = (
      <div className="mk-cal-cells" role="group" aria-labelledby={titleId} onKeyDown={onGridKey}>
        {Array.from({ length: 12 }, (_, i) => {
          const yy = y0 + i;
          return (
            <button
              key={yy}
              type="button"
              className={cx('mk-cal-cell', yy === y && 'is-sel', yy === nowY && 'is-today')}
              data-active={yy === y}
              tabIndex={yy === y ? 0 : -1}
              aria-pressed={yy === y}
              aria-current={yy === nowY ? 'date' : undefined}
              onClick={() => {
                const last = new Date(yy, m + 1, 0).getDate();
                focusNext.current = true;
                setActive(toIsoDate(new Date(yy, m, Math.min(d.getDate(), last))));
                setView('months');
              }}
            >
              {yy}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cx('mk-cal-block', className)}>
      <div className="mk-cal-head">
        <button type="button" className="mk-cal-nav" aria-label={LABELS[view][0]} onClick={() => go(addMonths(active, -STEP[view]), false)}>
          <Icon name="chevl" />
        </button>
        <button
          type="button"
          className="mk-cal-title"
          id={titleId}
          aria-live="polite"
          aria-label={titleAria}
          onClick={() => setView(view === 'days' ? 'months' : view === 'months' ? 'years' : monthMode ? 'months' : 'days')}
        >
          {title}
          <Icon name="chevd" />
        </button>
        <button type="button" className="mk-cal-nav" aria-label={LABELS[view][1]} onClick={() => go(addMonths(active, STEP[view]), false)}>
          <Icon name="chevr" />
        </button>
      </div>
      <div ref={body}>{content}</div>
    </div>
  );
}

/* ---------------- seletores de hora ---------------- */

interface TimeSpinnersProps { value: Hms; onChange: (v: Hms) => void; seconds: boolean; ampm: boolean }

function TimeSpinners({ value, onChange, seconds, ampm }: TimeSpinnersProps) {
  const pm = value.h >= 12;
  const h12 = value.h % 12 || 12;
  return (
    <div className={cx('mk-time', seconds && 'has-seconds')} role="group" aria-label="Hora">
      <Spinner
        label="Hora"
        short="Hora"
        value={ampm ? h12 : value.h}
        min={ampm ? 1 : 0}
        max={ampm ? 12 : 23}
        onChange={(v) => onChange({ ...value, h: ampm ? (v % 12) + (pm ? 12 : 0) : v })}
      />
      <span className="mk-time-sep" aria-hidden="true">:</span>
      <Spinner label="Minuto" short="Min" value={value.m} min={0} max={59} onChange={(v) => onChange({ ...value, m: v })} />
      {seconds && (
        <>
          <span className="mk-time-sep" aria-hidden="true">:</span>
          <Spinner label="Segundo" short="Seg" value={value.s} min={0} max={59} onChange={(v) => onChange({ ...value, s: v })} />
        </>
      )}
      {ampm && (
        <div className="mk-ampm" role="group" aria-label="AM ou PM">
          <button type="button" aria-pressed={!pm} onClick={() => pm && onChange({ ...value, h: value.h - 12 })}>AM</button>
          <button type="button" aria-pressed={pm} onClick={() => !pm && onChange({ ...value, h: value.h + 12 })}>PM</button>
        </div>
      )}
    </div>
  );
}

interface SpinnerProps { label: string; short: string; value: number; min: number; max: number; onChange: (v: number) => void }

/** Um seletor (hora, minuto ou segundo): setas acima e abaixo, digitação direta e volta ao início ao passar do fim. */
function Spinner({ label, short, value, min, max, onChange }: SpinnerProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const wrap = (v: number) => (v > max ? min : v < min ? max : v);
  const commit = () => {
    if (draft === null) return;
    const n = parseInt(draft, 10);
    if (!Number.isNaN(n)) onChange(Math.min(max, Math.max(min, n)));
    setDraft(null);
  };
  return (
    <div className="mk-spin">
      <span className="mk-spin-label" id={id}>{short}</span>
      <button type="button" className="mk-spin-btn" tabIndex={-1} aria-label={`Aumentar ${label.toLowerCase()}`} onClick={() => onChange(wrap(value + 1))}>
        <Icon name="chevu" />
      </button>
      <input
        className="mk-spin-input"
        role="spinbutton"
        inputMode="numeric"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        maxLength={2}
        value={draft ?? pad2(value)}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(-2))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            setDraft(null);
            onChange(wrap(value + (e.key === 'ArrowUp' ? 1 : -1)));
          } else if (e.key === 'Enter') commit();
        }}
      />
      <button type="button" className="mk-spin-btn" tabIndex={-1} aria-label={`Diminuir ${label.toLowerCase()}`} onClick={() => onChange(wrap(value - 1))}>
        <Icon name="chevd" />
      </button>
    </div>
  );
}

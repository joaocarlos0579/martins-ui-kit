/* ==========================================================
   Datas e horas: máscara de digitação, conversão e validação.
   Valores canônicos (o que os componentes recebem e devolvem):
     date      aaaa-mm-dd
     time      HH:MM ou HH:MM:SS (sempre 24h)
     datetime  aaaa-mm-ddTHH:MM ou aaaa-mm-ddTHH:MM:SS
     month     aaaa-mm
     period    aaaa-mm-dd/aaaa-mm-dd
   Tudo no fuso local: nada passa por UTC.
   ========================================================== */

export type DateTimeKind = 'date' | 'time' | 'datetime' | 'month' | 'period';
export type Meridiem = 'AM' | 'PM';

export const pad2 = (n: number) => String(n).padStart(2, '0');

/** Data local → `aaaa-mm-dd`. */
export function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/** `aaaa-mm-dd` → Date local, ou null se a data não existir (31/02, 29/02 fora de ano bissexto). */
export function parseIsoDate(s?: string | null): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? '');
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null;
}

export const todayIso = () => toIsoDate(new Date());

/** `aaaa-mm-dd` → `dd/mm/aaaa`. */
export function isoToBr(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export function addDays(iso: string, n: number): string {
  const d = parseIsoDate(iso)!;
  return toIsoDate(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
}

export function addMonths(iso: string, n: number): string {
  const d = parseIsoDate(iso)!;
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return toIsoDate(new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last)));
}

/** Dias de `a` até `b` (positivo se b vem depois). */
export function diffDays(a: string, b: string): number {
  const x = parseIsoDate(a)!, y = parseIsoDate(b)!;
  return Math.round((Date.UTC(y.getFullYear(), y.getMonth(), y.getDate()) - Date.UTC(x.getFullYear(), x.getMonth(), x.getDate())) / 86400000);
}

/** Segunda-feira da semana de `iso` (a grade começa na segunda). */
export function weekStart(iso: string): string {
  const d = parseIsoDate(iso)!;
  return addDays(iso, -((d.getDay() + 6) % 7));
}

/**
 * Limite de data em qualquer forma aceita → `aaaa-mm-dd`.
 * Aceita ISO (com ou sem hora), `dd/mm/aaaa` e as palavras `hoje`/`today`.
 */
export function resolveLimit(v?: string | null): string | undefined {
  if (!v) return undefined;
  const t = v.trim().toLowerCase();
  if (t === 'hoje' || t === 'today') return todayIso();
  const br = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t);
  if (br) return parseIsoDate(`${br[3]}-${br[2]}-${br[1]}`) ? `${br[3]}-${br[2]}-${br[1]}` : undefined;
  const iso = t.slice(0, 10);
  return parseIsoDate(iso) ? iso : undefined;
}

export interface Hms { h: number; m: number; s: number }

export function parseTime(t?: string | null): Hms | null {
  const m = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(t ?? '');
  if (!m) return null;
  const h = +m[1], mi = +m[2], s = m[3] ? +m[3] : 0;
  return h < 24 && mi < 60 && s < 60 ? { h, m: mi, s } : null;
}

export function formatTime(t: Hms, seconds: boolean): string {
  return `${pad2(t.h)}:${pad2(t.m)}${seconds ? `:${pad2(t.s)}` : ''}`;
}

export function nowHms(): Hms {
  const d = new Date();
  return { h: d.getHours(), m: d.getMinutes(), s: d.getSeconds() };
}

/* ---------------- máscara ---------------- */

/** Padrão da máscara: `9` é um dígito, o resto é literal. */
export function maskPattern(kind: DateTimeKind, seconds = false): string {
  const t = seconds ? '99:99:99' : '99:99';
  switch (kind) {
    case 'date': return '99/99/9999';
    case 'time': return t;
    case 'datetime': return `99/99/9999 ${t}`;
    case 'month': return '99/9999';
    case 'period': return '99/99/9999 a 99/99/9999';
  }
}

/** Formato mostrado no placeholder. */
export function maskPlaceholder(kind: DateTimeKind, seconds = false, ampm = false): string {
  const t = (seconds ? 'hh:mm:ss' : 'hh:mm') + (ampm ? ' AM' : '');
  switch (kind) {
    case 'date': return 'dd/mm/aaaa';
    case 'time': return t;
    case 'datetime': return `dd/mm/aaaa ${t}`;
    case 'month': return 'mm/aaaa';
    case 'period': return 'dd/mm/aaaa a dd/mm/aaaa';
  }
}

/**
 * Digitação progressiva: distribui os dígitos nos espaços do padrão, da esquerda
 * para a direita. Literais só entram quando há um dígito depois deles.
 */
export function applyMask(digits: string, pattern: string): string {
  let out = '', di = 0;
  for (const ch of pattern) {
    if (di >= digits.length) break;
    if (ch === '9') out += digits[di++];
    else out += ch;
  }
  return out;
}

const slotIndexes = (pattern: string) => [...pattern].flatMap((c, i) => (c === '9' ? [i] : []));

export interface MaskEdit { text: string; caret: number }

/**
 * Edição por sobrescrita (campo já no comprimento total): o dígito digitado ocupa só a
 * posição sob o cursor e os demais segmentos ficam onde estão. Uma seleção é sobrescrita
 * a partir do início; o resto dela fica pendente (`_`). Apagar marca o dígito como pendente
 * em vez de encolher o texto.
 */
export function overwrite(text: string, pattern: string, start: number, end: number, key: string): MaskEdit | null {
  const slots = slotIndexes(pattern);
  const chars = text.padEnd(pattern.length, '_').split('');
  if (/^\d$/.test(key)) {
    const at = slots.find((i) => i >= start);
    if (at === undefined) return null;
    chars[at] = key;
    for (const i of slots) if (i > at && i < end) chars[i] = '_';
    const next = slots.find((i) => i > at);
    return { text: chars.join(''), caret: next ?? pattern.length };
  }
  if (key === 'Backspace' || key === 'Delete') {
    if (start !== end) {
      for (const i of slots) if (i >= start && i < end) chars[i] = '_';
      return { text: chars.join(''), caret: start };
    }
    if (key === 'Backspace') {
      const at = [...slots].reverse().find((i) => i < start);
      if (at === undefined) return null;
      chars[at] = '_';
      return { text: chars.join(''), caret: at };
    }
    const at = slots.find((i) => i >= start);
    if (at === undefined) return null;
    chars[at] = '_';
    return { text: chars.join(''), caret: at + 1 };
  }
  return null;
}

/** Posição no texto mascarado logo depois do n-ésimo dígito (conta só dígitos). */
export function caretAfterDigits(masked: string, n: number): number {
  if (n <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < masked.length; i++) {
    if (/[\d_]/.test(masked[i]) && ++seen === n) return i + 1;
  }
  return masked.length;
}

/* ---------------- conversão texto ⇄ valor ---------------- */

export interface ParseOptions { seconds?: boolean; ampm?: boolean; meridiem?: Meridiem }

function brToIso(d: string, m: string, y: string): string | null {
  const iso = `${y}-${m}-${d}`;
  return parseIsoDate(iso) ? iso : null;
}

function timeFromDigits(t: string, o: ParseOptions): string | null {
  const [hh, mm, ss] = t.split(':');
  let h = +hh;
  if (o.ampm) {
    if (h < 1 || h > 12) return null;
    h = (h % 12) + (o.meridiem === 'PM' ? 12 : 0);
  }
  const v = `${pad2(h)}:${mm}${o.seconds ? `:${ss}` : ''}`;
  return parseTime(v) ? v : null;
}

/**
 * Texto completo da máscara → valor canônico, ou null se não for uma data/hora real.
 * Para `period`, também recusa fim antes do início.
 */
export function textToValue(kind: DateTimeKind, text: string, o: ParseOptions = {}): string | null {
  const p = maskPattern(kind, o.seconds);
  if (text.length !== p.length || text.includes('_')) return null;
  switch (kind) {
    case 'date': return brToIso(text.slice(0, 2), text.slice(3, 5), text.slice(6, 10));
    case 'month': {
      const m = +text.slice(0, 2);
      return m >= 1 && m <= 12 ? `${text.slice(3, 7)}-${text.slice(0, 2)}` : null;
    }
    case 'time': return timeFromDigits(text, o);
    case 'datetime': {
      const d = brToIso(text.slice(0, 2), text.slice(3, 5), text.slice(6, 10));
      const t = timeFromDigits(text.slice(11), o);
      return d && t ? `${d}T${t}` : null;
    }
    case 'period': {
      const a = brToIso(text.slice(0, 2), text.slice(3, 5), text.slice(6, 10));
      const b = brToIso(text.slice(13, 15), text.slice(16, 18), text.slice(19, 23));
      return a && b && b >= a ? `${a}/${b}` : null;
    }
  }
}

function timeToText(t: string, o: ParseOptions): { text: string; meridiem: Meridiem } {
  const hms = parseTime(t)!;
  const meridiem: Meridiem = hms.h >= 12 ? 'PM' : 'AM';
  const h = o.ampm ? (hms.h % 12 || 12) : hms.h;
  return { text: formatTime({ ...hms, h }, !!o.seconds), meridiem };
}

/** Valor canônico → texto da máscara (e AM/PM, no formato 12h). Valor inválido vira texto vazio. */
export function valueToText(kind: DateTimeKind, value: string, o: ParseOptions = {}): { text: string; meridiem: Meridiem } {
  const none = { text: '', meridiem: 'AM' as Meridiem };
  if (!value || !isValidValue(kind, value)) return none;
  switch (kind) {
    case 'date': return { text: isoToBr(value), meridiem: 'AM' };
    case 'month': return { text: `${value.slice(5, 7)}/${value.slice(0, 4)}`, meridiem: 'AM' };
    case 'time': return timeToText(value, o);
    case 'datetime': {
      const t = timeToText(value.slice(11), o);
      return { text: `${isoToBr(value.slice(0, 10))} ${t.text}`, meridiem: t.meridiem };
    }
    case 'period': {
      const [a, b] = value.split('/');
      return { text: `${isoToBr(a)} a ${isoToBr(b)}`, meridiem: 'AM' };
    }
  }
}

export function isValidValue(kind: DateTimeKind, value: string): boolean {
  switch (kind) {
    case 'date': return !!parseIsoDate(value);
    case 'month': return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
    case 'time': return !!parseTime(value);
    case 'datetime': return !!parseIsoDate(value.slice(0, 10)) && value[10] === 'T' && !!parseTime(value.slice(11));
    case 'period': {
      const [a, b] = value.split('/');
      return !!parseIsoDate(a) && !!parseIsoDate(b) && b >= a;
    }
  }
}

/* ---------------- validação ---------------- */

export interface Limits { min?: string; max?: string; maxRange?: number }

const INVALID: Record<DateTimeKind, string> = {
  date: 'Data inválida.',
  time: 'Hora inválida.',
  datetime: 'Data e hora inválidas.',
  month: 'Mês inválido.',
  period: 'Período inválido.',
};

/** Mensagem de erro do texto digitado, ou undefined se estiver certo (ou vazio). */
export function validateText(kind: DateTimeKind, text: string, o: ParseOptions & Limits = {}): string | undefined {
  if (!text) return undefined;
  const p = maskPattern(kind, o.seconds);
  if (text.length < p.length || text.includes('_')) return `Preencha no formato ${maskPlaceholder(kind, o.seconds, o.ampm)}.`;
  const v = textToValue(kind, text, o);
  if (!v) {
    if (kind === 'period') {
      const a = brToIso(text.slice(0, 2), text.slice(3, 5), text.slice(6, 10));
      const b = brToIso(text.slice(13, 15), text.slice(16, 18), text.slice(19, 23));
      if (a && b && b < a) return 'A data final deve ser igual ou posterior à inicial.';
    }
    return INVALID[kind];
  }
  return validateValue(kind, v, o);
}

/** Limites (min, max e teto do período) sobre um valor canônico já válido. */
export function validateValue(kind: DateTimeKind, value: string, o: Limits = {}): string | undefined {
  if (kind === 'time') return undefined;
  const min = resolveLimit(o.min), max = resolveLimit(o.max);
  if (kind === 'month') {
    if (min && value < min.slice(0, 7)) return `Informe um mês a partir de ${min.slice(5, 7)}/${min.slice(0, 4)}.`;
    if (max && value > max.slice(0, 7)) return `Informe um mês até ${max.slice(5, 7)}/${max.slice(0, 4)}.`;
    return undefined;
  }
  const dates = kind === 'period' ? value.split('/') : [value.slice(0, 10)];
  for (const d of dates) {
    if (min && d < min) return `Informe uma data a partir de ${isoToBr(min)}.`;
    if (max && d > max) return `Informe uma data até ${isoToBr(max)}.`;
  }
  if (kind === 'period' && o.maxRange && diffDays(dates[0], dates[1]) + 1 > o.maxRange) {
    return `O período pode ter até ${o.maxRange} dias.`;
  }
  return undefined;
}

/** Data dentro de min/max (já resolvidos). */
export const inLimits = (iso: string, min?: string, max?: string) => (!min || iso >= min) && (!max || iso <= max);

/* ---------------- textos ---------------- */

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function monthTitle(iso: string, locale = 'pt-BR'): string {
  const d = parseIsoDate(iso)!;
  return `${cap(new Intl.DateTimeFormat(locale, { month: 'long' }).format(d))} ${d.getFullYear()}`;
}

export function monthShort(month: number, locale = 'pt-BR'): string {
  return cap(new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(2026, month, 1)).replace('.', ''));
}

export function monthLong(month: number, locale = 'pt-BR'): string {
  return cap(new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(2026, month, 1)));
}

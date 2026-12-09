/* ==========================================================
   Moedas, cotação e conta exata (sem ponto flutuante na conversão).
   ========================================================== */

export interface Currency {
  /** Código ISO 4217, ex.: BRL. */
  value: string;
  /** Nome, ex.: "Dólar americano". */
  label: string;
  /** Símbolo no campo, ex.: US$. */
  symbol: string;
  /** Moeda padrão: a conversão é feita para ela. Uma só no catálogo. */
  default?: boolean;
  /** Plural do nome (só importa na moeda padrão): "reais". */
  plural?: string;
  /** Gênero do nome, para "do"/"da": libra esterlina é `f`. */
  gender?: 'm' | 'f';
}

/** Catálogo de exemplo: real como padrão e moedas comuns em compras e viagens. */
export const CURRENCIES: Currency[] = [
  { value: 'BRL', label: 'Real', symbol: 'R$', default: true, plural: 'reais' },
  { value: 'USD', label: 'Dólar americano', symbol: 'US$' },
  { value: 'EUR', label: 'Euro', symbol: '€' },
  { value: 'GBP', label: 'Libra esterlina', symbol: '£', gender: 'f' },
  { value: 'ARS', label: 'Peso argentino', symbol: '$' },
  { value: 'CLP', label: 'Peso chileno', symbol: '$' },
  { value: 'UYU', label: 'Peso uruguaio', symbol: '$U' },
  { value: 'PYG', label: 'Guarani', symbol: '₲' },
  { value: 'BOB', label: 'Boliviano', symbol: 'Bs' },
  { value: 'PEN', label: 'Sol peruano', symbol: 'S/' },
  { value: 'COP', label: 'Peso colombiano', symbol: '$' },
  { value: 'CNY', label: 'Iuane chinês', symbol: '¥' },
];

export const nameOf = (c: Currency) => c.label.charAt(0).toLowerCase() + c.label.slice(1);
export const ofThe = (c: Currency) => `${c.gender === 'f' ? 'da' : 'do'} ${nameOf(c)}`;
export const pluralOf = (c: Currency) => c.plural ?? `${nameOf(c)}s`;

/** Sem acento e em minúsculas, para a busca. */
export const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const money = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** 1200 → "1.200,00". */
export const formatAmount = (n: number) => money.format(n);

/* ---------------- cotação como texto decimal exato ---------------- */

/** Número ou texto ("5,45", "5.45", "0,00074") → texto decimal normalizado com ponto ("5.45"), ou '' se inválido. */
export function normalizeRate(v: number | string | null | undefined): string {
  if (v === null || v === undefined || v === '') return '';
  let s = typeof v === 'number' ? v.toFixed(12) : v.trim();
  if (typeof v === 'string') {
    s = s.replace(/[^\d,.]/g, '');
    s = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s;
  }
  if (!/^\d*\.?\d*$/.test(s) || !/\d/.test(s)) return '';
  let [int, frac = ''] = s.split('.');
  int = int.replace(/^0+(?=\d)/, '') || '0';
  frac = frac.replace(/0+$/, '');
  return frac ? `${int}.${frac}` : int;
}

/** Texto decimal → { inteiro escalado, casas }. */
function scaled(rate: string): { n: bigint; scale: number } {
  const [int, frac = ''] = rate.split('.');
  return { n: BigInt(int + frac || '0'), scale: frac.length };
}

export function compareRate(a: string, b: string): number {
  const x = scaled(a), y = scaled(b);
  const s = Math.max(x.scale, y.scale);
  const xa = x.n * 10n ** BigInt(s - x.scale), ya = y.n * 10n ** BigInt(s - y.scale);
  return xa < ya ? -1 : xa > ya ? 1 : 0;
}

/** "5.45" → "5,4500" (no mínimo `minDecimals` casas, milhar com ponto). */
export function formatRate(rate: string, minDecimals = 4): string {
  if (!rate) return '';
  const [int, frac = ''] = rate.split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${grouped},${frac.padEnd(minDecimals, '0')}`;
}

/**
 * Valor × cotação em inteiros (BigInt), com 2 casas arredondando para longe do zero.
 * 1200 × "5.45" → 6540.
 */
export function convert(value: number, rate: string): number {
  const cents = BigInt(Math.round(value * 100));
  const { n, scale } = scaled(rate);
  const den = 10n ** BigInt(scale);
  const num = cents * n;
  let q = num / den;
  const r = num % den;
  const abs = r < 0n ? -r : r;
  if (abs * 2n >= den) q += num < 0n ? -1n : 1n;
  return Number(q) / 100;
}

/* ---------------- cotações guardadas por grupo ---------------- */

export interface SavedRate { rate: string; rateDate: string | null }
type RateEvent = { group: string; code: string };

const store = new Map<string, Map<string, SavedRate>>();
const listeners = new Set<(e: RateEvent | null) => void>();
let version = 0;

function notify(e: RateEvent | null) {
  version++;
  listeners.forEach((f) => f(e));
}

/** Guarda a cotação de uma moeda para todos os campos do grupo e recalcula todos eles. */
export function setSavedRate(group: string, code: string, rate: number | string, rateDate: string | null = null) {
  const r = normalizeRate(rate);
  if (!r) return;
  if (!store.has(group)) store.set(group, new Map());
  store.get(group)!.set(code, { rate: r, rateDate });
  notify({ group, code });
}

export function getSavedRate(group: string, code: string): SavedRate | null {
  return store.get(group)?.get(code) ?? null;
}

/** Apaga as cotações guardadas de um grupo (ou de todos). */
export function clearSavedRates(group?: string) {
  if (group) store.delete(group);
  else store.clear();
  notify(null);
}

export function subscribeRates(f: (e: RateEvent | null) => void) {
  listeners.add(f);
  return () => { listeners.delete(f); };
}

export const ratesVersion = () => version;

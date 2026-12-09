export type DateTimeKind = 'date' | 'time' | 'datetime' | 'month' | 'period';
export type Meridiem = 'AM' | 'PM';
export declare const pad2: (n: number) => string;
/** Data local → `aaaa-mm-dd`. */
export declare function toIsoDate(d: Date): string;
/** `aaaa-mm-dd` → Date local, ou null se a data não existir (31/02, 29/02 fora de ano bissexto). */
export declare function parseIsoDate(s?: string | null): Date | null;
export declare const todayIso: () => string;
/** `aaaa-mm-dd` → `dd/mm/aaaa`. */
export declare function isoToBr(iso: string): string;
export declare function addDays(iso: string, n: number): string;
export declare function addMonths(iso: string, n: number): string;
/** Dias de `a` até `b` (positivo se b vem depois). */
export declare function diffDays(a: string, b: string): number;
/** Segunda-feira da semana de `iso` (a grade começa na segunda). */
export declare function weekStart(iso: string): string;
/**
 * Limite de data em qualquer forma aceita → `aaaa-mm-dd`.
 * Aceita ISO (com ou sem hora), `dd/mm/aaaa` e as palavras `hoje`/`today`.
 */
export declare function resolveLimit(v?: string | null): string | undefined;
export interface Hms {
    h: number;
    m: number;
    s: number;
}
export declare function parseTime(t?: string | null): Hms | null;
export declare function formatTime(t: Hms, seconds: boolean): string;
export declare function nowHms(): Hms;
/** Padrão da máscara: `9` é um dígito, o resto é literal. */
export declare function maskPattern(kind: DateTimeKind, seconds?: boolean): string;
/** Formato mostrado no placeholder. */
export declare function maskPlaceholder(kind: DateTimeKind, seconds?: boolean, ampm?: boolean): string;
/**
 * Digitação progressiva: distribui os dígitos nos espaços do padrão, da esquerda
 * para a direita. Literais só entram quando há um dígito depois deles.
 */
export declare function applyMask(digits: string, pattern: string): string;
export interface MaskEdit {
    text: string;
    caret: number;
}
/**
 * Edição por sobrescrita (campo já no comprimento total): o dígito digitado ocupa só a
 * posição sob o cursor e os demais segmentos ficam onde estão. Uma seleção é sobrescrita
 * a partir do início; o resto dela fica pendente (`_`). Apagar marca o dígito como pendente
 * em vez de encolher o texto.
 */
export declare function overwrite(text: string, pattern: string, start: number, end: number, key: string): MaskEdit | null;
/** Posição no texto mascarado logo depois do n-ésimo dígito (conta só dígitos). */
export declare function caretAfterDigits(masked: string, n: number): number;
export interface ParseOptions {
    seconds?: boolean;
    ampm?: boolean;
    meridiem?: Meridiem;
}
/**
 * Texto completo da máscara → valor canônico, ou null se não for uma data/hora real.
 * Para `period`, também recusa fim antes do início.
 */
export declare function textToValue(kind: DateTimeKind, text: string, o?: ParseOptions): string | null;
/** Valor canônico → texto da máscara (e AM/PM, no formato 12h). Valor inválido vira texto vazio. */
export declare function valueToText(kind: DateTimeKind, value: string, o?: ParseOptions): {
    text: string;
    meridiem: Meridiem;
};
export declare function isValidValue(kind: DateTimeKind, value: string): boolean;
export interface Limits {
    min?: string;
    max?: string;
    maxRange?: number;
}
/** Mensagem de erro do texto digitado, ou undefined se estiver certo (ou vazio). */
export declare function validateText(kind: DateTimeKind, text: string, o?: ParseOptions & Limits): string | undefined;
/** Limites (min, max e teto do período) sobre um valor canônico já válido. */
export declare function validateValue(kind: DateTimeKind, value: string, o?: Limits): string | undefined;
/** Data dentro de min/max (já resolvidos). */
export declare const inLimits: (iso: string, min?: string, max?: string) => boolean;
export declare function monthTitle(iso: string, locale?: string): string;
export declare function monthShort(month: number, locale?: string): string;
export declare function monthLong(month: number, locale?: string): string;

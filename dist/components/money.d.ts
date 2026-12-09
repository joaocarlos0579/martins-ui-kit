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
export declare const CURRENCIES: Currency[];
export declare const nameOf: (c: Currency) => string;
export declare const ofThe: (c: Currency) => string;
export declare const pluralOf: (c: Currency) => string;
/** Sem acento e em minúsculas, para a busca. */
export declare const fold: (s: string) => string;
/** 1200 → "1.200,00". */
export declare const formatAmount: (n: number) => string;
/** Número ou texto ("5,45", "5.45", "0,00074") → texto decimal normalizado com ponto ("5.45"), ou '' se inválido. */
export declare function normalizeRate(v: number | string | null | undefined): string;
export declare function compareRate(a: string, b: string): number;
/** "5.45" → "5,4500" (no mínimo `minDecimals` casas, milhar com ponto). */
export declare function formatRate(rate: string, minDecimals?: number): string;
/**
 * Valor × cotação em inteiros (BigInt), com 2 casas arredondando para longe do zero.
 * 1200 × "5.45" → 6540.
 */
export declare function convert(value: number, rate: string): number;
export interface SavedRate {
    rate: string;
    rateDate: string | null;
}
type RateEvent = {
    group: string;
    code: string;
};
/** Guarda a cotação de uma moeda para todos os campos do grupo e recalcula todos eles. */
export declare function setSavedRate(group: string, code: string, rate: number | string, rateDate?: string | null): void;
export declare function getSavedRate(group: string, code: string): SavedRate | null;
/** Apaga as cotações guardadas de um grupo (ou de todos). */
export declare function clearSavedRates(group?: string): void;
export declare function subscribeRates(f: (e: RateEvent | null) => void): () => void;
export declare const ratesVersion: () => number;
export {};

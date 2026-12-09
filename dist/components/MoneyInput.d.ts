import { type InputHTMLAttributes } from 'react';
import { type FieldCommon } from './Field';
import { type FieldSize } from './DateTimeInput';
import { type Currency } from './money';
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
export interface RateDraft {
    rate: string;
    at: string;
    save: boolean;
}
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
/** Diálogo para informar a cotação de uma moeda, com data e hora e a conta de conferência. */
export declare function RateDialog({ open, currency, defaultCurrency, amount, rate, rateAt, rateDate, rateDecimals, rateDisplayMin, rateMax, showSave, saved, onConfirm, onCancel, }: RateDialogProps): import("react").JSX.Element;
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
export interface MoneyInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'size' | 'max'>, FieldCommon {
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
/**
 * Campo de valor em dinheiro, digitado como em caixa registradora (1234 → 12,34).
 * Com mais de uma moeda no catálogo: seletor de moeda com busca à esquerda, botão de
 * cotação à direita e, abaixo do campo, quanto o valor dá na moeda padrão.
 */
export declare const MoneyInput: import("react").ForwardRefExoticComponent<MoneyInputProps & import("react").RefAttributes<HTMLInputElement>>;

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
/**
 * Painel de calendário com cinco modos. Semana começando na segunda, título que alterna
 * dias → meses → anos, atalhos de data e de período, limites (min, max, maxRange) e
 * seletores de hora com segundos e AM/PM opcionais.
 *
 * Teclado: setas mudam o dia; Home/End vão ao início e ao fim da semana; PageUp/PageDown
 * mudam o mês (com Shift, o ano); H escolhe hoje (ou agora). Nos seletores de hora, setas
 * para cima e para baixo mudam o número.
 */
export declare function Calendar({ mode, value, onApply, onCancel, maxRange, seconds, ampm, defaultTime, presets, autoFocus, locale, className, ...limits }: CalendarProps): import("react").JSX.Element;

import type { ReactNode } from 'react';
export interface SegmentedProps<T extends string> {
    value: T;
    onChange: (value: T) => void;
    options: Array<{
        value: T;
        label: ReactNode;
    }>;
    /** Nome acessível do grupo. */
    label: string;
    className?: string;
}
/** Controle segmentado (`.segmented`): escolha única entre poucas opções. */
export declare function Segmented<T extends string>({ value, onChange, options, label, className }: SegmentedProps<T>): import("react").JSX.Element;

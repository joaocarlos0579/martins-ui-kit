import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../cx';
/** Controle deslizante (`.slider`). Preenche a trilha até o valor via `--v`. */
export const Slider = forwardRef(function Slider({ value, onChange, min = 0, max = 100, step = 1, className, style, ...rest }, ref) {
    const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;
    return (_jsx("input", { ref: ref, type: "range", className: cx('slider', className), min: min, max: max, step: step, value: value, onChange: (e) => onChange(Number(e.target.value)), style: { ...style, '--v': `${pct}%` }, ...rest }));
});

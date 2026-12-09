import { useCallback, useRef, useState } from 'react';
/**
 * Estado que funciona controlado (`value` + `onChange`) ou não controlado (`defaultValue`).
 * Quando `value` vem definido, ele manda; senão vale o estado interno.
 */
export function useControlled(value, defaultValue, onChange) {
    const [inner, setInner] = useState(defaultValue);
    const controlled = value !== undefined;
    const cb = useRef(onChange);
    cb.current = onChange;
    const set = useCallback((v) => {
        if (!controlled)
            setInner(v);
        cb.current?.(v);
    }, [controlled]);
    return [controlled ? value : inner, set];
}

import { useCallback, useRef, useState } from 'react';

/**
 * Estado que funciona controlado (`value` + `onChange`) ou não controlado (`defaultValue`).
 * Quando `value` vem definido, ele manda; senão vale o estado interno.
 */
export function useControlled<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void): [T, (v: T) => void] {
  const [inner, setInner] = useState<T>(defaultValue);
  const controlled = value !== undefined;
  const cb = useRef(onChange);
  cb.current = onChange;
  const set = useCallback((v: T) => {
    if (!controlled) setInner(v);
    cb.current?.(v);
  }, [controlled]);
  return [controlled ? (value as T) : inner, set];
}

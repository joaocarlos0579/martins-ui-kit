/**
 * Estado que funciona controlado (`value` + `onChange`) ou não controlado (`defaultValue`).
 * Quando `value` vem definido, ele manda; senão vale o estado interno.
 */
export declare function useControlled<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void): [T, (v: T) => void];

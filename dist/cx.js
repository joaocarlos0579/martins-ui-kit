/** Junta classes ignorando valores falsos. */
export function cx(...parts) {
    return parts.filter(Boolean).join(' ');
}

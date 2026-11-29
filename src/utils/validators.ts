const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Conta caracteres de verdade (um emoji conta como 1, igual ao varchar do PostgreSQL)
function charCount(value: string): number {
    return [...value].length;
}

export function isValidText(value: unknown, min: number, max: number): value is string {
    return typeof value === "string" && charCount(value) >= min && charCount(value) <= max;
}

export function isValidUuid(value: unknown): value is string {
    return typeof value === "string" && UUID_REGEX.test(value);
}

export function isNonNegativeInteger(value: unknown): value is number {
    return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

export function isValidPrice(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function isOptionalText(value: unknown, max: number): boolean {
    return value === undefined || value === null || (typeof value === "string" && charCount(value) <= max);
}

// Remove as chaves com valor undefined (útil para atualização parcial)
export function removeUndefined<T extends object>(obj: T): Partial<T> {
    return Object.fromEntries(
        Object.entries(obj).filter(([, value]) => value !== undefined)
    ) as Partial<T>;
}

// Texto opcional: remove espaços e transforma vazio/ausente em null
export function normalizeOptionalText(value: unknown): unknown {
    if (value === undefined || value === null) {
        return null;
    }
    if (typeof value === "string") {
        const trimmed = value.trim();
        return trimmed.length === 0 ? null : trimmed;
    }
    return value;
}

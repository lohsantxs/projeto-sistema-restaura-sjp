import { randomUUID } from "node:crypto";

// Banco em memória que imita o trecho do supabase-js usado pelos repositories:
// from().select/insert/update/delete + eq/in/or(ilike)/order + single/maybeSingle

type Row = Record<string, unknown>;
type Mode = "select" | "insert" | "update" | "delete";
type Result = { data: unknown; error: { code: string; message: string } | null };

class QueryBuilder implements PromiseLike<Result> {
    private mode: Mode = "select";
    private payload: Row = {};
    private filters: Array<(row: Row) => boolean> = [];
    private orderBy: { column: string; ascending: boolean } | null = null;
    private returning = true;
    private singleMode: "single" | "maybe" | null = null;

    constructor(private tables: Map<string, Row[]>, private table: string) {}

    select(): this {
        if (this.mode !== "select") {
            this.returning = true;
        }
        return this;
    }

    insert(values: Row): this {
        this.mode = "insert";
        this.payload = values;
        this.returning = false;
        return this;
    }

    update(values: Row): this {
        this.mode = "update";
        this.payload = values;
        this.returning = false;
        return this;
    }

    delete(): this {
        this.mode = "delete";
        this.returning = false;
        return this;
    }

    eq(column: string, value: unknown): this {
        this.filters.push((row) => row[column] === value);
        return this;
    }

    in(column: string, values: unknown[]): this {
        this.filters.push((row) => values.includes(row[column]));
        return this;
    }

    // Aceita expressões como "name.ilike.%pizza%,description.ilike.%pizza%"
    or(expression: string): this {
        const conditions = expression.split(",").map((part) => {
            const match = /^([^.]+)\.ilike\.(.*)$/.exec(part.trim());
            if (!match) {
                throw new Error(`Filtro .or() não suportado no fakeSupabase: ${part}`);
            }
            const column = match[1] as string;
            const pattern = match[2] as string;
            const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*");
            return { column, regex: new RegExp(`^${escaped}$`, "i") };
        });

        this.filters.push((row) =>
            conditions.some(({ column, regex }) => {
                const value = row[column];
                return typeof value === "string" && regex.test(value);
            })
        );
        return this;
    }

    order(column: string, options: { ascending?: boolean } = {}): this {
        this.orderBy = { column, ascending: options.ascending ?? true };
        return this;
    }

    single(): this {
        this.singleMode = "single";
        return this;
    }

    maybeSingle(): this {
        this.singleMode = "maybe";
        return this;
    }

    then<T1 = Result, T2 = never>(
        onfulfilled?: ((value: Result) => T1 | PromiseLike<T1>) | null,
        onrejected?: ((reason: unknown) => T2 | PromiseLike<T2>) | null
    ): PromiseLike<T1 | T2> {
        return Promise.resolve(this.execute()).then(onfulfilled, onrejected);
    }

    private execute(): Result {
        const rows = this.tables.get(this.table) ?? [];
        this.tables.set(this.table, rows);

        let affected: Row[] = [];

        if (this.mode === "insert") {
            const novo: Row = { id: randomUUID(), ...this.payload };
            rows.push(novo);
            affected = [novo];
        } else {
            affected = rows.filter((row) => this.filters.every((fn) => fn(row)));

            if (this.mode === "update") {
                affected.forEach((row) => Object.assign(row, this.payload));
            }

            if (this.mode === "delete") {
                const ids = new Set(affected);
                this.tables.set(this.table, rows.filter((row) => !ids.has(row)));
            }
        }

        if (this.orderBy) {
            const { column, ascending } = this.orderBy;
            affected = [...affected].sort((a, b) => {
                const x = a[column] as number | string;
                const y = b[column] as number | string;
                if (x === y) return 0;
                return (x < y ? -1 : 1) * (ascending ? 1 : -1);
            });
        }

        const copies = affected.map((row) => ({ ...row }));

        if (this.mode !== "select" && !this.returning) {
            return { data: null, error: null };
        }

        if (this.singleMode === "maybe") {
            return { data: copies[0] ?? null, error: null };
        }

        if (this.singleMode === "single") {
            if (copies.length !== 1) {
                return {
                    data: null,
                    error: { code: "PGRST116", message: "Esperava exatamente uma linha." }
                };
            }
            return { data: copies[0], error: null };
        }

        return { data: copies, error: null };
    }
}

const tables = new Map<string, Row[]>();

export const fakeSupabase = {
    from(table: string): QueryBuilder {
        return new QueryBuilder(tables, table);
    },

    // Insere linhas direto na "tabela" (gera o id quando não vier)
    seed(table: string, rows: Row[]): Row[] {
        const lista = tables.get(table) ?? [];
        const inseridas = rows.map((row) => ({ id: randomUUID(), ...row }));
        lista.push(...inseridas);
        tables.set(table, lista);
        return inseridas.map((row) => ({ ...row }));
    },

    // Limpa todas as tabelas (usar no beforeEach)
    reset(): void {
        tables.clear();
    }
};

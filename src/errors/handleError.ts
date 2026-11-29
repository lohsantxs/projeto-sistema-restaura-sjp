import type { Response } from "express";
import { AppError } from "./AppError.js";

// Códigos de erro do PostgreSQL que podem chegar do Supabase
const PG_INVALID_TEXT_REPRESENTATION = "22P02"; // ex.: id que não é UUID
const PG_FOREIGN_KEY_VIOLATION = "23503";

function getPgCode(error: unknown): string | undefined {
    if (typeof error === "object" && error !== null && "code" in error) {
        const code = (error as { code: unknown }).code;
        return typeof code === "string" ? code : undefined;
    }
    return undefined;
}

export function handleError(error: unknown, res: Response): void {
    if (error instanceof AppError) {
        res.status(error.statusCode).json({ message: error.message });
        return;
    }

    const pgCode = getPgCode(error);

    if (pgCode === PG_INVALID_TEXT_REPRESENTATION) {
        res.status(400).json({ message: "Identificador inválido." });
        return;
    }

    if (pgCode === PG_FOREIGN_KEY_VIOLATION) {
        res.status(409).json({ message: "Operação não permitida: existem registros relacionados." });
        return;
    }

    console.error("Erro inesperado: ", error);

    res.status(500).json({ message: "Erro interno do servidor." });
}

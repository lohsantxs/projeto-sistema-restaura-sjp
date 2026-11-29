import { describe, it, expect, vi } from "vitest";
import type { Response } from "express";
import { handleError } from "../../src/errors/handleError.js";
import { ConflictError, NotFoundError, ValidationError } from "../../src/errors/AppError.js";

vi.mock("../../src/config/supabase.js", () => ({ default: {} }));

function fakeResponse() {
    const res = {
        status: vi.fn(),
        json: vi.fn()
    };
    res.status.mockReturnValue(res);
    return res as unknown as Response & { status: ReturnType<typeof vi.fn>; json: ReturnType<typeof vi.fn> };
}

describe("handleError", () => {
    it("converte os erros da aplicação no status correto", () => {
        const casos: Array<[Error, number]> = [
            [new ValidationError("inválido"), 400],
            [new NotFoundError("não achou"), 404],
            [new ConflictError("conflito"), 409]
        ];

        for (const [erro, status] of casos) {
            const res = fakeResponse();
            handleError(erro, res);

            expect(res.status).toHaveBeenCalledWith(status);
            expect(res.json).toHaveBeenCalledWith({ message: erro.message });
        }
    });

    it("converte id inválido do PostgreSQL em 400", () => {
        const res = fakeResponse();
        handleError({ code: "22P02", message: "invalid input syntax for type uuid" }, res);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    it("converte violação de chave estrangeira em 409", () => {
        const res = fakeResponse();
        handleError({ code: "23503" }, res);

        expect(res.status).toHaveBeenCalledWith(409);
    });

    it("devolve 500 para erros inesperados", () => {
        const spy = vi.spyOn(console, "error").mockImplementation(() => {});
        const res = fakeResponse();

        handleError(new Error("boom"), res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ message: "Erro interno do servidor." });
        spy.mockRestore();
    });
});

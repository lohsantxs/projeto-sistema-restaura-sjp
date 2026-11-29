import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../../src/app.js";
import { fakeSupabase } from "../helpers/fakeSupabase.js";

vi.mock("../../src/config/supabase.js", async () => {
    const module = await import("../helpers/fakeSupabase.js");
    return { default: module.fakeSupabase };
});

const validCategory = {
    name: "Pizzas",
    description: "Pizzas tradicionais",
    icon: "🍕",
    display_order: 1
};

const MISSING_ID = "123e4567-e89b-12d3-a456-426614174000";

function createCategory(data: Record<string, unknown> = {}): string {
    const [category] = fakeSupabase.seed("categories", [{ ...validCategory, active: true, ...data }]);
    return category!.id as string;
}

describe("API de Categories", () => {
    beforeEach(() => {
        fakeSupabase.reset();
    });

    describe("POST /categories", () => {
        it("cria uma categoria e devolve 201", async () => {
            const res = await request(app).post("/categories").send(validCategory);

            expect(res.status).toBe(201);
            expect(res.body).toMatchObject({ ...validCategory, active: true });
            expect(res.body.id).toBeDefined();
        });

        it("cria só com nome e ordem de exibição", async () => {
            const res = await request(app).post("/categories").send({ name: "Drinks", display_order: 2 });

            expect(res.status).toBe(201);
            expect(res.body.description).toBeNull();
            expect(res.body.icon).toBeNull();
        });

        it("devolve 400 para nome inválido", async () => {
            const res = await request(app).post("/categories").send({ ...validCategory, name: "A" });

            expect(res.status).toBe(400);
            expect(res.body.message).toBeDefined();
        });

        it("devolve 400 para ordem de exibição negativa", async () => {
            const res = await request(app).post("/categories").send({ ...validCategory, display_order: -1 });

            expect(res.status).toBe(400);
        });

        it("devolve 400 quando o corpo vem vazio", async () => {
            const res = await request(app).post("/categories").send({});

            expect(res.status).toBe(400);
        });
    });

    describe("GET /categories", () => {
        it("devolve lista vazia quando não há categorias", async () => {
            const res = await request(app).get("/categories");

            expect(res.status).toBe(200);
            expect(res.body).toEqual([]);
        });

        it("lista as categorias ordenadas por display_order", async () => {
            createCategory({ name: "Sobremesas", display_order: 3 });
            createCategory({ name: "Pizzas", display_order: 1 });
            createCategory({ name: "Drinks", display_order: 2 });

            const res = await request(app).get("/categories");

            expect(res.status).toBe(200);
            expect(res.body.map((c: { name: string }) => c.name)).toEqual(["Pizzas", "Drinks", "Sobremesas"]);
        });
    });

    describe("GET /categories/search/:keyword", () => {
        it("busca por nome e não confunde 'search' com um id", async () => {
            createCategory();
            createCategory({ name: "Drinks", description: "Bebidas geladas" });

            const res = await request(app).get("/categories/search/pizza");

            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(1);
            expect(res.body[0].name).toBe("Pizzas");
        });

        it("busca também pela descrição", async () => {
            createCategory({ name: "Drinks", description: "Bebidas geladas" });

            const res = await request(app).get("/categories/search/gelada");

            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(1);
        });

        it("devolve lista vazia quando nada combina", async () => {
            createCategory();

            const res = await request(app).get("/categories/search/zzz");

            expect(res.status).toBe(200);
            expect(res.body).toEqual([]);
        });
    });

    describe("GET /categories/:id", () => {
        it("devolve a categoria encontrada", async () => {
            const id = createCategory();

            const res = await request(app).get(`/categories/${id}`);

            expect(res.status).toBe(200);
            expect(res.body.id).toBe(id);
        });

        it("devolve 404 quando não existe", async () => {
            const res = await request(app).get(`/categories/${MISSING_ID}`);

            expect(res.status).toBe(404);
            expect(res.body.message).toBe("Categoria não encontrada.");
        });
    });

    describe("PUT /categories/:id", () => {
        it("atualiza todos os campos", async () => {
            const id = createCategory();

            const res = await request(app)
                .put(`/categories/${id}`)
                .send({ name: "Massas", description: "Massas frescas", icon: "🍝", display_order: 5, active: false });

            expect(res.status).toBe(200);
            expect(res.body).toMatchObject({
                id,
                name: "Massas",
                description: "Massas frescas",
                icon: "🍝",
                display_order: 5,
                active: false
            });
        });

        it("atualiza só o que foi enviado", async () => {
            const id = createCategory();

            const res = await request(app).put(`/categories/${id}`).send({ name: "Massas" });

            expect(res.status).toBe(200);
            expect(res.body.name).toBe("Massas");
            expect(res.body.description).toBe("Pizzas tradicionais");
            expect(res.body.display_order).toBe(1);
        });

        it("devolve 400 para dados inválidos", async () => {
            const id = createCategory();

            const res = await request(app).put(`/categories/${id}`).send({ name: "A" });

            expect(res.status).toBe(400);
        });

        it("devolve 404 quando a categoria não existe", async () => {
            const res = await request(app).put(`/categories/${MISSING_ID}`).send({ name: "Massas" });

            expect(res.status).toBe(404);
        });
    });

    describe("DELETE /categories/:id", () => {
        it("exclui uma categoria sem produtos", async () => {
            const id = createCategory();

            const res = await request(app).delete(`/categories/${id}`);
            const after = await request(app).get(`/categories/${id}`);

            expect(res.status).toBe(200);
            expect(res.body).toEqual({ message: "Categoria removida com sucesso!" });
            expect(after.status).toBe(404);
        });

        it("devolve 409 quando a categoria tem produtos", async () => {
            const id = createCategory();
            fakeSupabase.seed("products", [
                { category_id: id, title: "Pizza Margherita", price: 49.9, available: true, active: true }
            ]);

            const res = await request(app).delete(`/categories/${id}`);

            expect(res.status).toBe(409);
        });

        it("devolve 404 quando a categoria não existe", async () => {
            const res = await request(app).delete(`/categories/${MISSING_ID}`);

            expect(res.status).toBe(404);
        });
    });
});

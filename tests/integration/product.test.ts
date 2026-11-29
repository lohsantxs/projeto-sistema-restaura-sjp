import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../../src/app.js";
import { fakeSupabase } from "../helpers/fakeSupabase.js";

vi.mock("../../src/config/supabase.js", async () => {
    const module = await import("../helpers/fakeSupabase.js");
    return { default: module.fakeSupabase };
});

const MISSING_ID = "123e4567-e89b-12d3-a456-426614174000";

function createCategory(name = "Pizzas"): string {
    const [category] = fakeSupabase.seed("categories", [
        { name, description: null, icon: null, display_order: 1, active: true }
    ]);
    return category!.id as string;
}

function createProduct(categoryId: string, data: Record<string, unknown> = {}): string {
    const [product] = fakeSupabase.seed("products", [
        {
            category_id: categoryId,
            title: "Pizza Margherita",
            description: "Molho, mussarela e manjericão",
            price: 49.9,
            image: "🍕",
            available: true,
            active: true,
            ...data
        }
    ]);
    return product!.id as string;
}

describe("API de Products", () => {
    beforeEach(() => {
        fakeSupabase.reset();
    });

    describe("POST /products", () => {
        it("cria um produto e devolve 201", async () => {
            const categoryId = createCategory();
            const body = {
                category_id: categoryId,
                title: "Pizza Calabresa",
                description: "Calabresa e cebola",
                price: 45,
                image: "🍕"
            };

            const res = await request(app).post("/products").send(body);

            expect(res.status).toBe(201);
            expect(res.body).toMatchObject({ ...body, available: true, active: true });
            expect(res.body.id).toBeDefined();
        });

        it("devolve 400 quando a categoria não existe", async () => {
            const res = await request(app)
                .post("/products")
                .send({ category_id: MISSING_ID, title: "Pizza Calabresa", price: 45 });

            expect(res.status).toBe(400);
            expect(res.body.message).toBe("A categoria informada não existe.");
        });

        it("devolve 400 para preço negativo", async () => {
            const categoryId = createCategory();

            const res = await request(app)
                .post("/products")
                .send({ category_id: categoryId, title: "Pizza Calabresa", price: -1 });

            expect(res.status).toBe(400);
        });

        it("devolve 400 para categoria que não é UUID", async () => {
            const res = await request(app)
                .post("/products")
                .send({ category_id: "abc", title: "Pizza Calabresa", price: 10 });

            expect(res.status).toBe(400);
        });

        it("devolve 400 quando o corpo vem vazio", async () => {
            const res = await request(app).post("/products").send({});

            expect(res.status).toBe(400);
        });
    });

    describe("GET /products", () => {
        it("devolve lista vazia quando não há produtos", async () => {
            const res = await request(app).get("/products");

            expect(res.status).toBe(200);
            expect(res.body).toEqual([]);
        });

        it("lista os produtos cadastrados", async () => {
            const categoryId = createCategory();
            createProduct(categoryId);
            createProduct(categoryId, { title: "Pizza Calabresa" });

            const res = await request(app).get("/products");

            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(2);
        });
    });

    describe("busca por palavra-chave", () => {
        it("GET /products/search/:keyword busca pelo título", async () => {
            const categoryId = createCategory();
            createProduct(categoryId);
            createProduct(categoryId, { title: "Suco de laranja", description: "Natural" });

            const res = await request(app).get("/products/search/margherita");

            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(1);
            expect(res.body[0].title).toBe("Pizza Margherita");
        });

        it("GET /products/search?keyword= busca pela descrição", async () => {
            const categoryId = createCategory();
            createProduct(categoryId);

            const res = await request(app).get("/products/search").query({ keyword: "mussarela" });

            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(1);
        });

        it("GET /products/search sem palavra-chave devolve 400", async () => {
            const res = await request(app).get("/products/search");

            expect(res.status).toBe(400);
        });
    });

    describe("GET /products/category/:categoryId", () => {
        it("lista só os produtos da categoria", async () => {
            const pizzas = createCategory("Pizzas");
            const drinks = createCategory("Drinks");
            createProduct(pizzas);
            createProduct(drinks, { title: "Suco de laranja" });

            const res = await request(app).get(`/products/category/${pizzas}`);

            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(1);
            expect(res.body[0].title).toBe("Pizza Margherita");
        });

        it("devolve 404 quando a categoria não existe", async () => {
            const res = await request(app).get(`/products/category/${MISSING_ID}`);

            expect(res.status).toBe(404);
        });
    });

    describe("GET /products/:id", () => {
        it("devolve o produto encontrado", async () => {
            const id = createProduct(createCategory());

            const res = await request(app).get(`/products/${id}`);

            expect(res.status).toBe(200);
            expect(res.body.id).toBe(id);
            expect(res.body.price).toBe(49.9);
        });

        it("devolve 404 quando não existe", async () => {
            const res = await request(app).get(`/products/${MISSING_ID}`);

            expect(res.status).toBe(404);
            expect(res.body.message).toBe("Produto não encontrado.");
        });
    });

    describe("PUT /products/:id", () => {
        it("atualiza só o que foi enviado", async () => {
            const id = createProduct(createCategory());

            const res = await request(app).put(`/products/${id}`).send({ price: 55, available: false });

            expect(res.status).toBe(200);
            expect(res.body.price).toBe(55);
            expect(res.body.available).toBe(false);
            expect(res.body.title).toBe("Pizza Margherita");
        });

        it("troca o produto de categoria", async () => {
            const id = createProduct(createCategory("Pizzas"));
            const drinks = createCategory("Drinks");

            const res = await request(app).put(`/products/${id}`).send({ category_id: drinks });

            expect(res.status).toBe(200);
            expect(res.body.category_id).toBe(drinks);
        });

        it("devolve 400 ao trocar para uma categoria que não existe", async () => {
            const id = createProduct(createCategory());

            const res = await request(app).put(`/products/${id}`).send({ category_id: MISSING_ID });

            expect(res.status).toBe(400);
        });

        it("devolve 400 para dados inválidos", async () => {
            const id = createProduct(createCategory());

            const res = await request(app).put(`/products/${id}`).send({ price: -5 });

            expect(res.status).toBe(400);
        });

        it("devolve 404 quando o produto não existe", async () => {
            const res = await request(app).put(`/products/${MISSING_ID}`).send({ price: 10 });

            expect(res.status).toBe(404);
        });
    });

    describe("DELETE /products/:id", () => {
        it("exclui um produto", async () => {
            const id = createProduct(createCategory());

            const res = await request(app).delete(`/products/${id}`);
            const after = await request(app).get(`/products/${id}`);

            expect(res.status).toBe(200);
            expect(after.status).toBe(404);
        });

        it("devolve 404 quando o produto não existe", async () => {
            const res = await request(app).delete(`/products/${MISSING_ID}`);

            expect(res.status).toBe(404);
        });
    });
});

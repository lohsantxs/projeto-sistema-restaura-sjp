import { describe, it, expect } from "vitest";
import Product from "../../src/models/Product.js";
import { ValidationError } from "../../src/errors/AppError.js";

const CATEGORY_ID = "ded69c7a-3ff9-473e-8df8-367801e1644b";

const validData = {
    category_id: CATEGORY_ID,
    title: "Pizza de 5 queijos",
    description: "Pizza com 5 tipos de queijo",
    price: 80.99,
    image: "🍕"
};

describe("Model Product", () => {
    describe("constructor", () => {
        it("cria um produto válido, disponível e ativo por padrão", () => {
            const product = new Product(validData);

            expect(product.id).toBeUndefined();
            expect(product.category_id).toBe(CATEGORY_ID);
            expect(product.title).toBe("Pizza de 5 queijos");
            expect(product.description).toBe("Pizza com 5 tipos de queijo");
            expect(product.price).toBe(80.99);
            expect(product.image).toBe("🍕");
            expect(product.available).toBe(true);
            expect(product.active).toBe(true);
        });

        it("remove espaços do título", () => {
            const product = new Product({ ...validData, title: "  Pizza Margherita  " });
            expect(product.title).toBe("Pizza Margherita");
        });

        it("aceita descrição e imagem opcionais", () => {
            const product = new Product({ category_id: CATEGORY_ID, title: "Suco", price: 8 });

            expect(product.description).toBeNull();
            expect(product.image).toBeNull();
        });

        it("aceita preço zero", () => {
            const product = new Product({ ...validData, price: 0 });
            expect(product.price).toBe(0);
        });

        it("aceita criar um produto indisponível e inativo", () => {
            const product = new Product({ ...validData, available: false, active: false });

            expect(product.available).toBe(false);
            expect(product.active).toBe(false);
        });

        it("rejeita preço negativo", () => {
            expect(() => new Product({ ...validData, price: -1 })).toThrow(
                "O preço do produto deve ser um número maior ou igual a zero."
            );
        });

        it("rejeita preço que não é número", () => {
            const props = { ...validData, price: "10" as unknown as number };
            expect(() => new Product(props)).toThrow(ValidationError);
        });

        it("rejeita categoria que não é UUID", () => {
            expect(() => new Product({ ...validData, category_id: "categoria-invalida" })).toThrow(
                "O identificador da categoria deve ser um UUID válido."
            );
        });

        it("rejeita categoria vazia", () => {
            expect(() => new Product({ ...validData, category_id: "" })).toThrow(
                "A categoria do produto é obrigatória."
            );
        });

        it("rejeita título vazio ou curto demais", () => {
            expect(() => new Product({ ...validData, title: "   " })).toThrow(ValidationError);
            expect(() => new Product({ ...validData, title: "A" })).toThrow(ValidationError);
        });

        it("rejeita descrição e imagem que não são texto", () => {
            expect(() => new Product({ ...validData, description: 1 as unknown as string })).toThrow(ValidationError);
            expect(() => new Product({ ...validData, image: 1 as unknown as string })).toThrow(ValidationError);
        });

        it("rejeita available e active que não são booleanos", () => {
            expect(() => new Product({ ...validData, available: "sim" as unknown as boolean })).toThrow(ValidationError);
            expect(() => new Product({ ...validData, active: 1 as unknown as boolean })).toThrow(ValidationError);
        });
    });

    describe("restore", () => {
        it("monta o objeto vindo do banco sem validar e converte o preço", () => {
            const product = Product.restore({
                id: "id-1",
                category_id: "qualquer",
                title: "",
                description: null,
                price: "12.5" as unknown as number,
                image: null,
                available: null,
                active: null
            });

            expect(product.id).toBe("id-1");
            expect(product.price).toBe(12.5);
            expect(product.available).toBe(true);
            expect(product.active).toBe(true);
        });
    });

    describe("métodos", () => {
        it("rename altera o título e rejeita título inválido", () => {
            const product = new Product(validData);
            product.rename("  Pizza Calabresa ");
            expect(product.title).toBe("Pizza Calabresa");

            expect(() => product.rename("A")).toThrow(ValidationError);
            expect(product.title).toBe("Pizza Calabresa");
        });

        it("changePrice altera o preço e rejeita valor inválido", () => {
            const product = new Product(validData);
            product.changePrice(50);
            expect(product.price).toBe(50);

            expect(() => product.changePrice(-5)).toThrow(ValidationError);
            expect(() => product.changePrice(Number.NaN)).toThrow(ValidationError);
            expect(product.price).toBe(50);
        });

        it("changeCategory altera a categoria e rejeita UUID inválido", () => {
            const product = new Product(validData);
            const outra = "123e4567-e89b-12d3-a456-426614174000";
            product.changeCategory(outra);
            expect(product.category_id).toBe(outra);

            expect(() => product.changeCategory("x")).toThrow(ValidationError);
        });

        it("changeDescription e changeImage alteram e aceitam null", () => {
            const product = new Product(validData);
            product.changeDescription("Nova");
            product.changeImage("🥗");
            expect(product.description).toBe("Nova");
            expect(product.image).toBe("🥗");

            product.changeDescription(null);
            product.changeImage(null);
            expect(product.description).toBeNull();
            expect(product.image).toBeNull();
        });

        it("makeUnavailable/makeAvailable e deactivate/activate mudam os status", () => {
            const product = new Product(validData);

            product.makeUnavailable();
            expect(product.available).toBe(false);
            product.makeAvailable();
            expect(product.available).toBe(true);

            product.deactivate();
            expect(product.active).toBe(false);
            product.activate();
            expect(product.active).toBe(true);
        });
    });

    describe("serialização", () => {
        it("toPersistence não inclui o id", () => {
            const product = new Product({ ...validData, id: "id-1" });
            expect(product.toPersistence()).toEqual({
                category_id: CATEGORY_ID,
                title: "Pizza de 5 queijos",
                description: "Pizza com 5 tipos de queijo",
                price: 80.99,
                image: "🍕",
                available: true,
                active: true
            });
        });

        it("toJSON inclui o id e os campos", () => {
            const product = new Product({ ...validData, id: "id-1" });
            expect(product.toJSON()).toMatchObject({ id: "id-1", title: "Pizza de 5 queijos", price: 80.99 });
        });
    });
});

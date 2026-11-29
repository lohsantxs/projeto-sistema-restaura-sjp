import { describe, it, expect } from "vitest";
import Category from "../../src/models/Category.js";
import { ValidationError } from "../../src/errors/AppError.js";

const validData = {
    name: "Pizzas",
    description: "Pizzas tradicionais e especiais",
    icon: "🍕",
    display_order: 1
};

describe("Model Category", () => {
    describe("constructor", () => {
        it("cria uma categoria válida, ativa por padrão", () => {
            const category = new Category(validData);

            expect(category.id).toBeUndefined();
            expect(category.name).toBe("Pizzas");
            expect(category.description).toBe("Pizzas tradicionais e especiais");
            expect(category.icon).toBe("🍕");
            expect(category.display_order).toBe(1);
            expect(category.active).toBe(true);
        });

        it("remove espaços do nome", () => {
            const category = new Category({ ...validData, name: "  Pizzas  " });
            expect(category.name).toBe("Pizzas");
        });

        it("aceita descrição e ícone opcionais", () => {
            const category = new Category({ name: "Drinks", display_order: 0 });

            expect(category.description).toBeNull();
            expect(category.icon).toBeNull();
        });

        it("transforma descrição vazia em null", () => {
            const category = new Category({ ...validData, description: "   " });
            expect(category.description).toBeNull();
        });

        it("aceita criar uma categoria inativa", () => {
            const category = new Category({ ...validData, active: false });
            expect(category.active).toBe(false);
        });

        it("rejeita nome com menos de 2 caracteres", () => {
            expect(() => new Category({ ...validData, name: "A" })).toThrow(ValidationError);
        });

        it("rejeita nome vazio", () => {
            expect(() => new Category({ ...validData, name: "   " })).toThrow(ValidationError);
        });

        it("rejeita nome que não é texto", () => {
            const props = { ...validData, name: 123 as unknown as string };
            expect(() => new Category(props)).toThrow(ValidationError);
        });

        it("rejeita ordem de exibição negativa", () => {
            expect(() => new Category({ ...validData, display_order: -1 })).toThrow(ValidationError);
        });

        it("rejeita ordem de exibição decimal", () => {
            expect(() => new Category({ ...validData, display_order: 1.5 })).toThrow(ValidationError);
        });

        it("rejeita descrição que não é texto", () => {
            const props = { ...validData, description: 10 as unknown as string };
            expect(() => new Category(props)).toThrow(ValidationError);
        });

        it("rejeita active que não é booleano", () => {
            const props = { ...validData, active: "sim" as unknown as boolean };
            expect(() => new Category(props)).toThrow(ValidationError);
        });
    });

    describe("restore", () => {
        it("monta o objeto vindo do banco sem validar", () => {
            const category = Category.restore({
                id: "id-1",
                name: "",
                description: null,
                icon: null,
                display_order: -5,
                active: null
            });

            expect(category.id).toBe("id-1");
            expect(category.active).toBe(true);
        });
    });

    describe("métodos", () => {
        it("rename altera o nome", () => {
            const category = new Category(validData);
            category.rename("  Massas ");
            expect(category.name).toBe("Massas");
        });

        it("rename rejeita nome inválido e mantém o anterior", () => {
            const category = new Category(validData);
            expect(() => category.rename("A")).toThrow(ValidationError);
            expect(category.name).toBe("Pizzas");
        });

        it("changeDescription e changeIcon alteram os campos", () => {
            const category = new Category(validData);
            category.changeDescription("Nova descrição");
            category.changeIcon("🍝");

            expect(category.description).toBe("Nova descrição");
            expect(category.icon).toBe("🍝");
        });

        it("changeDescription aceita null para limpar", () => {
            const category = new Category(validData);
            category.changeDescription(null);
            expect(category.description).toBeNull();
        });

        it("changeDescription e changeIcon rejeitam valores que não são texto", () => {
            const category = new Category(validData);
            expect(() => category.changeDescription(5 as unknown as string)).toThrow(ValidationError);
            expect(() => category.changeIcon(5 as unknown as string)).toThrow(ValidationError);
        });

        it("changeDisplayOrder altera a ordem", () => {
            const category = new Category(validData);
            category.changeDisplayOrder(7);
            expect(category.display_order).toBe(7);
        });

        it("changeDisplayOrder rejeita valor inválido", () => {
            const category = new Category(validData);
            expect(() => category.changeDisplayOrder(-1)).toThrow(ValidationError);
            expect(category.display_order).toBe(1);
        });

        it("deactivate e activate mudam o status", () => {
            const category = new Category(validData);
            category.deactivate();
            expect(category.active).toBe(false);
            category.activate();
            expect(category.active).toBe(true);
        });
    });

    describe("serialização", () => {
        it("toPersistence não inclui o id", () => {
            const category = new Category({ ...validData, id: "id-1" });
            expect(category.toPersistence()).toEqual({
                name: "Pizzas",
                description: "Pizzas tradicionais e especiais",
                icon: "🍕",
                display_order: 1,
                active: true
            });
        });

        it("toJSON inclui o id e os campos", () => {
            const category = new Category({ ...validData, id: "id-1" });
            expect(category.toJSON()).toEqual({
                id: "id-1",
                name: "Pizzas",
                description: "Pizzas tradicionais e especiais",
                icon: "🍕",
                display_order: 1,
                active: true
            });
        });
    });
});

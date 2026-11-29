import { describe, it, expect, vi, beforeEach } from "vitest";
import CategoryService from "../../src/services/CategoryService.js";
import Category from "../../src/models/Category.js";
import Product from "../../src/models/Product.js";
import type CategoryRepository from "../../src/repositories/CategoryRepository.js";
import type ProductRepository from "../../src/repositories/ProductRepository.js";
import { ConflictError, NotFoundError, ValidationError } from "../../src/errors/AppError.js";

vi.mock("../../src/config/supabase.js", () => ({ default: {} }));

const CATEGORY_ID = "123e4567-e89b-12d3-a456-426614174000";

const data = {
    name: "Pizzas",
    description: "Pizzas tradicionais",
    icon: "🍕",
    display_order: 1
};

function makeCategory(extra: { active?: boolean } = {}): Category {
    return new Category({ ...data, id: CATEGORY_ID, ...extra });
}

function makeProduct(): Product {
    return new Product({
        id: "prod-1",
        category_id: CATEGORY_ID,
        title: "Pizza Margherita",
        price: 49.9
    });
}

describe("CategoryService", () => {
    const categoryRepo = {
        findAll: vi.fn(),
        findById: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        remove: vi.fn(),
        searchByKeyword: vi.fn()
    };
    const productRepo = {
        findByCategoryId: vi.fn()
    };
    let service: CategoryService;

    beforeEach(() => {
        vi.resetAllMocks();
        service = new CategoryService(
            categoryRepo as unknown as CategoryRepository,
            productRepo as unknown as ProductRepository
        );
    });

    describe("listar e buscar", () => {
        it("list devolve as categorias do repository", async () => {
            const list = [makeCategory()];
            categoryRepo.findAll.mockResolvedValue(list);

            expect(await service.list()).toBe(list);
        });

        it("searchByKeyword repassa a palavra ao repository", async () => {
            categoryRepo.searchByKeyword.mockResolvedValue([]);

            await service.searchByKeyword("pizza");

            expect(categoryRepo.searchByKeyword).toHaveBeenCalledWith("pizza");
        });

        it("findById devolve a categoria encontrada", async () => {
            const category = makeCategory();
            categoryRepo.findById.mockResolvedValue(category);

            expect(await service.findById(CATEGORY_ID)).toBe(category);
        });

        it("findById lança NotFoundError quando não existe", async () => {
            categoryRepo.findById.mockResolvedValue(null);

            await expect(service.findById("x")).rejects.toThrow(NotFoundError);
        });
    });

    describe("create", () => {
        it("cria a categoria quando os dados são válidos", async () => {
            categoryRepo.create.mockImplementation(async (c: Category) => c);

            const created = await service.create(data);

            expect(created.name).toBe("Pizzas");
            expect(categoryRepo.create).toHaveBeenCalledTimes(1);
        });

        it("lança ValidationError para dados inválidos sem chamar o banco", async () => {
            await expect(service.create({ ...data, display_order: -1 })).rejects.toThrow(ValidationError);
            expect(categoryRepo.create).not.toHaveBeenCalled();
        });
    });

    describe("update", () => {
        it("atualiza só os campos informados e mantém o resto", async () => {
            categoryRepo.findById.mockResolvedValue(makeCategory());
            categoryRepo.update.mockImplementation(async (_id: string, c: Category) => c);

            const updated = await service.update(CATEGORY_ID, { name: "Massas" });

            expect(updated.name).toBe("Massas");
            expect(updated.description).toBe("Pizzas tradicionais");
            expect(updated.display_order).toBe(1);
        });

        it("mantém o status active atual quando não é informado", async () => {
            categoryRepo.findById.mockResolvedValue(makeCategory({ active: false }));
            categoryRepo.update.mockImplementation(async (_id: string, c: Category) => c);

            const updated = await service.update(CATEGORY_ID, { name: "Massas" });

            expect(updated.active).toBe(false);
        });

        it("permite alterar active", async () => {
            categoryRepo.findById.mockResolvedValue(makeCategory());
            categoryRepo.update.mockImplementation(async (_id: string, c: Category) => c);

            const updated = await service.update(CATEGORY_ID, { active: false });

            expect(updated.active).toBe(false);
        });

        it("lança NotFoundError quando a categoria não existe", async () => {
            categoryRepo.findById.mockResolvedValue(null);

            await expect(service.update("x", { name: "Massas" })).rejects.toThrow(NotFoundError);
        });

        it("lança NotFoundError quando o update não encontra o registro", async () => {
            categoryRepo.findById.mockResolvedValue(makeCategory());
            categoryRepo.update.mockResolvedValue(null);

            await expect(service.update(CATEGORY_ID, { name: "Massas" })).rejects.toThrow(NotFoundError);
        });

        it("lança ValidationError para dados inválidos", async () => {
            categoryRepo.findById.mockResolvedValue(makeCategory());

            await expect(service.update(CATEGORY_ID, { name: "A" })).rejects.toThrow(ValidationError);
            expect(categoryRepo.update).not.toHaveBeenCalled();
        });
    });

    describe("remove", () => {
        it("remove uma categoria sem produtos", async () => {
            categoryRepo.findById.mockResolvedValue(makeCategory());
            productRepo.findByCategoryId.mockResolvedValue([]);
            categoryRepo.remove.mockResolvedValue(true);

            await service.remove(CATEGORY_ID);

            expect(categoryRepo.remove).toHaveBeenCalledWith(CATEGORY_ID);
        });

        it("lança ConflictError quando a categoria tem produtos", async () => {
            categoryRepo.findById.mockResolvedValue(makeCategory());
            productRepo.findByCategoryId.mockResolvedValue([makeProduct()]);

            await expect(service.remove(CATEGORY_ID)).rejects.toThrow(ConflictError);
            expect(categoryRepo.remove).not.toHaveBeenCalled();
        });

        it("lança NotFoundError quando a categoria não existe", async () => {
            categoryRepo.findById.mockResolvedValue(null);

            await expect(service.remove("x")).rejects.toThrow(NotFoundError);
            expect(categoryRepo.remove).not.toHaveBeenCalled();
        });
    });
});

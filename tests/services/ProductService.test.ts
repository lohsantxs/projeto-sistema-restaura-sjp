import { describe, it, expect, vi, beforeEach } from "vitest";
import ProductService from "../../src/services/ProductService.js";
import Product from "../../src/models/Product.js";
import Category from "../../src/models/Category.js";
import type ProductRepository from "../../src/repositories/ProductRepository.js";
import type CategoryRepository from "../../src/repositories/CategoryRepository.js";
import { NotFoundError, ValidationError } from "../../src/errors/AppError.js";

vi.mock("../../src/config/supabase.js", () => ({ default: {} }));

const CATEGORY_ID = "123e4567-e89b-12d3-a456-426614174000";
const OTHER_CATEGORY_ID = "ded69c7a-3ff9-473e-8df8-367801e1644b";
const PRODUCT_ID = "5b7a0c1e-6a4b-4f0c-9d0e-2f6f0a5e1c11";

const data = {
    category_id: CATEGORY_ID,
    title: "Pizza Margherita",
    description: "Molho, mussarela e manjericão",
    price: 49.9,
    image: "🍕"
};

function makeProduct(): Product {
    return new Product({ ...data, id: PRODUCT_ID });
}

function makeCategory(): Category {
    return new Category({ id: CATEGORY_ID, name: "Pizzas", display_order: 1 });
}

describe("ProductService", () => {
    const productRepo = {
        findAll: vi.fn(),
        findById: vi.fn(),
        findByCategoryId: vi.fn(),
        searchByKeyword: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        remove: vi.fn()
    };
    const categoryRepo = {
        findById: vi.fn()
    };
    let service: ProductService;

    beforeEach(() => {
        vi.resetAllMocks();
        service = new ProductService(
            productRepo as unknown as ProductRepository,
            categoryRepo as unknown as CategoryRepository
        );
    });

    describe("listar e buscar", () => {
        it("list devolve os produtos do repository", async () => {
            const list = [makeProduct()];
            productRepo.findAll.mockResolvedValue(list);

            expect(await service.list()).toBe(list);
        });

        it("searchByKeyword repassa a palavra ao repository", async () => {
            productRepo.searchByKeyword.mockResolvedValue([]);

            await service.searchByKeyword("pizza");

            expect(productRepo.searchByKeyword).toHaveBeenCalledWith("pizza");
        });

        it("listByCategory devolve os produtos da categoria", async () => {
            const list = [makeProduct()];
            categoryRepo.findById.mockResolvedValue(makeCategory());
            productRepo.findByCategoryId.mockResolvedValue(list);

            expect(await service.listByCategory(CATEGORY_ID)).toBe(list);
        });

        it("listByCategory lança NotFoundError quando a categoria não existe", async () => {
            categoryRepo.findById.mockResolvedValue(null);

            await expect(service.listByCategory("x")).rejects.toThrow(NotFoundError);
            expect(productRepo.findByCategoryId).not.toHaveBeenCalled();
        });

        it("findById devolve o produto encontrado", async () => {
            const product = makeProduct();
            productRepo.findById.mockResolvedValue(product);

            expect(await service.findById(PRODUCT_ID)).toBe(product);
        });

        it("findById lança NotFoundError quando não existe", async () => {
            productRepo.findById.mockResolvedValue(null);

            await expect(service.findById("x")).rejects.toThrow(NotFoundError);
        });
    });

    describe("create", () => {
        it("cria o produto quando a categoria existe", async () => {
            categoryRepo.findById.mockResolvedValue(makeCategory());
            productRepo.create.mockImplementation(async (p: Product) => p);

            const created = await service.create(data);

            expect(created.title).toBe("Pizza Margherita");
            expect(productRepo.create).toHaveBeenCalledTimes(1);
        });

        it("lança ValidationError quando a categoria não existe", async () => {
            categoryRepo.findById.mockResolvedValue(null);

            await expect(service.create(data)).rejects.toThrow(ValidationError);
            expect(productRepo.create).not.toHaveBeenCalled();
        });

        it("lança ValidationError para dados inválidos sem consultar o banco", async () => {
            await expect(service.create({ ...data, price: -1 })).rejects.toThrow(ValidationError);
            expect(categoryRepo.findById).not.toHaveBeenCalled();
            expect(productRepo.create).not.toHaveBeenCalled();
        });
    });

    describe("update", () => {
        it("atualiza só os campos informados sem checar a categoria", async () => {
            productRepo.findById.mockResolvedValue(makeProduct());
            productRepo.update.mockImplementation(async (_id: string, p: Product) => p);

            const updated = await service.update(PRODUCT_ID, { price: 55 });

            expect(updated.price).toBe(55);
            expect(updated.title).toBe("Pizza Margherita");
            expect(categoryRepo.findById).not.toHaveBeenCalled();
        });

        it("permite alterar available e active", async () => {
            productRepo.findById.mockResolvedValue(makeProduct());
            productRepo.update.mockImplementation(async (_id: string, p: Product) => p);

            const updated = await service.update(PRODUCT_ID, { available: false, active: false });

            expect(updated.available).toBe(false);
            expect(updated.active).toBe(false);
        });

        it("checa a categoria quando ela muda", async () => {
            productRepo.findById.mockResolvedValue(makeProduct());
            categoryRepo.findById.mockResolvedValue(makeCategory());
            productRepo.update.mockImplementation(async (_id: string, p: Product) => p);

            const updated = await service.update(PRODUCT_ID, { category_id: OTHER_CATEGORY_ID });

            expect(updated.category_id).toBe(OTHER_CATEGORY_ID);
            expect(categoryRepo.findById).toHaveBeenCalledWith(OTHER_CATEGORY_ID);
        });

        it("lança ValidationError ao mudar para uma categoria que não existe", async () => {
            productRepo.findById.mockResolvedValue(makeProduct());
            categoryRepo.findById.mockResolvedValue(null);

            await expect(
                service.update(PRODUCT_ID, { category_id: OTHER_CATEGORY_ID })
            ).rejects.toThrow(ValidationError);
            expect(productRepo.update).not.toHaveBeenCalled();
        });

        it("lança NotFoundError quando o produto não existe", async () => {
            productRepo.findById.mockResolvedValue(null);

            await expect(service.update("x", { price: 10 })).rejects.toThrow(NotFoundError);
        });

        it("lança NotFoundError quando o update não encontra o registro", async () => {
            productRepo.findById.mockResolvedValue(makeProduct());
            productRepo.update.mockResolvedValue(null);

            await expect(service.update(PRODUCT_ID, { price: 10 })).rejects.toThrow(NotFoundError);
        });

        it("lança ValidationError para dados inválidos", async () => {
            productRepo.findById.mockResolvedValue(makeProduct());

            await expect(service.update(PRODUCT_ID, { price: -10 })).rejects.toThrow(ValidationError);
        });
    });

    describe("remove", () => {
        it("remove um produto existente", async () => {
            productRepo.findById.mockResolvedValue(makeProduct());
            productRepo.remove.mockResolvedValue(true);

            await service.remove(PRODUCT_ID);

            expect(productRepo.remove).toHaveBeenCalledWith(PRODUCT_ID);
        });

        it("lança NotFoundError quando o produto não existe", async () => {
            productRepo.findById.mockResolvedValue(null);

            await expect(service.remove("x")).rejects.toThrow(NotFoundError);
            expect(productRepo.remove).not.toHaveBeenCalled();
        });
    });
});

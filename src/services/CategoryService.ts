import Category, { type CategoryProps } from "../models/Category.js";
import CategoryRepository from "../repositories/CategoryRepository.js";
import ProductRepository from "../repositories/ProductRepository.js";
import { ConflictError, NotFoundError } from "../errors/AppError.js";
import { removeUndefined } from "../utils/validators.js";

export type CategoryData = Omit<CategoryProps, "id">;
export type CategoryUpdateData = Partial<CategoryData>;

export default class CategoryService {
    private categoryRepository: CategoryRepository;
    private productRepository: ProductRepository;

    constructor(
        categoryRepository: CategoryRepository = new CategoryRepository(),
        productRepository: ProductRepository = new ProductRepository()
    ) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    async list(): Promise<Category[]> {
        return this.categoryRepository.findAll();
    }

    async searchByKeyword(keyword: string): Promise<Category[]> {
        return this.categoryRepository.searchByKeyword(keyword);
    }

    async findById(id: string): Promise<Category> {
        const category = await this.categoryRepository.findById(id);
        if (!category) {
            throw new NotFoundError("Categoria não encontrada.");
        }
        return category;
    }

    async create(data: CategoryData): Promise<Category> {
        const category = new Category(data);
        return this.categoryRepository.create(category);
    }

    // Atualização parcial: o que não for informado continua como estava
    async update(id: string, data: CategoryUpdateData): Promise<Category> {
        const existing = await this.findById(id);

        const category = new Category({
            ...existing.toJSON(),
            ...removeUndefined(data),
            id
        });

        const updated = await this.categoryRepository.update(id, category);
        if (!updated) {
            throw new NotFoundError("Categoria não encontrada.");
        }
        return updated;
    }

    async remove(id: string): Promise<void> {
        await this.findById(id);

        const products = await this.productRepository.findByCategoryId(id);
        if (products.length > 0) {
            throw new ConflictError("Não é possível excluir uma categoria que possui produtos.");
        }

        await this.categoryRepository.remove(id);
    }
}

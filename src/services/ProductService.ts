import Product, { type ProductProps } from "../models/Product.js";
import ProductRepository from "../repositories/ProductRepository.js";
import CategoryRepository from "../repositories/CategoryRepository.js";
import { NotFoundError, ValidationError } from "../errors/AppError.js";
import { removeUndefined } from "../utils/validators.js";

export type ProductData = Omit<ProductProps, "id">;
export type ProductUpdateData = Partial<ProductData>;

export default class ProductService {
    private productRepository: ProductRepository;
    private categoryRepository: CategoryRepository;

    constructor(
        productRepository: ProductRepository = new ProductRepository(),
        categoryRepository: CategoryRepository = new CategoryRepository()
    ) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    async list(): Promise<Product[]> {
        return this.productRepository.findAll();
    }

    async searchByKeyword(keyword: string): Promise<Product[]> {
        return this.productRepository.searchByKeyword(keyword);
    }

    async listByCategory(categoryId: string): Promise<Product[]> {
        const category = await this.categoryRepository.findById(categoryId);
        if (!category) {
            throw new NotFoundError("Categoria não encontrada.");
        }
        return this.productRepository.findByCategoryId(categoryId);
    }

    async findById(id: string): Promise<Product> {
        const product = await this.productRepository.findById(id);
        if (!product) {
            throw new NotFoundError("Produto não encontrado.");
        }
        return product;
    }

    async create(data: ProductData): Promise<Product> {
        const product = new Product(data);
        await this.ensureCategoryExists(product.category_id);
        return this.productRepository.create(product);
    }

    // Atualização parcial: o que não for informado continua como estava
    async update(id: string, data: ProductUpdateData): Promise<Product> {
        const existing = await this.findById(id);

        const product = new Product({
            ...existing.toJSON(),
            ...removeUndefined(data),
            id
        });

        if (product.category_id !== existing.category_id) {
            await this.ensureCategoryExists(product.category_id);
        }

        const updated = await this.productRepository.update(id, product);
        if (!updated) {
            throw new NotFoundError("Produto não encontrado.");
        }
        return updated;
    }

    async remove(id: string): Promise<void> {
        await this.findById(id);
        await this.productRepository.remove(id);
    }

    private async ensureCategoryExists(categoryId: string): Promise<void> {
        const category = await this.categoryRepository.findById(categoryId);
        if (!category) {
            throw new ValidationError("A categoria informada não existe.");
        }
    }
}

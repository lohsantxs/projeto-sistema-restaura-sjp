import { ValidationError } from "../errors/ValidationError.js";
import { isOptionalText, isValidPrice, isValidText, isValidUuid, normalizeOptionalText } from "../utils/validators.js";

export interface ProductProps {
    id?: string | undefined;
    category_id: string;
    title: string;
    description?: string | null | undefined;
    price: number;
    image?: string | null | undefined;
    available?: boolean | undefined;
    active?: boolean | undefined;
}

export interface ProductRow {
    id: string;
    category_id: string;
    title: string;
    description: string | null;
    price: number;
    image: string | null;
    available: boolean | null;
    active: boolean | null;
}

export default class Product {
    private _id: string | undefined;
    private _category_id: string;
    private _title: string;
    private _description: string | null;
    private _price: number;
    private _image: string | null;
    private _available: boolean;
    private _active: boolean;

    constructor(props: ProductProps, validate = true) {
        const category_id = typeof props.category_id === "string" ? props.category_id.trim() : props.category_id;
        const title = typeof props.title === "string" ? props.title.trim() : props.title;
        const description = normalizeOptionalText(props.description) as string | null;
        const image = normalizeOptionalText(props.image) as string | null;
        const available = props.available === undefined ? true : props.available;
        const active = props.active === undefined ? true : props.active;

        if (validate) {
            Product.validateCategory(category_id);
            Product.validateTitle(title);
            Product.validateDescription(description);
            Product.validatePrice(props.price);
            Product.validateImage(image);
            Product.validateFlag(available, "available");
            Product.validateFlag(active, "active");
        }

        this._id = props.id;
        this._category_id = category_id;
        this._title = title;
        this._description = description;
        this._price = props.price;
        this._image = image;
        this._available = available;
        this._active = active;
    }

    // Monta o objeto vindo do banco, sem validar
    static restore(row: ProductRow): Product {
        return new Product(
            {
                id: row.id,
                category_id: row.category_id,
                title: row.title,
                description: row.description,
                price: Number(row.price),
                image: row.image,
                available: row.available ?? true,
                active: row.active ?? true
            },
            false
        );
    }

    private static validateCategory(categoryId: unknown): void {
        if (typeof categoryId !== "string" || categoryId.length === 0) {
            throw new ValidationError("A categoria do produto é obrigatória.");
        }

        if (!isValidUuid(categoryId)) {
            throw new ValidationError("O identificador da categoria deve ser um UUID válido.");
        }
    }

    private static validateTitle(title: unknown): void {
        if (!isValidText(title, 2, 150)) {
            throw new ValidationError("O título do produto é obrigatório (de 2 a 150 caracteres).");
        }
    }

    private static validateDescription(description: unknown): void {
        if (!isOptionalText(description, 500)) {
            throw new ValidationError("A descrição do produto deve ser um texto de até 500 caracteres.");
        }
    }

    private static validatePrice(price: unknown): void {
        if (!isValidPrice(price)) {
            throw new ValidationError("O preço do produto deve ser um número maior ou igual a zero.");
        }
    }

    private static validateImage(image: unknown): void {
        if (!isOptionalText(image, 255)) {
            throw new ValidationError("A imagem do produto deve ser um texto de até 255 caracteres.");
        }
    }

    private static validateFlag(value: unknown, field: string): void {
        if (typeof value !== "boolean") {
            throw new ValidationError(`O campo ${field} deve ser verdadeiro ou falso.`);
        }
    }

    get id(): string | undefined {
        return this._id;
    }

    get category_id(): string {
        return this._category_id;
    }

    get title(): string {
        return this._title;
    }

    get description(): string | null {
        return this._description;
    }

    get price(): number {
        return this._price;
    }

    get image(): string | null {
        return this._image;
    }

    get available(): boolean {
        return this._available;
    }

    get active(): boolean {
        return this._active;
    }

    changeCategory(newCategoryId: string): void {
        const categoryId = typeof newCategoryId === "string" ? newCategoryId.trim() : newCategoryId;
        Product.validateCategory(categoryId);
        this._category_id = categoryId;
    }

    rename(newTitle: string): void {
        const title = typeof newTitle === "string" ? newTitle.trim() : newTitle;
        Product.validateTitle(title);
        this._title = title;
    }

    changeDescription(newDescription: string | null): void {
        const description = normalizeOptionalText(newDescription) as string | null;
        Product.validateDescription(description);
        this._description = description;
    }

    changePrice(newPrice: number): void {
        Product.validatePrice(newPrice);
        this._price = newPrice;
    }

    changeImage(newImage: string | null): void {
        const image = normalizeOptionalText(newImage) as string | null;
        Product.validateImage(image);
        this._image = image;
    }

    makeAvailable(): void {
        this._available = true;
    }

    makeUnavailable(): void {
        this._available = false;
    }

    activate(): void {
        this._active = true;
    }

    deactivate(): void {
        this._active = false;
    }

    toPersistence() {
        return {
            category_id: this._category_id,
            title: this._title,
            description: this._description,
            price: this._price,
            image: this._image,
            available: this._available,
            active: this._active
        };
    }

    toJSON() {
        return {
            id: this._id,
            ...this.toPersistence()
        };
    }
}

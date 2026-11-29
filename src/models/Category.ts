import { ValidationError } from "../errors/ValidationError.js";
import { isNonNegativeInteger, isOptionalText, isValidText, normalizeOptionalText } from "../utils/validators.js";

export interface CategoryProps {
    id?: string | undefined;
    name: string;
    description?: string | null | undefined;
    icon?: string | null | undefined;
    display_order: number;
    active?: boolean | undefined;
}

export interface CategoryRow {
    id: string;
    name: string;
    description: string | null;
    icon: string | null;
    display_order: number;
    active: boolean | null;
}

export default class Category {
    private _id: string | undefined;
    private _name: string;
    private _description: string | null;
    private _icon: string | null;
    private _display_order: number;
    private _active: boolean;

    constructor(props: CategoryProps, validate = true) {
        const name = typeof props.name === "string" ? props.name.trim() : props.name;
        const description = normalizeOptionalText(props.description) as string | null;
        const icon = normalizeOptionalText(props.icon) as string | null;
        const active = props.active === undefined ? true : props.active;

        if (validate) {
            Category.validateName(name);
            Category.validateDescription(description);
            Category.validateIcon(icon);
            Category.validateDisplayOrder(props.display_order);
            Category.validateActive(active);
        }

        this._id = props.id;
        this._name = name;
        this._description = description;
        this._icon = icon;
        this._display_order = props.display_order;
        this._active = active;
    }

    // Monta o objeto vindo do banco, sem validar
    static restore(row: CategoryRow): Category {
        return new Category(
            {
                id: row.id,
                name: row.name,
                description: row.description,
                icon: row.icon,
                display_order: row.display_order,
                active: row.active ?? true
            },
            false
        );
    }

    private static validateName(name: unknown): void {
        if (!isValidText(name, 2, 100)) {
            throw new ValidationError("O nome da categoria é obrigatório (de 2 a 100 caracteres).");
        }
    }

    private static validateDescription(description: unknown): void {
        if (!isOptionalText(description, 255)) {
            throw new ValidationError("A descrição da categoria deve ser um texto de até 255 caracteres.");
        }
    }

    private static validateIcon(icon: unknown): void {
        if (!isOptionalText(icon, 10)) {
            throw new ValidationError("O ícone da categoria deve ser um texto de até 10 caracteres.");
        }
    }

    private static validateDisplayOrder(displayOrder: unknown): void {
        if (!isNonNegativeInteger(displayOrder)) {
            throw new ValidationError(
                "A ordem de exibição deve ser um número inteiro maior ou igual a zero."
            );
        }
    }

    private static validateActive(active: unknown): void {
        if (typeof active !== "boolean") {
            throw new ValidationError("O campo active deve ser verdadeiro ou falso.");
        }
    }

    get id(): string | undefined {
        return this._id;
    }

    get name(): string {
        return this._name;
    }

    get description(): string | null {
        return this._description;
    }

    get icon(): string | null {
        return this._icon;
    }

    get display_order(): number {
        return this._display_order;
    }

    get active(): boolean {
        return this._active;
    }

    rename(newName: string): void {
        const name = typeof newName === "string" ? newName.trim() : newName;
        Category.validateName(name);
        this._name = name;
    }

    changeDescription(newDescription: string | null): void {
        const description = normalizeOptionalText(newDescription) as string | null;
        Category.validateDescription(description);
        this._description = description;
    }

    changeIcon(newIcon: string | null): void {
        const icon = normalizeOptionalText(newIcon) as string | null;
        Category.validateIcon(icon);
        this._icon = icon;
    }

    changeDisplayOrder(newDisplayOrder: number): void {
        Category.validateDisplayOrder(newDisplayOrder);
        this._display_order = newDisplayOrder;
    }

    activate(): void {
        this._active = true;
    }

    deactivate(): void {
        this._active = false;
    }

    toPersistence() {
        return {
            name: this._name,
            description: this._description,
            icon: this._icon,
            display_order: this._display_order,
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

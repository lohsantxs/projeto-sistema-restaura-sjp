import supabase from "../config/supabase.js";
import Product, { type ProductRow } from "../models/Product.js";

const TABLE = "products";

export default class ProductRepository {
    async findAll(): Promise<Product[]> {
        const { data, error } = await supabase.from(TABLE).select("*");

        if (error) {
            throw error;
        }

        return (data as ProductRow[]).map((row) => Product.restore(row));
    }

    async findById(id: string): Promise<Product | null> {
        const { data, error } = await supabase
            .from(TABLE)
            .select("*")
            .eq("id", id)
            .maybeSingle();

        if (error) {
            throw error;
        }

        return data ? Product.restore(data as ProductRow) : null;
    }

    async findByCategoryId(categoryId: string): Promise<Product[]> {
        const { data, error } = await supabase
            .from(TABLE)
            .select("*")
            .eq("category_id", categoryId);

        if (error) {
            throw error;
        }

        return (data as ProductRow[]).map((row) => Product.restore(row));
    }

    async searchByKeyword(keyword: string): Promise<Product[]> {
        // vírgulas e parênteses quebram a sintaxe do filtro .or() do PostgREST
        const term = keyword.replace(/[,()]/g, " ").trim();

        const { data, error } = await supabase
            .from(TABLE)
            .select("*")
            .or(`title.ilike.%${term}%,description.ilike.%${term}%`);

        if (error) {
            throw error;
        }

        return (data as ProductRow[]).map((row) => Product.restore(row));
    }

    async create(product: Product): Promise<Product> {
        const { data, error } = await supabase
            .from(TABLE)
            .insert(product.toPersistence())
            .select()
            .single();

        if (error) {
            throw error;
        }

        return Product.restore(data as ProductRow);
    }

    async update(id: string, product: Product): Promise<Product | null> {
        const { data, error } = await supabase
            .from(TABLE)
            .update(product.toPersistence())
            .eq("id", id)
            .select()
            .maybeSingle();

        if (error) {
            throw error;
        }

        return data ? Product.restore(data as ProductRow) : null;
    }

    async remove(id: string): Promise<boolean> {
        const { data, error } = await supabase
            .from(TABLE)
            .delete()
            .eq("id", id)
            .select()
            .maybeSingle();

        if (error) {
            throw error;
        }

        return data !== null;
    }
}

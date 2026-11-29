import supabase from "../config/supabase.js";
import Category, { type CategoryRow } from "../models/Category.js";

const TABLE = "categories";

export default class CategoryRepository {
    async findAll(): Promise<Category[]> {
        const { data, error } = await supabase
            .from(TABLE)
            .select("*")
            .order("display_order", { ascending: true });

        if (error) {
            throw error;
        }

        return (data as CategoryRow[]).map((row) => Category.restore(row));
    }

    async findById(id: string): Promise<Category | null> {
        const { data, error } = await supabase
            .from(TABLE)
            .select("*")
            .eq("id", id)
            .maybeSingle();

        if (error) {
            throw error;
        }

        return data ? Category.restore(data as CategoryRow) : null;
    }

    async create(category: Category): Promise<Category> {
        const { data, error } = await supabase
            .from(TABLE)
            .insert(category.toPersistence())
            .select()
            .single();

        if (error) {
            throw error;
        }

        return Category.restore(data as CategoryRow);
    }

    async update(id: string, category: Category): Promise<Category | null> {
        const { data, error } = await supabase
            .from(TABLE)
            .update(category.toPersistence())
            .eq("id", id)
            .select()
            .maybeSingle();

        if (error) {
            throw error;
        }

        return data ? Category.restore(data as CategoryRow) : null;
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

    async searchByKeyword(keyword: string): Promise<Category[]> {
        // vírgulas e parênteses quebram a sintaxe do filtro .or() do PostgREST
        const term = keyword.replace(/[,()]/g, " ").trim();

        const { data, error } = await supabase
            .from(TABLE)
            .select("*")
            .or(`name.ilike.%${term}%,description.ilike.%${term}%`)
            .order("display_order", { ascending: true });

        if (error) {
            throw error;
        }

        return (data as CategoryRow[]).map((row) => Category.restore(row));
    }
}

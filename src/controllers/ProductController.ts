import type { Request, Response } from "express";
import ProductService from "../services/ProductService.js";
import { handleError } from "../errors/handleError.js";
import { ValidationError } from "../errors/AppError.js";

const service = new ProductService();

async function findAll(req: Request, res: Response): Promise<void> {
    try {
        const products = await service.list();
        res.status(200).json(products);
    } catch (error) {
        handleError(error, res);
    }
}

async function searchByKeyword(req: Request, res: Response): Promise<void> {
    try {
        const keyword = req.params.keyword ?? req.query.keyword;

        if (typeof keyword !== "string" || keyword.trim().length === 0) {
            throw new ValidationError("Palavra-chave não informada.");
        }

        const products = await service.searchByKeyword(keyword);
        res.status(200).json(products);
    } catch (error) {
        handleError(error, res);
    }
}

async function findByCategory(req: Request<{ categoryId: string }>, res: Response): Promise<void> {
    try {
        const products = await service.listByCategory(req.params.categoryId);
        res.status(200).json(products);
    } catch (error) {
        handleError(error, res);
    }
}

async function findById(req: Request<{ id: string }>, res: Response): Promise<void> {
    try {
        const product = await service.findById(req.params.id);
        res.status(200).json(product);
    } catch (error) {
        handleError(error, res);
    }
}

async function create(req: Request, res: Response): Promise<void> {
    try {
        const product = await service.create(req.body ?? {});
        res.status(201).json(product);
    } catch (error) {
        handleError(error, res);
    }
}

async function update(req: Request<{ id: string }>, res: Response): Promise<void> {
    try {
        const product = await service.update(req.params.id, req.body ?? {});
        res.status(200).json(product);
    } catch (error) {
        handleError(error, res);
    }
}

async function remove(req: Request<{ id: string }>, res: Response): Promise<void> {
    try {
        await service.remove(req.params.id);
        res.status(200).json({ message: "Produto removido com sucesso." });
    } catch (error) {
        handleError(error, res);
    }
}

export default {
    findAll,
    searchByKeyword,
    findByCategory,
    findById,
    create,
    update,
    remove
};

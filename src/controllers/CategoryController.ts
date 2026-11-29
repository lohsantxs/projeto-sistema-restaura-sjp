import type { Request, Response } from "express";
import CategoryService from "../services/CategoryService.js";
import { handleError } from "../errors/handleError.js";

const service = new CategoryService();

async function findAll(req: Request, res: Response): Promise<void> {
    try {
        const categories = await service.list();
        res.status(200).json(categories);
    } catch (error) {
        handleError(error, res);
    }
}

async function searchByKeyword(req: Request<{ keyword: string }>, res: Response): Promise<void> {
    try {
        const categories = await service.searchByKeyword(req.params.keyword);
        res.status(200).json(categories);
    } catch (error) {
        handleError(error, res);
    }
}

async function findById(req: Request<{ id: string }>, res: Response): Promise<void> {
    try {
        const category = await service.findById(req.params.id);
        res.status(200).json(category);
    } catch (error) {
        handleError(error, res);
    }
}

async function create(req: Request, res: Response): Promise<void> {
    try {
        const category = await service.create(req.body ?? {});
        res.status(201).json(category);
    } catch (error) {
        handleError(error, res);
    }
}

async function update(req: Request<{ id: string }>, res: Response): Promise<void> {
    try {
        const category = await service.update(req.params.id, req.body ?? {});
        res.status(200).json(category);
    } catch (error) {
        handleError(error, res);
    }
}

async function remove(req: Request<{ id: string }>, res: Response): Promise<void> {
    try {
        await service.remove(req.params.id);
        res.status(200).json({ message: "Categoria removida com sucesso!" });
    } catch (error) {
        handleError(error, res);
    }
}

export default {
    findAll,
    searchByKeyword,
    findById,
    create,
    update,
    remove
};

import { Router } from "express";
import ProductController from "../controllers/ProductController.js";

const router = Router();

/**
 * @openapi
 * /products:
 *   get:
 *     tags:
 *       - Products
 *     summary: Listar todos os produtos
 *     description: Retorna todos os produtos cadastrados
 *     responses:
 *       200:
 *         description: Lista de produtos retornada com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Product'
 *       500:
 *         description: Erro interno ao buscar produtos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorMessage'
 */
router.get("/", ProductController.findAll);

/**
 * @openapi
 * /products/search:
 *   get:
 *     tags:
 *       - Products
 *     summary: Buscar produtos por palavra-chave (query string)
 *     description: Pesquisa no título e na descrição dos produtos
 *     parameters:
 *       - in: query
 *         name: keyword
 *         required: true
 *         schema:
 *           type: string
 *           example: pizza
 *         description: palavra-chave utilizada na pesquisa
 *     responses:
 *       200:
 *         description: Produtos encontrados com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Product'
 *       400:
 *         description: Palavra-chave não informada.
 *       500:
 *         description: Erro interno ao pesquisar produtos.
 */
router.get("/search", ProductController.searchByKeyword);

/**
 * @openapi
 * /products/search/{keyword}:
 *   get:
 *     tags:
 *       - Products
 *     summary: Buscar produtos por palavra-chave
 *     description: Pesquisa no título e na descrição dos produtos
 *     parameters:
 *       - in: path
 *         name: keyword
 *         required: true
 *         schema:
 *           type: string
 *           example: pizza
 *         description: palavra-chave utilizada na pesquisa
 *     responses:
 *       200:
 *         description: Produtos encontrados com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Product'
 *       500:
 *         description: Erro interno ao pesquisar produtos.
 */
router.get("/search/:keyword", ProductController.searchByKeyword);

/**
 * @openapi
 * /products/category/{categoryId}:
 *   get:
 *     tags:
 *       - Products
 *     summary: Listar produtos de uma categoria
 *     description: Retorna todos os produtos que pertencem à categoria informada
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID da categoria
 *     responses:
 *       200:
 *         description: Produtos da categoria retornados com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Product'
 *       404:
 *         description: Categoria não encontrada.
 *       500:
 *         description: Erro interno ao buscar produtos da categoria.
 */
router.get("/category/:categoryId", ProductController.findByCategory);

/**
 * @openapi
 * /products/{id}:
 *   get:
 *     tags:
 *       - Products
 *     summary: Buscar produto por ID
 *     description: Retorna um produto específico pelo seu identificador
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do produto
 *     responses:
 *       200:
 *         description: Produto encontrado com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       404:
 *         description: Produto não encontrado.
 *       500:
 *         description: Erro interno ao buscar produto.
 */
router.get("/:id", ProductController.findById);

/**
 * @openapi
 * /products:
 *   post:
 *     tags:
 *       - Products
 *     summary: Criar um produto
 *     description: Cadastra um novo produto em uma categoria existente
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateProduct'
 *     responses:
 *       201:
 *         description: Produto criado com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       400:
 *         description: Dados inválidos ou categoria inexistente.
 *       500:
 *         description: Erro interno ao criar produto.
 */
router.post("/", ProductController.create);

/**
 * @openapi
 * /products/{id}:
 *   put:
 *     tags:
 *       - Products
 *     summary: Atualizar um produto
 *     description: Atualiza os dados de um produto existente (apenas os campos enviados)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do produto
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProduct'
 *     responses:
 *       200:
 *         description: Produto atualizado com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       400:
 *         description: Dados inválidos ou categoria inexistente.
 *       404:
 *         description: Produto não encontrado.
 *       500:
 *         description: Erro interno ao atualizar produto.
 */
router.put("/:id", ProductController.update);

/**
 * @openapi
 * /products/{id}:
 *   delete:
 *     tags:
 *       - Products
 *     summary: Remover um produto
 *     description: Remove um produto pelo seu identificador
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do produto
 *     responses:
 *       200:
 *         description: Produto removido com sucesso.
 *       404:
 *         description: Produto não encontrado.
 *       500:
 *         description: Erro interno ao remover produto.
 */
router.delete("/:id", ProductController.remove);

export default router;

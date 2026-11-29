# Sistema de Autoatendimento para Restaurante – API REST

## Sobre o Projeto

Este projeto consiste no desenvolvimento de uma API REST voltada para um sistema de autoatendimento em restaurantes. A aplicação permite organizar um cardápio digital por meio do cadastro e gerenciamento de categorias e produtos.

As categorias podem representar diferentes partes do cardápio, como pizzas, bebidas e sobremesas. Dentro de cada uma delas, é possível cadastrar produtos com informações como nome, descrição, preço e disponibilidade.

A API foi desenvolvida para permitir que essas informações sejam consultadas e administradas de maneira organizada, facilitando o acesso dos clientes ao cardápio.

**Finalidade:** disponibilizar operações CRUD (criar, consultar, atualizar e excluir) para categorias e produtos, utilizando o Supabase como banco de dados PostgreSQL. O projeto também conta com validações nas regras de negócio e testes automatizados para verificar o funcionamento da aplicação.

---

## Dados do Aluno

- **Nome:** Lohanna Pereira dos Santos
- **Curso:** Engenharia de Software – 4º Período – Turma B (sex)
- **Disciplina:** Desenvolvimento Back-End

---

## Ferramentas e Conceitos Aplicados

As principais tecnologias e práticas utilizadas durante o desenvolvimento foram:

- **Node.js (v20+ / v22+) e TypeScript:** utilizados no ambiente de execução e na implementação da aplicação.
- **Express 5:** responsável pela criação e organização das rotas HTTP.
- **PostgreSQL / Supabase:** armazenamento e gerenciamento dos dados por meio da biblioteca `@supabase/supabase-js`.
- **Vitest e Supertest:** ferramentas utilizadas nos testes automatizados, com banco de dados simulado em memória, sem necessidade de conexão com o Supabase.
- **Swagger UI:** documentação dos endpoints, disponível em `/api-docs`.

### Organização e padrões de desenvolvimento

- **Arquitetura em camadas (MVC + Service):** o projeto divide suas responsabilidades entre Routes, Controllers, Services, Repositories e Models. Cada camada possui uma função específica dentro da aplicação.
- **Repository Pattern:** utilizado para separar as operações de acesso ao banco de dados das regras de negócio, por meio das classes `CategoryRepository` e `ProductRepository`.
- **Programação Orientada a Objetos (POO):** aplicada nos modelos `Category` e `Product`, que utilizam atributos privados, encapsulamento, setters com validações e método estático `restore`.
- **Tratamento de exceções:** foram criadas classes específicas para representar erros, como `ValidationError` (400), `NotFoundError` (404) e `ConflictError` (409). O método central `handleError` identifica essas exceções e retorna o código HTTP correspondente.

---

## Organização das Pastas

A aplicação foi dividida em diretórios para facilitar a manutenção e a localização dos arquivos.

```text
src/
├── config/             # Configurações do Supabase e Swagger
├── controllers/        # Controle das requisições HTTP
├── errors/             # Classes de erros e tratamento de exceções
├── models/             # Modelos das entidades e suas validações
├── repositories/       # Comunicação com o banco de dados
├── routes/             # Definição dos endpoints e documentação
├── services/           # Implementação das regras de negócio
├── utils/              # Funções auxiliares de validação
├── app.ts              # Configuração do Express e suas rotas
└── server.ts           # Inicialização do servidor

tests/
├── helpers/            # Simulação do Supabase em memória
├── integration/        # Testes de integração das rotas
├── models/             # Testes dos modelos
└── services/           # Testes dos serviços

sql/
└── schema.sql          # Estrutura SQL das tabelas
```

---

## Modelagem dos Dados

O banco de dados possui duas entidades principais: `Category` e `Product`.

### 1. Categoria – Category (`categories`)

Armazena as informações referentes às divisões do cardápio.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | UUID | Identificador único da categoria (chave primária) |
| `name` | varchar(100) | Nome da categoria, obrigatório e sem espaços vazios |
| `description` | varchar(255) | Informações adicionais sobre a categoria |
| `icon` | varchar(10) | Emoji ou ícone utilizado para identificação |
| `display_order` | integer | Posição da categoria no cardápio (valor maior ou igual a zero) |
| `active` | boolean | Indica se a categoria está ativa (padrão: `true`) |
| `created_at` | timestamptz | Data e horário do cadastro |
| `updated_at` | timestamptz | Data e horário da última alteração |

### 2. Produto – Product (`products`)

Representa os itens que podem ser disponibilizados no cardápio.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | UUID | Código identificador do produto (chave primária) |
| `category_id` | UUID | Referência à categoria à qual o produto pertence |
| `title` | varchar(150) | Nome do produto, campo obrigatório |
| `description` | varchar(500) | Descrição do produto e seus ingredientes |
| `price` | numeric(10,2) | Valor do produto, obrigatório e maior que zero |
| `image` | varchar(255) | Endereço da imagem do produto |
| `available` | boolean | Define se o produto está disponível (padrão: `true`) |
| `active` | boolean | Indica se o produto está ativo (padrão: `true`) |
| `created_at` | timestamptz | Data e horário de criação |
| `updated_at` | timestamptz | Data e horário da última atualização |

### Relação entre as entidades

A relação utilizada é de **um para muitos (1:N)**:

- Uma categoria pode possuir vários produtos cadastrados.
- Cada produto está associado a apenas uma categoria, por meio do campo `category_id`.

---

## Configuração do Banco de Dados

O projeto utiliza o Supabase com PostgreSQL para armazenar as categorias e os produtos.

Para criar as tabelas, execute o código abaixo no **SQL Editor** do Supabase. O mesmo script está disponível no arquivo `sql/schema.sql`.

```sql
create table categories (
    id uuid primary key default gen_random_uuid(),
    name varchar(100) not null,
    description varchar(255),
    icon varchar(10),
    display_order integer not null,
    active boolean not null default true,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

create table products (
    id uuid primary key default gen_random_uuid(),
    category_id uuid not null,
    title varchar(150) not null,
    description varchar(500),
    price numeric(10, 2) not null,
    image varchar(255),
    available boolean not null default true,
    active boolean not null default true,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now(),

    constraint fk_products_category
        foreign key (category_id)
        references categories(id)
        on delete cascade
);
```

---

## Instalação e Execução

Para executar o projeto localmente, siga as etapas abaixo.

### 1. Baixar o projeto

Clone o repositório e entre na pasta:

```bash
git clone https://github.com/lohsantxs/projeto-sistema-restaura-sjp.git
cd projeto-sistema-restaura-sjp
```

### 2. Instalar os pacotes

Execute o comando para instalar as dependências necessárias:

```bash
npm install
```

### 3. Preparar as variáveis de ambiente

Crie o arquivo `.env` utilizando o `.env.example` como referência:

```bash
cp .env.example .env
```

Depois, informe as credenciais do seu projeto Supabase:

```env
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_SECRET_KEY=sua-chave-secreta-service-role
```

O arquivo `.env` está no `.gitignore` e não deve ser enviado ao GitHub. O servidor sobe na porta `3000`.

### 4. Iniciar a aplicação

Com as configurações concluídas, utilize os comandos disponíveis:

**Desenvolvimento:**

Inicia o servidor em modo de desenvolvimento, com atualização automática:

```bash
npm run dev
```

**Testes automatizados:**

Executa os testes utilizando Vitest:

```bash
npm test
```

**Cobertura dos testes:**

Gera o relatório de cobertura, considerando o mínimo de 60%:

```bash
npm run test:coverage
```

**Documentação da API:**

Com o servidor em execução, a documentação pode ser consultada pelo navegador:

`http://localhost:3000/api-docs`

**Compilação e execução em produção:**

```bash
npm run build
npm start
```

---

## Rotas Disponíveis na API

A aplicação disponibiliza endpoints para consultar, cadastrar, modificar e excluir categorias e produtos.

### Endpoints de Categorias

Base: `/categories`

| Método | Rota | Funcionalidade |
|---|---|---|
| `GET` | `/categories` | Consulta todas as categorias cadastradas |
| `GET` | `/categories/:id` | Busca uma categoria pelo identificador |
| `GET` | `/categories/search/:keyword` | Localiza categorias pelo nome ou descrição |
| `POST` | `/categories` | Adiciona uma nova categoria |
| `PUT` | `/categories/:id` | Modifica os dados de uma categoria |
| `DELETE` | `/categories/:id` | Exclui uma categoria pelo ID (não permite exclusão caso existam produtos vinculados) |

### Endpoints de Produtos

Base: `/products`

| Método | Rota | Funcionalidade |
|---|---|---|
| `GET` | `/products` | Retorna todos os produtos cadastrados |
| `GET` | `/products/:id` | Consulta um produto específico pelo ID |
| `GET` | `/products/category/:categoryId` | Exibe os produtos pertencentes a determinada categoria |
| `GET` | `/products/search/:keyword` | Pesquisa produtos por palavra-chave (também aceita `/products/search?keyword=`) |
| `POST` | `/products` | Registra um novo produto |
| `PUT` | `/products/:id` | Altera as informações de um produto |
| `DELETE` | `/products/:id` | Remove um produto pelo identificador |

---

## Exemplos de Uso

A seguir estão alguns exemplos de dados que podem ser enviados nas requisições da API.

### Cadastro de uma categoria

**POST `/categories`**

```json
{
  "name": "Pizzas",
  "description": "Pizzas artesanais de fermentação natural",
  "icon": "🍕",
  "display_order": 1
}
```

### Cadastro de um produto

**POST `/products`**

```json
{
  "category_id": "e89d1b64-8df6-4ad9-90b4-7164eb3a1f89",
  "title": "Pizza Margherita Especial",
  "description": "Molho de tomate pelado, mussarela de búfala e manjericão fresco",
  "price": 49.90,
  "image": "https://exemplo.com/pizza-margherita.jpg"
}
```

### Alteração de um produto

**PUT `/products/:id`**

```json
{
  "price": 54.90,
  "available": true
}
```

---

## Respostas HTTP

As requisições retornam códigos de status HTTP para indicar o resultado de cada operação.

| Código | Significado |
|---|---|
| `200 OK` | Operação realizada com sucesso, como consulta, atualização ou exclusão |
| `201 Created` | Registro criado com sucesso |
| `400 Bad Request` | Dados enviados incorretamente ou falha em alguma validação |
| `404 Not Found` | Categoria ou produto não localizado |
| `409 Conflict` | Conflito com alguma regra de negócio, como tentar excluir uma categoria que possui produtos |
| `500 Internal Server Error` | Erro interno durante a execução da aplicação ou na comunicação com o banco de dados |

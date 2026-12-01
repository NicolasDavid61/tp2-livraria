# Trabalho Prático 2: API REST Relacional e Interface Gráfica

Sistema cliente-servidor para cadastro de **livros** e **autores**.

- **Backend:** Java 17+, Spring Boot 3, Spring Web, Spring Data JPA, Bean Validation, banco H2.
- **Frontend:** HTML5, CSS3 e JavaScript puro (Fetch API), sem frameworks.

O frontend conversa com o backend exclusivamente por requisições HTTP (JSON).

## Estrutura

```
tp2-livraria/
├── backend/                 API REST (Spring Boot)
│   └── src/main/java/com/livraria/api/
│       ├── controller/      AutorController, LivroController
│       ├── model/           Autor, Livro (@Entity)
│       ├── dto/             LivroRequest (entrada validada)
│       ├── repository/      AutorRepository, LivroRepository (JpaRepository)
│       ├── exception/       GlobalExceptionHandler (400, 404, 409)
│       └── config/          CorsConfig, DataLoader (carga inicial)
└── frontend/                Interface web
    ├── index.html
    ├── style.css
    └── app.js
```

## Entidades e relacionamento

**1 Autor possui N Livros** (`@ManyToOne` em `Livro`, chave estrangeira `autor_id`).

| Entidade | Campos |
|---|---|
| `Autor` | `id`, `nome`* |
| `Livro` | `id`, `titulo`*, `anoPublicacao`*, `autor_id`* (FK para Autor) |

\* campos com validação obrigatória no backend e refletida na interface.

Ao listar livros, o JSON já traz o autor aninhado (JOIN).

## Como executar

### 1. API (backend)

Requisitos: JDK 17 ou superior e Maven.

```bash
cd backend
mvn spring-boot:run
```

A API sobe em `http://localhost:8080`. O schema é criado automaticamente (`ddl-auto=update`) e a carga inicial insere 3 autores e 3 livros. O banco H2 é em memória: os dados reiniciam a cada execução. Console do banco: `http://localhost:8080/h2-console` (JDBC URL `jdbc:h2:mem:livrariadb`, usuário `sa`, senha vazia).

### 2. Interface gráfica (frontend)

Com a API rodando, abra o frontend de um destes jeitos:

- Dar duplo clique em `frontend/index.html`; ou
- Servir a pasta: `cd frontend && python -m http.server 5500` e acessar `http://localhost:5500`; ou
- Usar a extensão Live Server do VS Code.

A URL da API fica na primeira linha de `frontend/app.js` (`const API = "http://localhost:8080/api"`).

## Rotas da API

| Método | Rota | Descrição | Sucesso | Erros |
|---|---|---|---|---|
| GET | `/api/livros` | Lista livros (com autor aninhado) | 200 | |
| GET | `/api/livros/{id}` | Busca um livro | 200 | 404 |
| POST | `/api/livros` | Cria livro | 201 | 400, 404 (autor inexistente) |
| PUT | `/api/livros/{id}` | Atualiza livro | 200 | 400, 404 |
| DELETE | `/api/livros/{id}` | Exclui livro | 204 | 404 |
| GET | `/api/autores` | Lista autores | 200 | |
| GET | `/api/autores/{id}` | Busca um autor | 200 | 404 |
| POST | `/api/autores` | Cria autor | 201 | 400 |
| DELETE | `/api/autores/{id}` | Exclui autor | 204 | 404, 409 (possui livros) |

### Exemplos de JSON

**POST / PUT `/api/livros`** (o autor é informado pelo id):

```json
{
  "titulo": "Dom Casmurro",
  "anoPublicacao": 1899,
  "autorId": 1
}
```

**Resposta (201 / 200 / GET):**

```json
{
  "id": 1,
  "titulo": "Dom Casmurro",
  "anoPublicacao": 1899,
  "autor": { "id": 1, "nome": "Machado de Assis" }
}
```

**POST `/api/autores`:**

```json
{ "nome": "Graciliano Ramos" }
```

**Erro de validação (400):**

```json
{
  "status": 400,
  "mensagem": "Dados inválidos. Corrija os campos destacados.",
  "erros": {
    "titulo": "O título é obrigatório",
    "autorId": "Selecione um autor"
  }
}
```

**Conflito ao excluir autor com livros (409):**

```json
{
  "status": 409,
  "mensagem": "Não é possível excluir: existem livros vinculados a este autor.",
  "erros": {}
}
```

## Validações

| Campo | Regra |
|---|---|
| `Livro.titulo` | obrigatório, até 200 caracteres |
| `Livro.anoPublicacao` | obrigatório, entre 1000 e 2100 |
| `Livro.autorId` | obrigatório e deve existir |
| `Autor.nome` | obrigatório, até 120 caracteres |

Na interface, os erros 400 aparecem sob cada campo, os demais (404, 409, servidor fora do ar) aparecem em um alerta no topo da página.

## Testando com Postman / Insomnia

Importe as rotas acima e teste antes de usar a interface. Exemplo com curl:

```bash
curl -s http://localhost:8080/api/livros
curl -s -X POST http://localhost:8080/api/livros \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Vidas Secas","anoPublicacao":1938,"autorId":3}'
```

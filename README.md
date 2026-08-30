# SA Projeto Integração

Projeto de exemplo de uma API REST para gestão de pedidos de uma indústria (transformadores), construído com Node.js, Express e MySQL. O projeto foi desenvolvido como estudo de arquitetura em camadas (rotas, controladores, serviços e repositórios) e de integração entre entidades relacionadas (cliente, produto, pedido e item de pedido).

## Índice

- [Tecnologias utilizadas](#tecnologias-utilizadas)
- [Pré-requisitos](#pré-requisitos)
- [Como executar o projeto](#como-executar-o-projeto)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Responsabilidade de cada camada](#responsabilidade-de-cada-camada)
- [Modelo de dados](#modelo-de-dados)
- [Endpoints disponíveis](#endpoints-disponíveis)
- [Padrão de resposta da API](#padrão-de-resposta-da-api)
- [Tratamento de erros](#tratamento-de-erros)

---

## Tecnologias utilizadas

| Tecnologia | Função no projeto |
|---|---|
| **Node.js** | Ambiente de execução JavaScript no back-end |
| **Express 5** | Framework para criação das rotas e da API HTTP |
| **MySQL2** (`mysql2/promise`) | Driver de conexão com o banco de dados MySQL/MariaDB, com suporte a `async/await` |
| **MySQL / MariaDB (XAMPP)** | Banco de dados relacional utilizado para persistência |
| **CORS** | Middleware que libera requisições de origens diferentes (ex: front-end rodando em outra porta) |
| **Nodemon** | Reinicia o servidor automaticamente a cada alteração de código, usado apenas em desenvolvimento |
| **ES Modules** (`import`/`export`) | Padrão de módulos utilizado em todo o projeto (`"type": "module"` no `package.json`) |

---

## Pré-requisitos

Antes de rodar o projeto, você precisa ter instalado:

- [Node.js](https://nodejs.org/) (recomendado v18 ou superior)
- [XAMPP](https://www.apachefriends.org/) (ou outro servidor MySQL/MariaDB local)
- Um cliente para testar a API: [Postman](https://www.postman.com/) ou [Insomnia](https://insomnia.rest/)

---

## Como executar o projeto

### 1. Clonar o repositório e instalar as dependências

```bash
git clone <url-do-repositorio>
cd sa_projeto_integracao
npm install
```

### 2. Criar o banco de dados

Inicie o MySQL pelo painel do XAMPP e execute o script SQL de criação do banco e das tabelas (`cliente`, `produto`, `pedido`, `item_pedido`) disponível na pasta `docs/`.

```sql
CREATE DATABASE IF NOT EXISTS industria_transformadores
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

> O projeto **não cria as tabelas automaticamente** — isso é uma decisão de arquitetura proposital, para manter a criação do schema separada da aplicação (veja mais em [Tratamento de erros](#tratamento-de-erros)).

### 3. Configurar a conexão com o banco

No arquivo `backend/config/db.js`, ajuste as credenciais de acesso conforme o seu ambiente local:

```javascript
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '', // no XAMPP, o usuário root geralmente não tem senha
  database: 'industria_transformadores',
  waitForConnections: true,
  connectionLimit: 10,
});
```

### 4. Rodar o servidor em modo desenvolvimento

```bash
npm run dev
```

Se tudo estiver certo, o terminal deve exibir:

```
### SERVIDOR ATIVO ###
Servidor rodando na porta 3000
```

O servidor só sobe se a conexão com o banco funcionar **e** todas as tabelas esperadas existirem — caso contrário, a inicialização é interrompida com uma mensagem de erro (veja [Tratamento de erros](#tratamento-de-erros)).

### 5. Testar a API

Acesse `http://localhost:3000` seguido do endpoint desejado (ex: `http://localhost:3000/clientes`) pelo navegador (para requisições `GET`) ou pelo Postman/Insomnia (para `POST`, `PUT`, `DELETE`).

---

## Estrutura de pastas

```
sa_projeto_integracao/
├── backend/
│   ├── config/          → configuração de conexão com o banco
│   ├── controller/      → recebe requisições HTTP e devolve respostas
│   ├── repository/      → executa as queries SQL no banco de dados
│   ├── routes/          → define os endpoints de cada entidade
│   ├── services/        → regras de negócio e validação dos dados
│   ├── startup/         → verificações executadas na inicialização
│   └── server.js        → ponto de entrada da aplicação
├── docs/                → documentação e scripts SQL do projeto
├── frontend/            → interface do usuário (se aplicável)
├── package.json
└── README.md
```

---

## Responsabilidade de cada camada

O projeto segue uma arquitetura em camadas, onde cada uma tem uma responsabilidade única e bem definida. O fluxo de uma requisição percorre as camadas nesta ordem:

```
Cliente (Postman/Front-end)
        ↓
      Rota
        ↓
   Controlador
        ↓
     Serviço
        ↓
   Repositório
        ↓
  Banco de dados
```

### Rotas (`routes/`)

Define **qual URL** e **qual verbo HTTP** (GET, POST, etc.) aciona qual função do controlador. Não contém lógica alguma — apenas mapeia endpoint → controlador.

```javascript
router.get('/', listar);
router.post('/', criar);
router.get('/:id', buscarPorId);
```

### Controladores (`controller/`)

Faz a ponte entre o Express e as regras de negócio. Lê os dados da requisição (`req.body`, `req.params`), chama o serviço correspondente e devolve a resposta HTTP (`res.status(...).json(...)`). **Não conhece SQL** e **não contém regra de negócio** — só orquestra a entrada e a saída.

### Serviços (`services/`)

É onde vive a **regra de negócio**: validações de campos obrigatórios, formato, limites de tamanho, e qualquer lógica que decida se uma operação pode ou não acontecer. Não conhece o Express (não vê `req`/`res`) e não executa SQL diretamente — delega isso ao repositório. Essa separação permite que a mesma regra de negócio seja reutilizada fora do contexto HTTP (ex: um script de importação em lote), sem precisar duplicar código.

### Repositórios (`repository/`)

Camada responsável exclusivamente por conversar com o banco de dados — executa `INSERT`, `SELECT`, `UPDATE`, `DELETE` usando o pool de conexões. Não sabe nada sobre regras de negócio ou sobre a requisição HTTP que originou a chamada.

### Startup (`startup/`)

Contém verificações que rodam **uma única vez**, no momento em que a aplicação é iniciada — antes do servidor começar a aceitar requisições. Nesse projeto, é responsável por confirmar que o banco de dados está acessível e que todas as tabelas esperadas existem.

### Config (`config/`)

Guarda configurações estáticas da aplicação, como a criação do pool de conexões com o banco de dados.

---

## Modelo de dados

O projeto trabalha com quatro entidades principais:

| Entidade | Descrição |
|---|---|
| `cliente` | Dados cadastrais do cliente (nome, cidade, estado, email, telefone) |
| `produto` | Catálogo de produtos disponíveis, com preço vigente (`valor_atual`) |
| `pedido` | Pedido feito por um cliente, com status e valor total |
| `item_pedido` | Tabela associativa entre `pedido` e `produto`, representando os produtos e quantidades de cada pedido, com o preço praticado no momento da compra |

### Relacionamentos

- Um **cliente** pode ter **N pedidos** (1:N)
- Um **pedido** pode ter **N itens** (1:N)
- Um **produto** pode aparecer em **N itens de pedido** diferentes (1:N)
- `item_pedido` resolve a relação **N:N** entre `pedido` e `produto`

Mais detalhes sobre essa modelagem e o motivo de cada decisão estão descritos no segundo README, focado na lógica de integração.

---

## Endpoints disponíveis

### Clientes (`/clientes`)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/clientes` | Lista todos os clientes cadastrados |
| `POST` | `/clientes` | Cadastra um novo cliente |

### Produtos (`/produtos`)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/produtos` | Lista todos os produtos cadastrados |
| `GET` | `/produtos/:id` | Busca um produto específico pelo ID |
| `POST` | `/produtos` | Cadastra um novo produto |

### Pedidos (`/pedidos`)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/pedidos` | Lista todos os pedidos |
| `GET` | `/pedidos/:id` | Busca um pedido específico pelo ID |
| `POST` | `/pedidos` | Cadastra um novo pedido |

### Itens de pedido (`/itemPedidos`)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/itemPedidos` | Lista todos os itens de pedido |
| `GET` | `/itemPedidos/pedido/:pedido_id` | Lista os itens de um pedido específico |
| `POST` | `/itemPedidos` | Cadastra um novo item de pedido |

---

## Padrão de resposta da API

Todas as respostas seguem um formato consistente, contendo uma mensagem descritiva e os dados retornados:

```json
{
  "mensagem": "Lista de itens de pedidos.",
  "dados": []
}
```

Em caso de erro, a resposta segue o formato:

```json
{
  "erro": "Descrição do que deu errado"
}
```

---

## Tratamento de erros

O projeto segue o princípio de que **cada camada só sabe lidar com o tipo de erro relacionado à sua responsabilidade**:

- O **repositório** captura erros de banco de dados (conexão, SQL inválido) e os relança para a camada acima.
- O **serviço** lança erros de validação (`throw new Error(...)`) quando os dados recebidos não atendem às regras de negócio.
- O **controlador** captura qualquer erro que "suba" das camadas inferiores (`try/catch`) e o transforma em uma resposta HTTP apropriada (`400` para erro de validação, `404` para recurso não encontrado, `500` para erro inesperado).

Na inicialização, a aplicação também verifica proativamente se o banco de dados e as tabelas esperadas existem, evitando que o servidor suba em um estado inconsistente — se essa verificação falhar, a aplicação não inicia e exibe o motivo no console.
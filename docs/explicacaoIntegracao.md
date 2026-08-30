# Lógica de Integração — SA Projeto Integração

Este documento detalha **como as camadas se comunicam entre si** e **como as entidades do banco de dados se relacionam**, servindo como referência de estudo sobre integração em uma API construída em camadas (rotas → controlador → serviço → repositório).

## Índice

- [Lógica de Integração — SA Projeto Integração](#lógica-de-integração--sa-projeto-integração)
  - [Índice](#índice)
  - [Visão geral do fluxo de uma requisição](#visão-geral-do-fluxo-de-uma-requisição)
  - [Integração entre camadas](#integração-entre-camadas)
    - [Rota → Controlador](#rota--controlador)
    - [Controlador → Serviço](#controlador--serviço)
    - [Serviço → Repositório](#serviço--repositório)
    - [Repositório → Banco de dados](#repositório--banco-de-dados)
  - [Integração entre entidades](#integração-entre-entidades)
    - [Por que `item_pedido` existe como tabela separada](#por-que-item_pedido-existe-como-tabela-separada)
    - [Por que `valor_unitario` é duplicado em relação a `produto.valor_atual`](#por-que-valor_unitario-é-duplicado-em-relação-a-produtovalor_atual)
    - [Como a integração entre `item_pedido` e `produto` acontece no código](#como-a-integração-entre-item_pedido-e-produto-acontece-no-código)
    - [Por que não confiar no valor enviado pelo cliente da API](#por-que-não-confiar-no-valor-enviado-pelo-cliente-da-api)
  - [Estudo de caso: criação de um item de pedido](#estudo-de-caso-criação-de-um-item-de-pedido)
  - [Verificação de ambiente na inicialização](#verificação-de-ambiente-na-inicialização)
  - [Propagação e tratamento de erros entre camadas](#propagação-e-tratamento-de-erros-entre-camadas)
    - [Regra geral de propagação](#regra-geral-de-propagação)
    - [Por que o `catch` nunca deve ficar vazio](#por-que-o-catch-nunca-deve-ficar-vazio)
    - [Por que liberar conexões mesmo em caso de erro](#por-que-liberar-conexões-mesmo-em-caso-de-erro)
  - [Padrões de nomenclatura adotados](#padrões-de-nomenclatura-adotados)

---

## Visão geral do fluxo de uma requisição

Toda requisição HTTP que chega à API percorre as camadas em uma ordem fixa, sempre na mesma direção — nenhuma camada "pula" outra, e nenhuma camada conhece detalhes da camada duas posições acima ou abaixo dela:

```
Cliente HTTP (Postman / Front-end)
        │
        ▼
      ROTA          → decide qual controlador atende essa URL + verbo
        │
        ▼
   CONTROLADOR       → lê req.body / req.params, chama o serviço, monta res.json()
        │
        ▼
     SERVIÇO         → valida os dados e aplica regras de negócio
        │
        ▼
   REPOSITÓRIO       → executa a query SQL no banco
        │
        ▼
  BANCO DE DADOS
```

A resposta percorre o caminho inverso: o repositório devolve dados brutos para o serviço, o serviço devolve para o controlador, e o controlador é quem decide o formato final da resposta HTTP.

---

## Integração entre camadas

### Rota → Controlador

A rota apenas conecta uma URL a uma função do controlador, usando `express.Router()`:

```javascript
// routes/clienteRotas.js
import express from 'express';
import { criar, listar } from '../controller/clienteController.js';

const router = express.Router();

router.get('/', listar);
router.post('/', criar);

export const rotasDefinidas = router;
```

Repare que a rota **não inclui o prefixo da entidade** (`/clientes`) dentro do arquivo — esse prefixo é aplicado uma única vez, no `server.js`, ao "plugar" o roteador:

```javascript
// server.js
app.use('/clientes', clienteRotas);
```

Isso evita duplicação: se o prefixo fosse repetido também dentro do arquivo de rotas, o endpoint final ficaria `/clientes/clientes`, um erro comum ao organizar rotas em arquivos separados.

### Controlador → Serviço

O controlador nunca acessa o banco de dados diretamente — ele delega toda a lógica ao serviço, e sua única responsabilidade é traduzir entre o mundo HTTP (`req`/`res`) e o mundo da lógica de negócio (funções puras, sem dependência do Express):

```javascript
// controller/clienteController.js
import { cadastrarCliente } from '../services/clienteService.js';

export async function criar(req, res) {
  try {
    const clienteCadastrado = await cadastrarCliente(req.body);
    res.status(201).json({
      mensagem: "Cliente cadastrado com sucesso.",
      dados: clienteCadastrado,
    });
  } catch (erro) {
    res.status(400).json({ erro: erro.message });
  }
}
```

### Serviço → Repositório

O serviço valida os dados **antes** de qualquer chamada ao banco. Somente se a validação passar, ele delega a operação ao repositório:

```javascript
// services/clienteService.js
import { inserirCliente } from '../repository/clienteRepository.js';

export async function cadastrarCliente(dados) {
  await validarDadosDoCliente(dados); // lança erro se algo estiver inválido
  const clienteCadastrado = await inserirCliente(dados);
  return clienteCadastrado;
}
```

Essa ordem é importante: nenhum dado inválido chega ao banco, porque o `throw` dentro da validação interrompe a execução da função antes da chamada ao repositório.

### Repositório → Banco de dados

O repositório é a única camada que importa o `pool` de conexões e escreve SQL. Ele nunca decide se uma operação é válida — apenas executa o que o serviço pediu:

```javascript
// repository/clienteRepository.js
import pool from '../config/db.js';

export async function inserirCliente(dados) {
  try {
    const { nome, cidade, estado, email, telefone } = dados;
    const [resultado] = await pool.query(
      `INSERT INTO cliente (nome_cliente, cidade_cliente, estado_cliente, email, telefone)
       VALUES (?, ?, ?, ?, ?)`,
      [nome, cidade, estado, email, telefone]
    );
    return { id: resultado.insertId };
  } catch (erro) {
    console.error("Falha na inserção do cliente:", erro.message);
    throw erro;
  }
}
```

---

## Integração entre entidades

O projeto modela quatro entidades relacionadas, seguindo o padrão clássico de pedidos com múltiplos produtos:

```
CLIENTE  1───N  PEDIDO  1───N  ITEM_PEDIDO  N───1  PRODUTO
```

### Por que `item_pedido` existe como tabela separada

Um pedido pode conter vários produtos, e um produto pode aparecer em vários pedidos diferentes — essa é uma relação **muitos-para-muitos (N:N)**, que não pode ser representada diretamente com uma única chave estrangeira. A tabela `item_pedido` resolve isso funcionando como uma **tabela associativa**, guardando:

- `pedido_id` — a qual pedido esse item pertence
- `produto_id` — qual produto foi comprado
- `quantidade` — quantas unidades desse produto naquele pedido
- `valor_unitario` — o preço do produto **no momento da compra**

### Por que `valor_unitario` é duplicado em relação a `produto.valor_atual`

Essa é uma decisão de modelagem deliberada, não uma redundância desnecessária:

- `produto.valor_atual` representa o **preço vigente** do produto — o valor que aparece hoje no catálogo, sujeito a reajustes.
- `item_pedido.valor_unitario` representa o **preço histórico** — o valor exato pago naquela transação específica.

Se o preço do produto for reajustado depois de uma venda, o registro histórico em `item_pedido` **não é afetado**, preservando a integridade dos pedidos já realizados.

### Como a integração entre `item_pedido` e `produto` acontece no código

Para reforçar essa regra de negócio, o serviço de item de pedido **nunca aceita `valor_unitario` vindo diretamente do cliente da API**. Em vez disso, ele busca o preço atual do produto no banco, no momento da criação do item, e copia esse valor automaticamente:

```javascript
// services/itemPedidoServico.js
import { selecionarProdutoPorId } from '../repository/produtoRepository.js';
import { inserirItemPedido } from '../repository/itemPedidoRepository.js';

export async function cadastrarItemPedido(dados) {
  await validarDadosDoItemPedido(dados);

  // busca o produto no banco para obter o preço REAL,
  // ignorando qualquer valor_unitario que tenha vindo do front-end
  const produto = await selecionarProdutoPorId(dados.produto_id);

  if (!produto) {
    throw new Error("Produto não encontrado");
  }

  const dadosCompletos = {
    pedido_id: dados.pedido_id,
    produto_id: dados.produto_id,
    quantidade: dados.quantidade,
    valor_unitario: produto.valor_atual, // preço copiado no momento da compra
  };

  return await inserirItemPedido(dadosCompletos);
}
```

Essa é a integração central do projeto: **duas entidades diferentes (`produto` e `item_pedido`), consultadas em dois repositórios diferentes, combinadas dentro de uma única camada de serviço**, garantindo uma regra de negócio que não poderia ser aplicada apenas com validação de formato.

### Por que não confiar no valor enviado pelo cliente da API

Se o `valor_unitario` fosse aceito diretamente do corpo da requisição, qualquer pessoa com acesso ao Postman (ou às ferramentas de desenvolvedor do navegador) poderia manipular a requisição e enviar um preço fraudado. Buscar o valor internamente, a partir do `produto_id`, fecha essa brecha de segurança.

---

## Estudo de caso: criação de um item de pedido

Passo a passo completo de uma requisição `POST /itemPedidos`, atravessando todas as camadas e entidades:

1. **Rota** (`itemPedidoRotas.js`) recebe `POST /itemPedidos` e encaminha para `criar()` no controlador.
2. **Controlador** (`itemPedidoController.js`) lê `req.body` (`pedido_id`, `produto_id`, `quantidade`) e chama `cadastrarItemPedido(req.body)`.
3. **Serviço** (`itemPedidoServico.js`):
   - Valida os campos obrigatórios e seus formatos (`validarDadosDoItemPedido`).
   - Chama o **repositório de produto** para buscar o preço vigente (`selecionarProdutoPorId`) — uma integração entre a entidade `item_pedido` e a entidade `produto`, feita inteiramente dentro da camada de serviço.
   - Monta o objeto completo, já com `valor_unitario` preenchido.
   - Chama o **repositório de item_pedido** para persistir o registro (`inserirItemPedido`).
4. **Repositório** (`itemPedidoRepository.js`) executa o `INSERT` na tabela `item_pedido` e devolve o `id` gerado.
5. O retorno percorre o caminho inverso até o controlador, que monta a resposta HTTP final:

```json
{
  "mensagem": "Item de pedido cadastrado com sucesso.",
  "dados": {
    "id": 12
  }
}
```

Esse fluxo ilustra por que a separação em camadas facilita a integração entre entidades: o controlador e o repositório de `item_pedido` **não precisam saber nada sobre `produto`** — toda a integração entre as duas entidades fica isolada dentro do serviço, que é a camada correta para conter regras de negócio que envolvem mais de uma entidade.

---

## Verificação de ambiente na inicialização

Antes do servidor aceitar qualquer requisição, a aplicação executa uma verificação de ambiente, localizada em `startup/verificarBanco.js`. Essa verificação:

1. Tenta obter uma conexão do pool (`pool.getConnection()`) — se o banco estiver inacessível ou as credenciais estiverem erradas, a conexão falha aqui.
2. Consulta a tabela de metadados `information_schema.tables` para obter a lista de tabelas existentes no banco configurado.
3. Compara essa lista com a lista de tabelas que a aplicação espera encontrar (`cliente`, `produto`, `pedido`, `item_pedido`), usando `.filter()` para identificar quais estão faltando.
4. Caso falte alguma tabela, lança um erro descrevendo exatamente quais tabelas não foram encontradas.
5. Independentemente do resultado, a conexão obtida no passo 1 é sempre liberada de volta ao pool, usando um bloco `finally` — isso garante que a conexão não fique presa mesmo quando a verificação falha.

```javascript
async function verificarBanco() {
  let conexao;
  try {
    conexao = await pool.getConnection();

    const [tabelas] = await conexao.query(
      'SELECT table_name FROM information_schema.tables WHERE table_schema = ?',
      ['industria_transformadores']
    );

    const nomeDasTabelas = tabelas.map((item) => item.table_name);
    const tabelasEsperadas = ['cliente', 'produto', 'item_pedido', 'pedido'];
    const tabelasFaltando = tabelasEsperadas.filter((tabela) => !nomeDasTabelas.includes(tabela));

    if (tabelasFaltando.length > 0) {
      throw new Error(`Tabelas faltando no banco de dados: ${tabelasFaltando.join(', ')}`);
    }
  } catch (erro) {
    throw erro;
  } finally {
    if (conexao) conexao.release();
  }
}

export default verificarBanco;
```

No `server.js`, essa função é chamada **antes** de `app.listen()`, garantindo que o servidor só entre no ar em um ambiente íntegro:

```javascript
verificarBanco()
  .then(() => {
    app.use('/clientes', clienteRotas);
    app.use('/produtos', produtoRotas);
    app.use('/pedidos', pedidoRotas);
    app.use('/itemPedidos', itemPedidoRotas);

    app.listen(PORT, () => {
      console.log("### SERVIDOR ATIVO ###");
    });
  })
  .catch((erro) => {
    console.error('Erro crítico ao iniciar o banco:', erro.message);
  });
```

Essa decisão de arquitetura reflete uma escolha deliberada do projeto: **a aplicação nunca cria ou altera o schema do banco automaticamente** — ela apenas verifica se o schema esperado já existe, mantendo a criação de tabelas sob responsabilidade de scripts SQL externos, executados manualmente ou por um processo de migração separado.

---

## Propagação e tratamento de erros entre camadas

O projeto usa `throw`/`try-catch` como mecanismo de comunicação de erros entre camadas, já que o JavaScript não permite que uma função "avise" quem a chamou de outra forma quando está usando `async/await`.

### Regra geral de propagação

- O **repositório** captura erros de banco (`catch`), registra no console para fins de depuração, e **relança** o erro (`throw erro`) para a camada acima. Ele nunca "engole" um erro silenciosamente.
- O **serviço** lança seus próprios erros de validação (`throw new Error("mensagem específica")`) e também deixa passar adiante qualquer erro vindo do repositório, sem capturá-lo.
- O **controlador** é a única camada que efetivamente "resolve" o erro, decidindo o código de status HTTP apropriado e formatando a resposta para o cliente da API.

```javascript
export async function criar(req, res) {
  try {
    const resultado = await cadastrarItemPedido(req.body);
    res.status(201).json({ mensagem: "...", dados: resultado });
  } catch (erro) {
    res.status(400).json({ erro: erro.message });
  }
}
```

### Por que o `catch` nunca deve ficar vazio

Um bloco `catch` vazio interrompe a propagação do erro, fazendo com que a função retorne `undefined` como se a operação tivesse sido bem-sucedida. Isso esconde falhas reais (como banco de dados fora do ar) e dificulta a depuração, já que nenhuma mensagem chega até o cliente da API ou ao console.

### Por que liberar conexões mesmo em caso de erro

Toda função que obtém uma conexão do pool manualmente (como `verificarBanco`) precisa garantir sua liberação **mesmo quando uma exceção é lançada no meio do processo**. Sem isso, conexões ficam presas indefinidamente, e o pool pode eventualmente esgotar seu limite (`connectionLimit`), impedindo novas conexões. O bloco `finally` é a ferramenta indicada para esse propósito, pois é executado independentemente do resultado do `try`.

---

## Padrões de nomenclatura adotados

Para manter consistência em todo o projeto:

- **Nomes de pastas, arquivos, variáveis e funções criados no projeto** seguem o português (`cliente`, `pedido`, `cadastrarCliente`, `validarDadosDoPedido`).
- **Termos técnicos da linguagem, de bibliotecas ou de métodos padrão** permanecem em inglês, por serem parte da própria ferramenta e não traduzíveis (`pool`, `query`, `release`, `throw`, `async`, `console.error`, `app.use`, `router.get`).
- **URLs de endpoints** utilizam substantivos no plural, refletindo que representam uma coleção de recursos (`/clientes`, `/produtos`, `/pedidos`), seguindo a convenção comum em APIs REST.
- **Nomes de variáveis que representam roteadores ou entidades individuais** utilizam o singular (`clienteRotas`, `produtoRepository`), já que cada arquivo representa uma única entidade, não uma coleção.
import { cadastrarProduto, buscarProdutos } from "../services/validacaoProduto.js";

export async function criarProduto(requesicao, resposta) {
  try {
    const dados = requesicao.body; // pega os dados do corpo da requisição

    const produtoCriado = await cadastrarProduto(dados);

    return resposta.status(201).json({
      mensagem: "Dados do produto salvos no banco de dados.",
      dados: produtoCriado.id,
    });
  } catch (error) {
    return resposta.status(400).json({ erro: error.message });
  }
}

export async function listarProdutos(requesicao, resposta) {
  try {
    const ProdutosCadastrados = await buscarProdutos();

    return resposta.status(200).json({
      mensagem: "Lista de todos os produtos cadastrados:",
      dados: ProdutosCadastrados.dados,
    });
  } catch (error) {
    return resposta.status(400).json({ erro: error.message });
  }
}

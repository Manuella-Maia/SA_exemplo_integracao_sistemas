/**
 * Arquivo: clienteController.js
 * Autor: Manuella Maia
 * Descrição: Recebe as requisições HTTP de cliente, chama o
 * service correspondente e devolve a resposta formatada ao
 * cliente da API.
 * Criado em: 30/08/2026
 */

import { cadastrarCliente, buscarClientes } from "../services/validacaoCliente.js";

export async function criarCliente(requesicao, resposta) {
  try {
    const dados = requesicao.body; // pega os dados do corpo da requisição

    const clienteCriado = await cadastrarCliente(dados);

    return resposta.status(201).json({
      mensagem: "Dados do cliente salvos no banco de dados.",
      dados: clienteCriado.id,
    });
  } catch (error) {
    return resposta.status(400).json({ erro: error.message });
  }
}

export async function listarClientes(requesicao, resposta) {
  try {
    const clientesCadastrados = await buscarClientes();

    return resposta.status(200).json({
      mensagem: "Lista de todos os clientes cadastrados:",
      dados: clientesCadastrados.dados,
    });
  } catch (error) {
    return resposta.status(400).json({ erro: error.message });
  }
}

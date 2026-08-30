/**
 * Arquivo: pedidoController.js
 * Autor: Manuella Maia
 * Descrição:  Recebe as requisições HTTP de pedido, chama o
 * service correspondente e devolve a resposta formatada ao
 * cliente da API.
 * Criado em: 30/08/2026
 */

import { cadastrarPedido, buscarPedidos, buscarPedidoPorId } from '../services/validacaoPedido.js';

export async function criarPedido(requesicao, resposta) {
	try {
        const dados = requesicao.body;

		const pedidoCriado = await cadastrarPedido(dados);

		resposta.status(201).json({
            mensagem: "Dados do pedido salvos no banco de dados.",
            dados: pedidoCriado.id,
        });
	} catch (error) {
		resposta.status(400).json({ erro: error.message });
	}
}

export async function listarPedidos(req, res) {
	try {
		const pedidos = await buscarPedidos();
		res.status(200).json({
			mensagem: "Lista de pedidos:",
			dados: pedidos.dados
		});
	} catch (erro) {
		res.status(500).json({ erro: erro.message });
	}
}

export async function buscarPorId(req, res) {
	try {
		const { id } = req.params;
		const pedido = await buscarPedidoPorId(id);
		res.status(200).json(pedido);
	} catch (erro) {
		res.status(404).json({ erro: erro.message });
	}
}
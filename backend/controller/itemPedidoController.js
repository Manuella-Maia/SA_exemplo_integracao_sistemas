/**
 * Arquivo: itemPedidoController.js
 * Autor: Manuella Maia
 * Descrição: Recebe as requisições HTTP de item de pedido, chama
 * o service correspondente e devolve a resposta formatada ao
 * cliente da API.
 * Criado em: 30/08/2026
 */

import { cadastrarItemPedido, buscarItensPedido, buscarItensPorPedidoId } from '../services/validacaoItemPedido.js';

export async function criarItemPedido(requisicao, resposta) {
	try {
		const itemPedidoCadastrado = await cadastrarItemPedido(requisicao.body);

		resposta.status(201).json({
            mensagem: 'Os itens do pedido forem salvos no banco de dados.',
            dados: itemPedidoCadastrado
        });
	} catch (error) {
		resposta.status(400).json({ erro: error.message });
	}
}

export async function listarItensPedido(requisicao, resposta) {
	try {
		const itens = await buscarItensPedido();

		resposta.status(200).json({
            mensagem: 'Lista de itens de pedidos.',
            dados: itens
        });
	} catch (error) {
		resposta.status(500).json({ erro: error.message });
	}
}

export async function listarItensPorPedidoId(requisicao, resposta) {
	try {
		const { pedido_id } = requisicao.params;

		const itens = await buscarItensPorPedidoId(pedido_id);

		resposta.status(200).json({
            mensagem: 'Itens do pedido:',
            dados: itens
        });
	} catch (error) {
		resposta.status(500).json({ erro: error.message });
	}
}
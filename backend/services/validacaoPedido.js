/**
 * Arquivo: validacaoPedido.js
 * Autor: Manuella Maia
 * Descrição: Regras de negócio do pedido — valida os dados
 * (cliente_id, data_pedido, valor_total, status_pedido) antes de
 * chamar o repositório para persistir no banco.
 * Criado em: 30/08/2026
 */

import { inserirPedido, selecionarPedidos, selecionarPedidoPorId } from '../repository/pedidoRepository.js';

const statusValidos = ['pendente', 'confirmado', 'em_preparo', 'enviado', 'entregue', 'cancelado'];

export async function validarDadosDoPedido(dados) {
	const { cliente_id, data_pedido, valor_total, status_pedido } = dados;

	if (!cliente_id || !data_pedido || !valor_total || !status_pedido) {
		throw new Error("Todos os campos são obrigatórios: cliente_id, data_pedido, valor_total, status_pedido");
	}

	if (isNaN(cliente_id)) {
		throw new Error("O campo 'cliente_id' deve ser um número");
	}

	if (isNaN(valor_total)) {
		throw new Error("O campo 'valor_total' deve ser um número");
	}

	if (!statusValidos.includes(status_pedido)) {
		throw new Error(`O campo 'status_pedido' deve ser um dos seguintes: ${statusValidos.join(', ')}`);
	}
}

export async function cadastrarPedido(dados) {
	await validarDadosDoPedido(dados);

	return await inserirPedido(dados);
}

export async function buscarPedidos() {
	return await selecionarPedidos();
}

export async function buscarPedidoPorId(id) {
	const pedido = await selecionarPedidoPorId(id);

	if (!pedido) {
		throw new Error("Pedido não encontrado");
	}

	return pedido;
}
/**
 * Arquivo: validacaoItemPedido.js
 * Autor: Manuella Maia
 * Descrição: Regras de negócio do item de pedido — valida os
 * dados recebidos e busca o preço atual do produto no banco para
 * preencher o valor_unitario automaticamente, evitando depender
 * de valores enviados pelo front-end.
 * Criado em: 30/08/2026
 */

import { inserirItemPedido, selecionarItensPedido, selecionarItensPorPedidoId } from '../repository/itemPedidoRepository.js';
import { selecionarProdutoPorId } from '../repository/produtoRepository.js';

export async function validarDadosDoItemPedido(dados) {
	const { pedido_id, produto_id, quantidade } = dados;

	if (!pedido_id || !produto_id || !quantidade) {
		throw new Error("Todos os campos são obrigatórios: pedido_id, produto_id, quantidade");
	}

	if (isNaN(pedido_id) || isNaN(produto_id) || isNaN(quantidade)) {
		throw new Error("Os campos 'pedido_id', 'produto_id' e 'quantidade' devem ser números");
	}

	if (quantidade <= 0) {
		throw new Error("O campo 'quantidade' deve ser maior que zero");
	}
}

export async function cadastrarItemPedido(dados) {
	await validarDadosDoItemPedido(dados);

	// busca o produto no banco pra pegar o preço REAL, ignorando qualquer
	// valor_unitario que tenha vindo do front-end
	const produto = await selecionarProdutoPorId(dados.produto_id);

	if (!produto) {
		throw new Error("Produto não encontrado");
	}

	const dadosCompletos = {
		pedido_id: dados.pedido_id,
		produto_id: dados.produto_id,
		quantidade: dados.quantidade,
		valor_unitario: produto.valor_atual // preço copiado do produto no momento da compra
	};

	return await inserirItemPedido(dadosCompletos);
}

export async function buscarItensPedido() {
	return await selecionarItensPedido();
}

export async function buscarItensPorPedidoId(pedido_id) {
	return await selecionarItensPorPedidoId(pedido_id);
}
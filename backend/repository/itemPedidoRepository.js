/**
 * Arquivo: itemPedidoRepository.js
 * Autor: Manuella Maia
 * Descrição: Camada de acesso a dados do item de pedido — executa
 * as queries SQL de inserção e busca (todos e por pedido_id) na
 * tabela `item_pedido`.
 * Criado em: 30/08/2026
 */

import pool from '../config/db.js';

export async function inserirItemPedido(dados) {
	try {
		const { pedido_id, produto_id, quantidade, valor_unitario } = dados;

		const [resultado] = await pool.query(
			`INSERT INTO item_pedido (pedido_id, produto_id, quantidade, valor_unitario)
			VALUES (?, ?, ?, ?)`,
			[pedido_id, produto_id, quantidade, valor_unitario]
		);

		return { id: resultado.insertId };
	} catch (error) {
		console.error("Falha na inserção do item de pedido:", error.message);
		throw error;
	}
}

export async function selecionarItensPedido() {
	try {
		const [itens] = await pool.query(`SELECT * FROM item_pedido`);
		return itens;
		// return {dados: itens};
	} catch (error) {
		console.error("Falha na busca dos itens de pedido:", error.message);
		throw error;
	}
}

export async function selecionarItensPorPedidoId(pedido_id) {
	try {
		const [itens] = await pool.query(`SELECT * FROM item_pedido WHERE pedido_id = ?`, [pedido_id])
		return itens;
		// return {dados: itens};
	} catch (error) {
		console.error("Falha na busca dos itens do pedido:", error.message);
		throw error;
	}
}
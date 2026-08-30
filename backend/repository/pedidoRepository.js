/**
 * Arquivo: pedidoRepositorio.js
 * Autor: Manuella Maia
 * Descrição: Camada de acesso a dados do pedido — executa as
 * queries SQL de inserção e busca (todos e por ID) na tabela
 * `pedido`.
 * Criado em: 30/08/2026
 */

import pool from '../config/db.js';

export async function inserirPedido(dados) {
	try {
		const { cliente_id, data_pedido, valor_total, status_pedido } = dados;

		const [resultado] = await pool.query(
			`INSERT INTO pedido (cliente_id, data_pedido, valor_total, status_pedido)
			VALUES (?, ?, ?, ?)`,
			[cliente_id, data_pedido, valor_total, status_pedido]
		);

		return { id: resultado.insertId };
	} catch (erro) {
		console.error("Falha na inserção do pedido:", erro.message);
		throw erro;
	}
}

export async function selecionarPedidos() {
	try {
		const [listaPedidos] = await pool.query(`SELECT * FROM pedido`);

		return {dados: listaPedidos};
	} catch (erro) {
		console.error("Falha na busca dos pedidos:", erro.message);
		throw erro;
	}
}

export async function selecionarPedidoPorId(id) {
	try {
		const [pedido] = await pool.query(`SELECT * FROM pedido WHERE id_pedido = ?`, [id]);
        
		return {dados: pedido[0]}; // pega o primeiro (e único) resultado, já que é busca por ID
	} catch (erro) {
		console.error("Falha na busca do pedido:", erro.message);
		throw erro;
	}
}
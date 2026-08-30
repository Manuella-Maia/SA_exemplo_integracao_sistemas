/**
 * Arquivo: verificarBanco.js
 * Autor: Manuella Maia
 * Descrição: Verifica, na inicialização da aplicação, se a conexão
 * com o banco de dados está ativa e se todas as tabelas esperadas
 * (cliente, produto, pedido, item_pedido) existem — impede o
 * servidor de subir caso algo esteja incorreto.
 * Criado em: 30/08/2026
 */

import pool from '../config/db.js';

// Precisa ser uma função (async), pra poder ser chamada no server.js
// como verificarBanco().then(...).catch(...)
async function verificarBanco() {
	let conexao;

	try {
		conexao = await pool.getConnection(); // testa se a conexão com o banco funciona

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

		console.log('Banco de dados e tabelas verificados com sucesso.');
	} catch (erro) {
		// relança o erro para quem chamou a função (o server.js) saber que algo falhou
		throw erro;
	} finally {
		// finally roda SEMPRE — mesmo se deu certo, mesmo se caiu no catch e relançou o erro.
        // ele garante a liberação da conexão que já foi pega, independente do resultado, pra não deixar o pool "vazando" conexões presas.
		// Assim garantimos que a conexão é sempre liberada, não importa o que aconteça.
		if (conexao) conexao.release();
	}
}

export default verificarBanco;
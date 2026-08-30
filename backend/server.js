/**
 * Arquivo: server.js
 * Autor: Manuella Maia
 * Descrição: Ponto de entrada da aplicação — configura o Express,
 * verifica o banco de dados antes de subir o servidor, plugam as
 * rotas de cada entidade e inicia a escuta na porta configurada.
 * Criado em: 30/08/2026
 */

import express from 'express';
import cors from 'cors';

//importação do arquivo que verifica se as tabelas já existem no banco de dados
import verificarBanco from './startup/verificarBanco.js';

// impportação das rotas paras as requisições
import clienteRotas from './routes/clienteRotas.js';
import produtoRotas from './routes/produtoRotas.js';
import pedidoRotas from './routes/pedidoRotas.js';
import itemPedidoRotas from './routes/itemPedidoRotas.js';

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 3000;

verificarBanco().then(() => {
	
	app.use('/clientes', clienteRotas);
	app.use('/produtos', produtoRotas);
	app.use('/pedidos', pedidoRotas);
	app.use('/itemPedidos', itemPedidoRotas);


	app.listen(PORT, () => {
	console.log(`### SERVIDOR ATIVO ###\nServidor rodando na porta ${PORT}`);
	});
	// liga o servidor caso a verificação das tabelas no banco esteja correta
}).catch((erro) => {
	console.error('Erro crítico ao iniciar o banco:', erro.message);
});

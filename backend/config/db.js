/**
 * Arquivo: db.js
 * Autor: Manuella Maia
 * Descrição: Cria e exporta o pool de conexões com o banco de dados
 * MySQL, usado por todos os repositórios da aplicação.
 * Criado em: 30/08/2026
 */

// Importa o mysql2 na versão "promise" — isso permite usar async/await
// em vez de callbacks, deixando o código mais limpo e fácil de ler
import mysql from 'mysql2/promise';

// createPool() cria um "pool de conexões" com o banco, em vez de uma conexão única.
// Um pool gerencia várias conexões simultâneas automaticamente:
// cada requisição pega uma conexão livre, usa, e devolve pro pool quando termina.
// Isso é essencial em aplicações web, onde várias requisições podem
// chegar ao mesmo tempo — uma conexão única travaria/enfileiraria tudo.
const pool = mysql.createPool({
	host: 'localhost',            // endereço do servidor MySQL (localhost = sua própria máquina)
	user: 'root',                 // usuário do MySQL
	password: '',        // senha do usuário
	database: 'industria_transformadores', // qual banco usar por padrão nas queries
	waitForConnections: true,     // se todas as conexões do pool estiverem ocupadas,
	                               // a requisição espera na fila em vez de dar erro na hora
	connectionLimit: 10           // número máximo de conexões simultâneas que o pool mantém
});

// Exporta o pool pra ser usado em outros arquivos (rotas, controllers, etc)
// "default" significa que é a exportação principal desse arquivo
export default pool;
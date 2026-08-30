/**
 * Arquivo: clienteRepository.js
 * Autor: Manuella Maia
 * Descrição: Camada de acesso a dados do cliente — executa as
 * queries SQL de inserção e busca na tabela `cliente`.
 * Criado em: 30/08/2026
 */

import pool from "../config/db.js"; // importa conexão do banco para manipulação

// pool.query() sempre devolve um array de 2 posições: [dadoPrincipal, metadadosDasColunas]

export async function inserirCliente(dados) {
  try {
    const { nome, cidade, estado, email, telefone } = dados;

    const [resultado] = await pool.query(
      `INSERT INTO cliente(nome_cliente, cidade_cliente, estado_cliente, email_cliente, telefone_cliente)
            VALUES (?, ?, ?, ?, ?)`,
      [nome, cidade, estado, email, telefone],
    );
    //o que vem dentro do array desestruturado (resultado) é um único objeto com metadados da operação

    return { id: resultado.insertId };
  } catch (error) {
    console.error("Falha na inserção do cliente:", error.message);
    throw error;
  }
}

export async function selecionarClientes() {
  try {
    const [listaClientes] = await pool.query(`SELECT * FROM cliente`);
    
    // [listaClientes] pega as linhas encotradas. [linhas, metadados]

    return {dados: listaClientes}
  } catch (error) {
    console.error("Falha na busca dos clientes:", error.message);
    throw error;
  }
}

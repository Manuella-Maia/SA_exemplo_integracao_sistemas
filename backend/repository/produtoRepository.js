/**
 * Arquivo: produtoRepository.js
 * Autor: Manuella Maia
 * Descrição: Camada de acesso a dados do produto — executa as
 * queries SQL de inserção e busca (todos e por ID) na tabela
 * `produto`.
 * Criado em: 30/08/2026
 */

import pool from "../config/db.js"; // importa conexão do banco para manipulação

// pool.query() sempre devolve um array de 2 posições: [dadoPrincipal, metadadosDasColunas]

export async function inserirProduto(dados) {
  try {
    const { nome, categoria, valorAtual } = dados;

    const [resultado] = await pool.query(
      `INSERT INTO produto(nome_produto, categoria, valor_atual)
            VALUES (?, ?, ?)`,
      [nome, categoria, valorAtual],
    );
    //o que vem dentro do array desestruturado (resultado) é um único objeto com metadados da operação

    return { id: resultado.insertId };
  } catch (error) {
    console.error("Falha na inserção do produto:", error.message);
    throw error;
  }
}

export async function selecionarProdutos() {
  try {
    const [listaProdutos] = await pool.query(`SELECT * FROM produto`);

    // [listaProdutos] pega as linhas encotradas. [linhas, metadados]

    return { dados: listaProdutos };
  } catch (error) {
    console.error("Falha na busca dos produtos:", error.message);
    throw error;
  }
}

export async function selecionarProdutoPorId(produto_id) {
  try {
    const [produto] = await pool.query(`SELECT * FROM produto WHERE id_produto = ?`, [
      produto_id,
    ]);

    return produto[0];
  } catch (error) {
    console.error(
      `Falha na busca do produto com id ${produto_id}`,
      error.message,
    );
    throw error;
  }
}

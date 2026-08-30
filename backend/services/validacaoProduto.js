import {inserirProduto, selecionarProdutos} from '../repository/produtoRepository.js';

const caracteresEspeciais = [
	"!", "@", "#", "$", "%", "^", "&", "*", "(", ")", "-", "_", "+", "=",
	"{", "}", "[", "]", "|", "\\", ":", ";", '"', "'", "<", ">", ",", ".",
	"?", "/", "~", "`",
];

export async  function validarDadosDoProduto(dados) {
    const { nome, categoria, valorAtual } = dados;

    if (!nome || !categoria || !valorAtual) {
        throw new Error("Todos os campos são obrigatórios: nome, categoria, valorProduto");
    }

    if (nome.length <= 3) {
        throw new Error("O campo 'nome' deve ter mais de 3 caracteres");
    }

    if (categoria.length <= 3) {
        throw new Error("O campo 'categoria' deve ter mais de 3 caracteres");
    }

    if (nome[0] >= "0" && nome[0] <= "9") {
        throw new Error("O campo 'nome' não pode começar com número");
    }

    if (caracteresEspeciais.includes(nome[0])) {
        throw new Error("O campo 'nome' não pode começar com caractere especial");
    }

    if (isNaN(valorAtual)) {
        throw new Error("O campo 'telefone' deve conter apenas números");
    }
}

export async function cadastrarProduto(dados) {

    await validarDadosDoProduto(dados);

    const produtosCadastrado = await inserirProduto(dados);

    return produtosCadastrado;
    
}

export async function buscarProdutos() {
    
    const produtosCadastrados = await selecionarProdutos();

    return produtosCadastrados;
    
}
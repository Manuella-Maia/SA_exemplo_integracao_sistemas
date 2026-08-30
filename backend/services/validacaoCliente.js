/**
 * Arquivo: validacaoCliente.js
 * Autor: Manuella Maia
 * Descrição: Regras de negócio do cliente — valida os dados
 * recebidos (nome, cidade, estado, email, telefone) antes de
 * chamar o repositório para persistir no banco.
 * Criado em: 30/08/2026
 */

import {inserirCliente, selecionarClientes} from '../repository/clienteRepository.js';

const caracteresEspeciais = [
	"!", "@", "#", "$", "%", "^", "&", "*", "(", ")", "-", "_", "+", "=",
	"{", "}", "[", "]", "|", "\\", ":", ";", '"', "'", "<", ">", ",", ".",
	"?", "/", "~", "`",
];

export async  function validarDadosDoCliente(dados) {
	const { nome, cidade, estado, email, telefone } = dados;

	if (!nome || !cidade || !estado || !email || !telefone) {
		throw new Error("Todos os campos são obrigatórios: nome, cidade, estado, email, telefone");
	}

	if (nome.length <= 3) {
		throw new Error("O campo 'nome' deve ter mais de 3 caracteres");
	}

	if (cidade.length <= 2) {
		throw new Error("O campo 'cidade' deve ter mais de 2 caracteres");
	}

	if (estado.length <= 1) {
		throw new Error("O campo 'estado' deve ter mais de 1 caractere");
	}

	if (nome[0] >= "0" && nome[0] <= "9") {
		throw new Error("O campo 'nome' não pode começar com número");
	}

	if (caracteresEspeciais.includes(nome[0])) {
		throw new Error("O campo 'nome' não pode começar com caractere especial");
	}

	if (!email.includes("@")) {
        throw new Error("O campo 'email' deve conter '@'");
    }

	if (isNaN(telefone)) {
        throw new Error("O campo 'telefone' deve conter apenas números");
    }

	if (telefone.length < 10 || telefone.length > 14) {
		throw new Error("O campo 'telefone' deve ter 10 ou 14 dígitos");
	}
}

export async function cadastrarCliente(dados) {

    await validarDadosDoCliente(dados);

    const clienteCadastrado = await inserirCliente(dados);

    return clienteCadastrado;
    
}

export async function buscarClientes() {
    
    const clientesCadastrados = await selecionarClientes();

    return clientesCadastrados;
    
}
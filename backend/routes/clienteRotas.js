/**
 * Arquivo: clienteRotas.js
 * Autor: Manuella Maia
 * Descrição: Define os endpoints HTTP de cliente (GET, POST) e
 * conecta cada rota ao seu respectivo método do controlador.
 * Criado em: 30/08/2026
 */

import express from 'express';
import { criarCliente, listarClientes } from '../controller/clienteController.js';

const router = express.Router();// permite a criação de rotas para deixar sepado as requisioes

router.post('/', criarCliente);

router.get('/', listarClientes);

export default router;
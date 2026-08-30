/**
 * Arquivo: pedidoRotas.js
 * Autor: Manuella Maia
 * Descrição: Define os endpoints HTTP de pedido (GET, GET por ID,
 * POST) e conecta cada rota ao seu respectivo método do
 * controlador.
 * Criado em: 30/08/2026
 */

import express from 'express';
import { criarPedido, listarPedidos, buscarPorId } from '../controller/pedidoController.js';

const router = express.Router();// permite a criação de rotas para deixar sepado as requisioes

router.post('/', criarPedido);

router.get('/', listarPedidos);

router.get('/:id', buscarPorId)

export default router;
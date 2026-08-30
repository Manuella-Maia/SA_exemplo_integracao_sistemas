/**
 * Arquivo: itemPedidoRotas.js
 * Autor: Manuella Maia
 * Descrição:  Define os endpoints HTTP de item de pedido (GET,
 * GET por pedido_id, POST) e conecta cada rota ao seu respectivo
 * método do controlador.
 * Criado em: 30/08/2026
 */

import express from 'express';

import {criarItemPedido, listarItensPedido, listarItensPorPedidoId} from '../controller/itemPedidoController.js';

const router = express.Router();

router.post('/', criarItemPedido);

router.get('/', listarItensPedido);

router.get('/pedido/:pedido_id', listarItensPorPedidoId);

export default router;

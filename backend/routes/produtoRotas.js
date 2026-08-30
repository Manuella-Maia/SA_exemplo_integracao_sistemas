import express from 'express';
import { criarProduto, listarProdutos } from '../controller/produtoController.js';

const router = express.Router();// permite a criação de rotas para deixar sepado as requisioes

router.post('/', criarProduto);

router.get('/', listarProdutos);

export default router;
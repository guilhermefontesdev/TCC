const express = require('express');
const router = express.Router();
const appliancesController = require('../controllers/appliancesController');

/**
 * @swagger
 * /api/appliances/search:
 *   get:
 *     summary: Busca aparelhos por modelo/marca/categoria
 *     tags: [Appliances]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema: { type: string }
 *         example: LG Inverter 12000
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 8 }
 */
router.get('/search', appliancesController.search);

/**
 * @swagger
 * /api/appliances/categories:
 *   get:
 *     summary: Lista categorias de aparelhos disponíveis
 *     tags: [Appliances]
 */
router.get('/categories', appliancesController.categories);

/**
 * @swagger
 * /api/appliances/{id}:
 *   get:
 *     summary: Retorna dados técnicos de um aparelho pelo ID
 *     tags: [Appliances]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 */
router.get('/:id', appliancesController.getById);

module.exports = router;

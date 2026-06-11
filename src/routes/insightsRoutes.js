const express = require('express');
const router = express.Router();
const insightsController = require('../controllers/insightsController');

/**
 * @swagger
 * /api/insights:
 *   get:
 *     summary: Retorna insights personalizados de consumo
 *     tags: [Insights]
 *     parameters:
 *       - in: query
 *         name: count
 *         schema: { type: integer, default: 4 }
 *         description: Número de insights a retornar (máx 8)
 */
router.get('/', insightsController.list);

/**
 * @swagger
 * /api/insights/summary:
 *   get:
 *     summary: Resumo rápido de insights para o dashboard
 *     tags: [Insights]
 */
router.get('/summary', insightsController.summary);

module.exports = router;

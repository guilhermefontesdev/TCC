const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middlewares/auth');

/**
 * @swagger
 * /api/dashboard:
 *   get:
 *     summary: Dados completos do dashboard (consumo, dispositivos, histórico)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dados do dashboard
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 summary:
 *                   type: object
 *                   properties:
 *                     total_devices: { type: integer }
 *                     online_devices: { type: integer }
 *                     total_kwh_30d: { type: number }
 *                     estimated_cost_brl: { type: number }
 *                 devices:
 *                   type: array
 *                 daily_history:
 *                   type: array
 */
router.get('/', authMiddleware, dashboardController.index);

module.exports = router;

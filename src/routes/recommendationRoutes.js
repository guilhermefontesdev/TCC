const express = require('express');
const router = express.Router();
const recommendationController = require('../controllers/recommendationController');
const authMiddleware = require('../middlewares/auth');

/**
 * @swagger
 * /api/recommendations:
 *   get:
 *     summary: Retorna recomendações de economia baseadas no uso dos dispositivos
 *     tags: [Recommendations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de recomendações
 *         content:
 *           application/json:
 *             example:
 *               recommendations:
 *                 - type: critical
 *                   icon: "🔴"
 *                   title: "Alto consumo detectado: Ar-condicionado"
 *                   message: "Consumindo 2800W, acima do esperado."
 *                 - type: tip
 *                   icon: "⏱️"
 *                   title: "Evite o horário de pico"
 *                   message: "Use eletrodomésticos fora de 18h–21h."
 */
router.get('/', authMiddleware, recommendationController.index);

module.exports = router;

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const supportController = require('../controllers/supportController');
const authMiddleware = require('../middlewares/auth');

router.use(authMiddleware);

/**
 * @swagger
 * /api/support:
 *   post:
 *     summary: Abre um chamado de suporte
 *     tags: [Support]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [assunto, mensagem]
 *             properties:
 *               assunto:
 *                 type: string
 *                 example: Dispositivo não sincroniza
 *               mensagem:
 *                 type: string
 *                 example: Meu ar-condicionado não aparece no dashboard.
 *               categoria:
 *                 type: string
 *                 enum: [geral, tecnico, financeiro, outro]
 *                 example: tecnico
 *     responses:
 *       201:
 *         description: Chamado criado
 */
router.post(
  '/',
  [
    body('assunto').trim().notEmpty().withMessage('Assunto é obrigatório'),
    body('mensagem').trim().isLength({ min: 10 }).withMessage('Mensagem deve ter pelo menos 10 caracteres'),
    body('categoria').optional().isIn(['geral', 'tecnico', 'financeiro', 'outro']),
  ],
  supportController.create
);

/**
 * @swagger
 * /api/support:
 *   get:
 *     summary: Lista chamados do usuário
 *     tags: [Support]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', supportController.list);

module.exports = router;

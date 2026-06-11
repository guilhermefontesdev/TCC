const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const chatbotController = require('../controllers/chatbotController');

/**
 * @swagger
 * /api/chatbot/message:
 *   post:
 *     summary: Envia mensagem ao assistente EcoBot
 *     tags: [Chatbot]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [message]
 *             properties:
 *               message:
 *                 type: string
 *                 example: Como posso reduzir meu consumo de energia?
 *               history:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     role:
 *                       type: string
 *                       enum: [user, assistant]
 *                     content:
 *                       type: string
 *     responses:
 *       200:
 *         description: Resposta do assistente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 reply:
 *                   type: string
 *                 source:
 *                   type: string
 *                   enum: [claude, fallback]
 */
router.post(
  '/message',
  [
    body('message').trim().notEmpty().withMessage('Mensagem é obrigatória'),
    body('history').optional().isArray(),
  ],
  chatbotController.sendMessage
);

module.exports = router;

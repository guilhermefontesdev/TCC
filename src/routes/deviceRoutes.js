const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const deviceController = require('../controllers/deviceController');
const authMiddleware = require('../middlewares/auth');

// Todas as rotas de dispositivos exigem autenticação
router.use(authMiddleware);

/**
 * @swagger
 * tags:
 *   name: Devices
 *   description: Gerenciamento de equipamentos IoT
 */

/**
 * @swagger
 * /api/devices:
 *   get:
 *     summary: Lista dispositivos do usuário
 *     tags: [Devices]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de dispositivos
 */
router.get('/', deviceController.list);

/**
 * @swagger
 * /api/devices/{id}:
 *   get:
 *     summary: Detalhes de um dispositivo (com status em tempo real da Tuya)
 *     tags: [Devices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Dados do dispositivo + status Tuya
 *       404:
 *         description: Dispositivo não encontrado
 */
router.get('/:id', deviceController.show);

/**
 * @swagger
 * /api/devices:
 *   post:
 *     summary: Adiciona novo dispositivo Tuya à conta do usuário
 *     tags: [Devices]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id_dispositivo_tuya]
 *             properties:
 *               id_dispositivo_tuya:
 *                 type: string
 *                 example: bf1234abcd5678ef
 *               nome:
 *                 type: string
 *                 example: Ar-condicionado Sala
 *     responses:
 *       201:
 *         description: Dispositivo adicionado
 *       409:
 *         description: Dispositivo já cadastrado
 */
router.post(
  '/',
  [
    body('id_dispositivo_tuya').notEmpty().withMessage('id_dispositivo_tuya é obrigatório'),
    body('nome').optional().trim(),
  ],
  deviceController.create
);

/**
 * @swagger
 * /api/devices/{id}:
 *   delete:
 *     summary: Remove um dispositivo da conta
 *     tags: [Devices]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', deviceController.remove);

/**
 * @swagger
 * /api/devices/{id}/history:
 *   get:
 *     summary: Histórico de consumo de um dispositivo
 *     tags: [Devices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 7
 *         description: Número de dias no histórico
 */
router.get('/:id/history', deviceController.history);

/**
 * @swagger
 * /api/devices/{id}/toggle:
 *   post:
 *     summary: Liga ou desliga um dispositivo via Tuya
 *     tags: [Devices]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [turn_on]
 *             properties:
 *               turn_on:
 *                 type: boolean
 *                 example: true
 */
router.post(
  '/:id/toggle',
  [body('turn_on').isBoolean().withMessage('turn_on deve ser true ou false').toBoolean()],
  deviceController.toggle
);

module.exports = router;

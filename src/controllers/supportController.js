const { validationResult } = require('express-validator');
const supportModel = require('../models/supportModel');

/**
 * POST /api/support
 * Abre um novo chamado de suporte
 */
async function create(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const { assunto, mensagem, categoria } = req.body;
    const ticket = await supportModel.create({
      id_usuario: req.user.id,
      assunto,
      mensagem,
      categoria: categoria || 'geral',
    });

    res.status(201).json({
      message: 'Chamado aberto com sucesso! Nossa equipe responderá em breve.',
      ticket,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/support
 * Lista chamados do usuário logado
 */
async function list(req, res, next) {
  try {
    const tickets = await supportModel.findByUser(req.user.id);
    res.json({ tickets });
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list };

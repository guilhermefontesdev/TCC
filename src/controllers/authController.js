const { validationResult } = require('express-validator');
const authService = require('../services/authService');
const userModel = require('../models/userModel');

/**
 * POST /api/auth/register
 */
async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const { nome, email, senha } = req.body;
    const result = await authService.register({ nome, email, senha });

    res.status(201).json({
      message: 'Usuário criado com sucesso',
      user: result.user,
      token: result.token,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const { email, senha } = req.body;
    const result = await authService.login({ email, senha });

    res.json({
      message: 'Login realizado com sucesso',
      user: result.user,
      token: result.token,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/auth/me
 * Retorna dados do usuário autenticado
 */
async function me(req, res, next) {
  try {
    const user = await userModel.findById(req.user.id);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, me };

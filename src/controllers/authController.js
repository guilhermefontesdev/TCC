const { validationResult } = require('express-validator');
const authService = require('../services/authService');
const userModel = require('../models/userModel');
const { testAccountsEnabled, publicTestAccounts } = require('../data/testAccounts');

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

/**
 * GET /api/auth/test-accounts
 * Lista as contas de teste para o seletor da tela de login (404 quando desligadas)
 */
function testAccounts(req, res) {
  if (!testAccountsEnabled()) {
    return res.status(404).json({ error: 'Contas de teste desativadas' });
  }
  res.json({ accounts: publicTestAccounts() });
}

module.exports = { register, login, me, testAccounts };

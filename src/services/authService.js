const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
const { createError } = require('../middlewares/errorHandler');

/**
 * Cadastra novo usuário
 */
async function register({ nome, email, senha }) {
  const existing = await userModel.findByEmail(email);
  if (existing) {
    throw createError('Este email já está cadastrado', 409);
  }

  const senha_hash = await bcrypt.hash(senha, 12);
  const user = await userModel.create({ nome, email, senha_hash });
  const token = generateToken(user);

  return { user, token };
}

/**
 * Autentica usuário com email e senha
 */
async function login({ email, senha }) {
  const user = await userModel.findByEmail(email);
  if (!user) {
    throw createError('Email ou senha incorretos', 401);
  }

  const valid = await bcrypt.compare(senha, user.senha_hash);
  if (!valid) {
    throw createError('Email ou senha incorretos', 401);
  }

  const token = generateToken(user);
  const { senha_hash, ...safeUser } = user;

  return { user: safeUser, token };
}

/**
 * Gera JWT com ID e email do usuário
 */
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

module.exports = { register, login };

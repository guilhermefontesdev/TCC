const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
const { createError } = require('../middlewares/errorHandler');
const { getJwtSecret } = require('../config/jwt');
const { isDemoMode } = require('../config/supabase');
const { TEST_ACCOUNTS, testAccountsEnabled } = require('../data/testAccounts');

/**
 * Garante que as contas de teste existam no Supabase (no modo demo elas já
 * vêm prontas no armazenamento em memória). Cria só as que faltam.
 */
async function ensureTestAccounts() {
  if (isDemoMode || !testAccountsEnabled()) return;
  let created = 0;
  for (const acc of TEST_ACCOUNTS) {
    const existing = await userModel.findByEmail(acc.email);
    if (existing) continue;
    const senha_hash = await bcrypt.hash(acc.senha, 12);
    try {
      await userModel.create({ nome: acc.nome, email: acc.email, senha_hash });
      created++;
    } catch (err) {
      if (err.code !== '23505') throw err; // já criada por outra requisição
    }
  }
  if (created) console.log(`[Auth] ${created} conta(s) de teste criada(s) no Supabase`);
}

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
  let user = await userModel.findByEmail(email);

  // Conta de teste que ainda não está no banco (ex.: primeira requisição na Vercel,
  // antes de ensureTestAccounts terminar): cria na hora, com a senha da lista.
  if (!user && !isDemoMode && testAccountsEnabled()) {
    const acc = TEST_ACCOUNTS.find(a => a.email.toLowerCase() === String(email).toLowerCase());
    if (acc) {
      const senha_hash = await bcrypt.hash(acc.senha, 12);
      try {
        await userModel.create({ nome: acc.nome, email: acc.email, senha_hash });
      } catch (err) {
        // 23505 = email duplicado: outra requisição criou a conta no mesmo instante
        if (err.code !== '23505') throw err;
      }
      user = await userModel.findByEmail(acc.email);
    }
  }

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
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

module.exports = { register, login, ensureTestAccounts };

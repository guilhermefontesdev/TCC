const { supabaseAdmin, isDemoMode } = require('../config/supabase');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// ─── DEMO / IN-MEMORY STORE ─────────────────────────────────────────────────
// Usado quando Supabase não está configurado (desenvolvimento / TCC demo)
// Os dados vivem enquanto o servidor estiver rodando.

const _demoStore = {
  // Usuários pré-criados sincronamente para estarem disponíveis imediatamente
  usuarios: [
    {
      id: 'demo-admin-001',
      nome: 'Admin EcoFlux',
      email: 'admin@ecoflux.com',
      senha_hash: bcrypt.hashSync('admin123', 10),
      criado_em: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'demo-user-001',
      nome: 'Usuário Demo',
      email: 'demo@ecoflux.com',
      senha_hash: bcrypt.hashSync('demo123', 10),
      criado_em: '2026-01-01T00:00:00.000Z',
    },
  ],

  findByEmail(email) {
    return this.usuarios.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  findById(id) {
    const u = this.usuarios.find(u => u.id === id);
    if (!u) return null;
    const { senha_hash, ...safe } = u;
    return safe;
  },

  create({ nome, email, senha_hash }) {
    const user = {
      id: 'user-' + crypto.randomBytes(8).toString('hex'),
      nome,
      email,
      senha_hash,
      criado_em: new Date().toISOString(),
    };
    this.usuarios.push(user);
    const { senha_hash: _, ...safe } = user;
    return safe;
  },

  update(id, fields) {
    const idx = this.usuarios.findIndex(u => u.id === id);
    if (idx === -1) throw new Error('Usuário não encontrado');
    this.usuarios[idx] = { ...this.usuarios[idx], ...fields, atualizado_em: new Date().toISOString() };
    const { senha_hash, ...safe } = this.usuarios[idx];
    return safe;
  },
};

if (isDemoMode) {
  console.log('[Demo] Usuários pré-criados: admin@ecoflux.com / admin123  |  demo@ecoflux.com / demo123');
}

// ─── HELPERS SUPABASE ────────────────────────────────────────────────────────

function throwIfError(error) {
  if (error && error.code !== 'PGRST116') throw error; // PGRST116 = not found
}

// ─── API PÚBLICA ─────────────────────────────────────────────────────────────

const TABLE = 'usuarios';

/**
 * Busca usuário pelo email
 */
async function findByEmail(email) {
  if (isDemoMode) return _demoStore.findByEmail(email);

  const { data, error } = await supabaseAdmin
    .from(TABLE)
    .select('*')
    .eq('email', email)
    .single();

  throwIfError(error);
  return data;
}

/**
 * Busca usuário pelo ID (sem senha_hash)
 */
async function findById(id) {
  if (isDemoMode) return _demoStore.findById(id);

  const { data, error } = await supabaseAdmin
    .from(TABLE)
    .select('id, nome, email, criado_em')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Cria novo usuário
 */
async function create({ nome, email, senha_hash }) {
  if (isDemoMode) return _demoStore.create({ nome, email, senha_hash });

  const { data, error } = await supabaseAdmin
    .from(TABLE)
    .insert([{ nome, email, senha_hash }])
    .select('id, nome, email, criado_em')
    .single();

  if (error) throw error;
  return data;
}

/**
 * Atualiza dados do usuário
 */
async function update(id, fields) {
  if (isDemoMode) return _demoStore.update(id, fields);

  const { data, error } = await supabaseAdmin
    .from(TABLE)
    .update({ ...fields, atualizado_em: new Date().toISOString() })
    .eq('id', id)
    .select('id, nome, email, atualizado_em')
    .single();

  if (error) throw error;
  return data;
}

module.exports = { findByEmail, findById, create, update };

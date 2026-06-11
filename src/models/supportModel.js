const { supabaseAdmin, isDemoMode } = require('../config/supabase');
const crypto = require('crypto');

const TABLE = 'chamados_suporte';

// ─── DEMO STORE ──────────────────────────────────────────────────────────────
const _tickets = [];

// ─── PUBLIC API ──────────────────────────────────────────────────────────────

async function create({ id_usuario, assunto, mensagem, categoria }) {
  if (isDemoMode) {
    const t = { id: 'tkt-' + crypto.randomBytes(4).toString('hex'), id_usuario, assunto, mensagem, categoria, status: 'open', criado_em: new Date().toISOString() };
    _tickets.push(t);
    return t;
  }
  const { data, error } = await supabaseAdmin.from(TABLE).insert([{ id_usuario, assunto, mensagem, categoria, status: 'open' }]).select().single();
  if (error) throw error;
  return data;
}

async function findByUser(userId) {
  if (isDemoMode) return _tickets.filter(t => t.id_usuario === userId).reverse();
  const { data, error } = await supabaseAdmin.from(TABLE).select('*').eq('id_usuario', userId).order('criado_em', { ascending: false });
  if (error) throw error;
  return data;
}

module.exports = { create, findByUser };

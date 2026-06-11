const { supabaseAdmin, isDemoMode } = require('../config/supabase');
const crypto = require('crypto');

const TABLE = 'dispositivos';

// ─── DEMO STORE ──────────────────────────────────────────────────────────────
const _devices = [];

function _demoFindByUser(userId) {
  return _devices.filter(d => d.id_usuario === userId);
}
function _demoFindByIdAndUser(deviceId, userId) {
  return _devices.find(d => d.id === deviceId && d.id_usuario === userId) || null;
}
function _demoCreate(fields) {
  const d = { id: 'dev-' + crypto.randomBytes(6).toString('hex'), ...fields, criado_em: new Date().toISOString(), ultima_sincronizacao: null };
  _devices.push(d);
  return d;
}
function _demoUpdate(deviceId, fields) {
  const idx = _devices.findIndex(d => d.id === deviceId);
  if (idx === -1) throw new Error('Dispositivo não encontrado');
  _devices[idx] = { ..._devices[idx], ...fields, ultima_sincronizacao: new Date().toISOString() };
  return _devices[idx];
}
function _demoRemove(deviceId, userId) {
  const idx = _devices.findIndex(d => d.id === deviceId && d.id_usuario === userId);
  if (idx !== -1) _devices.splice(idx, 1);
  return true;
}

// ─── PUBLIC API ──────────────────────────────────────────────────────────────

async function findByUser(userId) {
  if (isDemoMode) return _demoFindByUser(userId);
  const { data, error } = await supabaseAdmin.from(TABLE).select('*').eq('id_usuario', userId).order('criado_em', { ascending: false });
  if (error) throw error;
  return data;
}

async function findByIdAndUser(deviceId, userId) {
  if (isDemoMode) return _demoFindByIdAndUser(deviceId, userId);
  const { data, error } = await supabaseAdmin.from(TABLE).select('*').eq('id', deviceId).eq('id_usuario', userId).single();
  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

async function findByTuyaId(tuyaDeviceId) {
  if (isDemoMode) return _devices.find(d => d.id_dispositivo_tuya === tuyaDeviceId) || null;
  const { data, error } = await supabaseAdmin.from(TABLE).select('*').eq('id_dispositivo_tuya', tuyaDeviceId).single();
  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

async function create({ id_usuario, id_dispositivo_tuya, nome, categoria, modelo }) {
  if (isDemoMode) return _demoCreate({ id_usuario, id_dispositivo_tuya, nome, categoria, modelo });
  const { data, error } = await supabaseAdmin.from(TABLE).insert([{ id_usuario, id_dispositivo_tuya, nome, categoria, modelo }]).select().single();
  if (error) throw error;
  return data;
}

async function update(deviceId, fields) {
  if (isDemoMode) return _demoUpdate(deviceId, fields);
  const { data, error } = await supabaseAdmin.from(TABLE).update({ ...fields, ultima_sincronizacao: new Date().toISOString() }).eq('id', deviceId).select().single();
  if (error) throw error;
  return data;
}

async function remove(deviceId, userId) {
  if (isDemoMode) return _demoRemove(deviceId, userId);
  const { error } = await supabaseAdmin.from(TABLE).delete().eq('id', deviceId).eq('id_usuario', userId);
  if (error) throw error;
  return true;
}

async function findAll() {
  if (isDemoMode) return _devices;
  const { data, error } = await supabaseAdmin.from(TABLE).select('*');
  if (error) throw error;
  return data;
}

module.exports = { findByUser, findByIdAndUser, findByTuyaId, create, update, remove, findAll };

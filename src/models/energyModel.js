const { supabaseAdmin, isDemoMode } = require('../config/supabase');

const TABLE = 'leituras_energia';

// ─── DEMO STORE ──────────────────────────────────────────────────────────────
const _readings = [];

// ─── PUBLIC API ──────────────────────────────────────────────────────────────

async function create({ id_dispositivo, id_usuario, potencia_w, energia_kwh, esta_online }) {
  if (isDemoMode) {
    const r = { id: Date.now(), id_dispositivo, id_usuario, potencia_w, energia_kwh, esta_online, registrado_em: new Date().toISOString() };
    _readings.push(r);
    // Limita o store em memória a 1.000 entradas
    if (_readings.length > 1000) _readings.splice(0, _readings.length - 1000);
    return r;
  }
  const { data, error } = await supabaseAdmin.from(TABLE).insert([{ id_dispositivo, id_usuario, potencia_w, energia_kwh, esta_online }]).select().single();
  if (error) throw error;
  return data;
}

async function getHistory(deviceId, userId, days = 7) {
  if (isDemoMode) {
    const since = new Date(Date.now() - days * 86400000);
    return _readings.filter(r => r.id_dispositivo === deviceId && r.id_usuario === userId && new Date(r.registrado_em) >= since);
  }
  const since = new Date();
  since.setDate(since.getDate() - days);
  const { data, error } = await supabaseAdmin.from(TABLE).select('*').eq('id_dispositivo', deviceId).eq('id_usuario', userId).gte('registrado_em', since.toISOString()).order('registrado_em', { ascending: true });
  if (error) throw error;
  return data;
}

async function getTotalByUser(userId, days = 30) {
  if (isDemoMode) {
    const since = new Date(Date.now() - days * 86400000);
    return _readings.filter(r => r.id_usuario === userId && new Date(r.registrado_em) >= since);
  }
  const since = new Date();
  since.setDate(since.getDate() - days);
  const { data, error } = await supabaseAdmin.from(TABLE).select('id_dispositivo, energia_kwh, registrado_em').eq('id_usuario', userId).gte('registrado_em', since.toISOString()).order('registrado_em', { ascending: true });
  if (error) throw error;
  return data;
}

async function getLatestPerDevice(userId) {
  if (isDemoMode) {
    const seen = new Set();
    return [..._readings].reverse().filter(r => {
      if (r.id_usuario !== userId || seen.has(r.id_dispositivo)) return false;
      seen.add(r.id_dispositivo);
      return true;
    });
  }
  const since = new Date();
  since.setDate(since.getDate() - 30);
  const { data, error } = await supabaseAdmin.from(TABLE).select('*').eq('id_usuario', userId).gte('registrado_em', since.toISOString()).order('registrado_em', { ascending: false }).limit(500);
  if (error) throw error;
  const seen = new Set();
  return data.filter(r => {
    if (seen.has(r.id_dispositivo)) return false;
    seen.add(r.id_dispositivo);
    return true;
  });
}

module.exports = { create, getHistory, getTotalByUser, getLatestPerDevice };

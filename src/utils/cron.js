const cron = require('node-cron');
const { syncAllDevices } = require('../services/tuyaService');
const { isTuyaConfigured } = require('../config/tuya');

/**
 * Inicia o cron job de sincronização dos dispositivos com a API Tuya.
 * O intervalo é configurado pela variável SYNC_INTERVAL_MINUTES (padrão: 15).
 * Se Tuya não estiver configurado, o cron é registrado mas não executa sync.
 */
function startSyncCron() {
  const raw = parseInt(process.env.SYNC_INTERVAL_MINUTES) || 15;
  const interval = Math.min(Math.max(raw, 1), 59);

  const cronExpression = `*/${interval} * * * *`;

  if (!isTuyaConfigured) {
    console.log('[Cron] Tuya não configurado — sync desativado. Configure TUYA_CLIENT_ID e TUYA_CLIENT_SECRET no .env para ativar.');
    return;
  }

  console.log(`[Cron] Sync de dispositivos Tuya agendado a cada ${interval} minutos`);

  cron.schedule(cronExpression, async () => {
    console.log(`[Cron] Iniciando sync — ${new Date().toISOString()}`);
    try {
      await syncAllDevices();
    } catch (err) {
      console.error('[Cron] Erro durante sync:', err.message);
    }
  });
}

module.exports = { startSyncCron };

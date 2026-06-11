const { tuyaRequest, isTuyaConfigured } = require('../config/tuya');
const deviceModel = require('../models/deviceModel');
const energyModel = require('../models/energyModel');

/**
 * Busca lista de dispositivos vinculados a uma conta Tuya pelo userId
 * Retorna os dispositivos registrados na Tuya para o usuário
 */
async function getDevicesFromTuya(tuyaUserId) {
  // Endpoint Tuya: lista dispositivos por usuário
  const result = await tuyaRequest('GET', `/v1.0/users/${tuyaUserId}/devices`);
  return result || [];
}

/**
 * Busca status atual de um dispositivo Tuya
 * Retorna array de status (switch, current_power, etc.)
 *
 * Lança erro 'TUYA_NOT_CONFIGURED' se a integração Tuya não estiver
 * configurada — para que o chamador NÃO confunda "não configurado"
 * com "dispositivo online e ocioso".
 */
async function getDeviceStatus(tuyaDeviceId) {
  if (!isTuyaConfigured) {
    throw new Error('TUYA_NOT_CONFIGURED');
  }

  const result = await tuyaRequest('GET', `/v1.0/devices/${tuyaDeviceId}/status`);
  return result || [];
}

/**
 * Busca propriedades/funções disponíveis de um dispositivo
 */
async function getDeviceFunctions(tuyaDeviceId) {
  const result = await tuyaRequest('GET', `/v1.0/devices/${tuyaDeviceId}/functions`);
  return result?.functions || [];
}

/**
 * Busca especificações do dispositivo (modelo, nome, categoria)
 */
async function getDeviceInfo(tuyaDeviceId) {
  const result = await tuyaRequest('GET', `/v1.0/devices/${tuyaDeviceId}`);
  return result;
}

/**
 * Liga ou desliga um dispositivo
 * @param {string} tuyaDeviceId
 * @param {boolean} turnOn
 */
async function setDeviceSwitch(tuyaDeviceId, turnOn) {
  const result = await tuyaRequest('POST', `/v1.0/devices/${tuyaDeviceId}/commands`, {
    commands: [{ code: 'switch_1', value: turnOn }],
  });
  return result;
}

/**
 * Extrai consumo de energia do array de status Tuya
 * Códigos comuns: cur_power (W*10), add_ele (kWh*100), switch_1
 */
function parseEnergyFromStatus(statusArray) {
  const map = {};
  statusArray.forEach(({ code, value }) => {
    map[code] = value;
  });

  return {
    esta_online: true,
    // Potência atual em W (Tuya envia * 10 para alguns modelos)
    potencia_w: map['cur_power'] != null ? map['cur_power'] / 10 : map['power'] || 0,
    // Energia acumulada em kWh (Tuya envia * 100)
    energia_kwh: map['add_ele'] != null ? map['add_ele'] / 100 : 0,
    esta_ligado: map['switch_1'] || map['switch'] || false,
    voltage_v: map['cur_voltage'] ? map['cur_voltage'] / 10 : null,
    current_ma: map['cur_current'] || null,
  };
}

/**
 * Sincroniza TODOS os dispositivos cadastrados no banco com a API Tuya
 * Chamado pelo cron job
 */
async function syncAllDevices() {
  if (!isTuyaConfigured) {
    console.log('[Sync] Tuya não configurado — sincronização pulada (modo demo).');
    return { success: 0, error: 0, skipped: 0 };
  }

  const devices = await deviceModel.findAll();
  const results = { success: 0, error: 0, skipped: 0 };

  for (const device of devices) {
    if (!device.id_dispositivo_tuya) {
      results.skipped++;
      continue;
    }

    try {
      const statusArray = await getDeviceStatus(device.id_dispositivo_tuya);
      const parsed = parseEnergyFromStatus(statusArray);

      // Atualiza o dispositivo no banco
      await deviceModel.update(device.id, {
        esta_online: parsed.esta_online,
        esta_ligado: parsed.esta_ligado,
        potencia_atual_w: parsed.potencia_w,
      });

      // Salva leitura histórica
      await energyModel.create({
        id_dispositivo: device.id,
        id_usuario: device.id_usuario,
        potencia_w: parsed.potencia_w,
        energia_kwh: parsed.energia_kwh,
        esta_online: parsed.esta_online,
      });

      results.success++;
    } catch (err) {
      console.error(`[Sync] Erro no device ${device.id}: ${err.message}`);
      // Marca dispositivo como offline
      await deviceModel.update(device.id, { esta_online: false }).catch(() => {});
      results.error++;
    }
  }

  console.log(`[Sync] Finalizado: ${results.success} ok, ${results.error} erros, ${results.skipped} pulados`);
  return results;
}

module.exports = {
  getDevicesFromTuya,
  getDeviceStatus,
  getDeviceFunctions,
  getDeviceInfo,
  setDeviceSwitch,
  parseEnergyFromStatus,
  syncAllDevices,
  isTuyaConfigured,
};

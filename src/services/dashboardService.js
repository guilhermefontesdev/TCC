const energyModel = require('../models/energyModel');
const deviceModel = require('../models/deviceModel');

/**
 * Monta os dados completos para o dashboard do usuário
 */
async function getDashboardData(userId) {
  const [devices, allReadings, latestReadings] = await Promise.all([
    deviceModel.findByUser(userId),
    energyModel.getTotalByUser(userId, 30),
    energyModel.getLatestPerDevice(userId),
  ]);

  // Mapa de última leitura por id_dispositivo
  const latestMap = {};
  latestReadings.forEach((r) => {
    latestMap[r.id_dispositivo] = r;
  });

  // Consumo por dispositivo (kWh nos últimos 30 dias)
  const consumptionByDevice = {};
  allReadings.forEach((r) => {
    if (!consumptionByDevice[r.id_dispositivo]) {
      consumptionByDevice[r.id_dispositivo] = 0;
    }
    consumptionByDevice[r.id_dispositivo] += r.energia_kwh || 0;
  });

  // Enriquece cada dispositivo com dados de consumo
  const devicesWithStats = devices.map((d) => ({
    ...d,
    total_kwh_30d: Math.round((consumptionByDevice[d.id] || 0) * 100) / 100,
    potencia_atual_w: latestMap[d.id]?.potencia_w || d.potencia_atual_w || 0,
    last_reading: latestMap[d.id]?.registrado_em || null,
  }));

  // Totais gerais
  const totalKwh30d = Object.values(consumptionByDevice).reduce((a, b) => a + b, 0);
  const onlineCount = devices.filter((d) => d.esta_online).length;
  const onCount = devices.filter((d) => d.esta_ligado).length;

  // Custo estimado (tarifa média Brasil ~R$ 0,75/kWh)
  const TARIFF = 0.75;
  const estimatedCostBRL = Math.round(totalKwh30d * TARIFF * 100) / 100;

  // Histórico diário (últimos 30 dias) agrupado por data
  const dailyHistory = buildDailyHistory(allReadings, 30);

  return {
    summary: {
      total_devices: devices.length,
      online_devices: onlineCount,
      active_devices: onCount,
      total_kwh_30d: Math.round(totalKwh30d * 100) / 100,
      estimated_cost_brl: estimatedCostBRL,
    },
    devices: devicesWithStats,
    daily_history: dailyHistory,
  };
}

/**
 * Agrupa leituras por dia e soma o consumo em kWh
 */
function buildDailyHistory(readings, days) {
  const result = {};

  // Inicializa todos os dias com 0
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    result[key] = 0;
  }

  readings.forEach((r) => {
    const day = r.registrado_em?.slice(0, 10);
    if (day && result[day] !== undefined) {
      result[day] += r.energia_kwh || 0;
    }
  });

  return Object.entries(result).map(([date, kwh]) => ({
    date,
    kwh: Math.round(kwh * 100) / 100,
  }));
}

module.exports = { getDashboardData };

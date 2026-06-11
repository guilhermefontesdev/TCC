const energyModel = require('../models/energyModel');
const deviceModel = require('../models/deviceModel');

/**
 * Limites de consumo por categoria de dispositivo (W)
 * Usados para gerar recomendações automáticas
 */
const CONSUMPTION_LIMITS = {
  climatizador: { warn: 1500, critical: 2500 },
  geladeira: { warn: 200, critical: 400 },
  televisao: { warn: 150, critical: 300 },
  chuveiro: { warn: 4000, critical: 6000 },
  maquina_lavar: { warn: 1000, critical: 2000 },
  iluminacao: { warn: 60, critical: 100 },
  default: { warn: 500, critical: 1000 },
};

/**
 * Gera recomendações de economia com base no histórico de uso
 */
async function generateRecommendations(userId) {
  const devices = await deviceModel.findByUser(userId);
  const latestReadings = await energyModel.getLatestPerDevice(userId);

  const readingMap = {};
  latestReadings.forEach((r) => {
    readingMap[r.id_dispositivo] = r;
  });

  const recommendations = [];

  for (const device of devices) {
    const reading = readingMap[device.id];
    if (!reading) continue;

    const category = device.categoria || 'default';
    const limits = CONSUMPTION_LIMITS[category] || CONSUMPTION_LIMITS.default;
    const power = reading.potencia_w || 0;

    // Alto consumo crítico
    if (power >= limits.critical) {
      recommendations.push({
        id_dispositivo: device.id,
        nome_dispositivo: device.nome,
        type: 'critical',
        icon: '🔴',
        title: `Alto consumo detectado: ${device.nome}`,
        message: `Este dispositivo está consumindo ${power}W, acima do esperado (${limits.critical}W). Considere substituir por um modelo mais eficiente ou reduzir o uso.`,
        potential_saving_kwh: Math.round(((power - limits.warn) / 1000) * 24 * 0.3 * 10) / 10,
      });
    }
    // Consumo elevado — aviso
    else if (power >= limits.warn) {
      recommendations.push({
        id_dispositivo: device.id,
        nome_dispositivo: device.nome,
        type: 'warning',
        icon: '🟡',
        title: `Consumo elevado: ${device.nome}`,
        message: `${device.nome} está consumindo ${power}W. Desligar nos horários de pico (18h–21h) pode reduzir sua conta de energia.`,
        potential_saving_kwh: null,
      });
    }

    // Dispositivo ligado há muito tempo (esta_ligado e online)
    if (device.esta_ligado && device.esta_online && power > 0) {
      recommendations.push({
        id_dispositivo: device.id,
        nome_dispositivo: device.nome,
        type: 'info',
        icon: '💡',
        title: `${device.nome} permanece ligado`,
        message: `O dispositivo está ligado continuamente. Se não estiver em uso, desligue para economizar energia.`,
        potential_saving_kwh: null,
      });
    }
  }

  // Dicas gerais sempre presentes
  recommendations.push(
    {
      id_dispositivo: null,
      nome_dispositivo: null,
      type: 'tip',
      icon: '⏱️',
      title: 'Evite o horário de pico',
      message: 'Use eletrodomésticos de alta potência (ferro, chuveiro, máquina de lavar) fora do horário de pico: 18h às 21h.',
      potential_saving_kwh: null,
    },
    {
      id_dispositivo: null,
      nome_dispositivo: null,
      type: 'tip',
      icon: '🌡️',
      title: 'Temperatura ideal do ar-condicionado',
      message: 'Manter o ar-condicionado a 23°C ao invés de 18°C pode reduzir o consumo em até 30%.',
      potential_saving_kwh: null,
    }
  );

  return recommendations;
}

module.exports = { generateRecommendations };

const { validationResult } = require('express-validator');
const deviceModel = require('../models/deviceModel');
const energyModel = require('../models/energyModel');
const tuyaService = require('../services/tuyaService');
const { createError } = require('../middlewares/errorHandler');

/**
 * GET /api/devices
 * Lista todos os dispositivos do usuário logado
 */
async function list(req, res, next) {
  try {
    const devices = await deviceModel.findByUser(req.user.id);
    res.json({ devices });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/devices/:id
 * Detalhes de um dispositivo
 */
async function show(req, res, next) {
  try {
    const device = await deviceModel.findByIdAndUser(req.params.id, req.user.id);
    if (!device) throw createError('Dispositivo não encontrado', 404);

    // Busca status em tempo real na Tuya
    let liveStatus = null;
    if (device.id_dispositivo_tuya) {
      try {
        const statusArray = await tuyaService.getDeviceStatus(device.id_dispositivo_tuya);
        liveStatus = tuyaService.parseEnergyFromStatus(statusArray);
      } catch (err) {
        // Se Tuya não estiver configurado ou a chamada falhar, não fabricamos
        // dados falsos de "online/ocioso" — live_status permanece null.
        if (err.message !== 'TUYA_NOT_CONFIGURED') {
          console.error(`[Device] Erro ao buscar status Tuya do device ${device.id}: ${err.message}`);
        }
        liveStatus = null;
      }
    }

    res.json({
      device,
      live_status: liveStatus,
      tuya_configured: tuyaService.isTuyaConfigured,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/devices
 * Adiciona um dispositivo Tuya ao usuário
 */
async function create(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const { id_dispositivo_tuya, nome } = req.body;

    // Verifica se dispositivo já foi adicionado por esse usuário
    const existing = await deviceModel.findByTuyaId(id_dispositivo_tuya);
    if (existing && existing.id_usuario === req.user.id) {
      throw createError('Este dispositivo já foi adicionado à sua conta', 409);
    }

    // Busca informações na Tuya
    let info = { category: 'default', model: null };
    try {
      info = await tuyaService.getDeviceInfo(id_dispositivo_tuya);
    } catch (_) {
      // Continua mesmo se Tuya não responder
    }

    const device = await deviceModel.create({
      id_usuario: req.user.id,
      id_dispositivo_tuya,
      nome: nome || info.name || 'Dispositivo',
      categoria: info.category || 'default',
      modelo: info.model || null,
    });

    res.status(201).json({ message: 'Dispositivo adicionado com sucesso', device });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/devices/:id
 * Remove dispositivo da conta do usuário
 */
async function remove(req, res, next) {
  try {
    const device = await deviceModel.findByIdAndUser(req.params.id, req.user.id);
    if (!device) throw createError('Dispositivo não encontrado', 404);

    await deviceModel.remove(req.params.id, req.user.id);
    res.json({ message: 'Dispositivo removido com sucesso' });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/devices/:id/history
 * Histórico de consumo de um dispositivo
 */
async function history(req, res, next) {
  try {
    const device = await deviceModel.findByIdAndUser(req.params.id, req.user.id);
    if (!device) throw createError('Dispositivo não encontrado', 404);

    const days = parseInt(req.query.days) || 7;
    const readings = await energyModel.getHistory(req.params.id, req.user.id, days);

    res.json({ id_dispositivo: req.params.id, days, readings });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/devices/:id/toggle
 * Liga ou desliga um dispositivo via Tuya
 */
async function toggle(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const device = await deviceModel.findByIdAndUser(req.params.id, req.user.id);
    if (!device) throw createError('Dispositivo não encontrado', 404);
    if (!device.id_dispositivo_tuya) throw createError('Dispositivo não possui ID Tuya', 400);

    const { turn_on } = req.body;
    await tuyaService.setDeviceSwitch(device.id_dispositivo_tuya, turn_on);

    // Atualiza no banco
    await deviceModel.update(device.id, { esta_ligado: turn_on });

    res.json({
      message: `Dispositivo ${turn_on ? 'ligado' : 'desligado'} com sucesso`,
      esta_ligado: turn_on,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, show, create, remove, history, toggle };

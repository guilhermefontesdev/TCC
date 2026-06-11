const dashboardService = require('../services/dashboardService');

/**
 * GET /api/dashboard
 * Retorna todos os dados para a tela de dashboard
 */
async function index(req, res, next) {
  try {
    const data = await dashboardService.getDashboardData(req.user.id);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { index };

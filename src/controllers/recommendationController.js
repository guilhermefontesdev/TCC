const { generateRecommendations } = require('../services/recommendationService');

/**
 * GET /api/recommendations
 * Retorna dicas de economia personalizadas para o usuário
 */
async function index(req, res, next) {
  try {
    const recommendations = await generateRecommendations(req.user.id);
    res.json({ recommendations });
  } catch (err) {
    next(err);
  }
}

module.exports = { index };

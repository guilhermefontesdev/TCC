/**
 * Controller de Aparelhos — busca inteligente INMETRO/PROCEL
 */
const APPLIANCES = require('../data/appliances-data');

/**
 * GET /api/appliances/search?q=texto&limit=8
 * Busca aparelhos por marca, modelo ou categoria
 */
exports.search = (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  const limit = parseInt(req.query.limit) || 8;

  if (!q || q.length < 2) {
    return res.status(400).json({ error: 'Consulta deve ter pelo menos 2 caracteres.' });
  }

  const terms = q.split(/\s+/);

  const scored = APPLIANCES.map(a => {
    let score = 0;
    const haystack = [a.model, a.brand, a.fullName, a.categoryLabel, ...(a.tags || [])].join(' ').toLowerCase();
    terms.forEach(t => {
      if (a.model.toLowerCase().includes(t)) score += 5;
      else if (a.brand.toLowerCase().includes(t)) score += 4;
      else if (a.fullName.toLowerCase().includes(t)) score += 3;
      else if (a.categoryLabel.toLowerCase().includes(t)) score += 2;
      else if (haystack.includes(t)) score += 1;
    });
    return { ...a, score };
  }).filter(a => a.score > 0);

  const results = scored.sort((a, b) => b.score - a.score).slice(0, limit).map(({ score, ...a }) => a);

  res.json({ results, total: results.length });
};

/**
 * GET /api/appliances/:id
 * Retorna um aparelho por ID
 */
exports.getById = (req, res) => {
  const appliance = APPLIANCES.find(a => a.id === req.params.id);
  if (!appliance) return res.status(404).json({ error: 'Aparelho não encontrado.' });
  res.json({ appliance });
};

/**
 * GET /api/appliances/categories
 * Lista as categorias disponíveis
 */
exports.categories = (req, res) => {
  const cats = [...new Set(APPLIANCES.map(a => a.category))].map(c => {
    const sample = APPLIANCES.find(a => a.category === c);
    return { id: c, label: sample.categoryLabel, icon: sample.icon, count: APPLIANCES.filter(a => a.category === c).length };
  });
  res.json({ categories: cats });
};

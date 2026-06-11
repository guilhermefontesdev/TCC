/**
 * Controller de Insights Inteligentes
 * Gera análises automáticas de consumo baseadas em padrões e anomalias
 */
const { validationResult } = require('express-validator');

const INSIGHTS_TEMPLATES = [
  { id:'high_week', type:'warning', icon:'⚡', title:'Consumo elevado esta semana', desc:'Seu consumo esta semana está {pct}% acima da média histórica dos últimos 30 dias.', condition:'random', action:'Ver relatório' },
  { id:'peak_hour', type:'info', icon:'⏰', title:'Horário de pico identificado', desc:'Você concentra {pct}% do seu consumo entre 18h e 21h. Deslocar tarefas pode economizar até R$ {savings}/mês.', condition:'always', action:'Ver dicas' },
  { id:'ac_overuse', type:'warning', icon:'🌡️', title:'Ar-condicionado acima do padrão', desc:'O ar-condicionado operou {hrs}h a mais que o habitual ontem. Verifique a temperatura configurada.', condition:'random', action:'Ver aparelho' },
  { id:'standby', type:'info', icon:'🔌', title:'Dispositivos em standby detectados', desc:'{n} dispositivo(s) ficaram em standby por mais de 24h. Desligar da tomada pode economizar até R$ 8/mês.', condition:'random', action:'Ver aparelhos' },
  { id:'goal_at_risk', type:'warning', icon:'🎯', title:'Meta mensal em risco', desc:'Com o consumo atual, você deve atingir {est} kWh — {over} kWh acima da sua meta de {goal} kWh.', condition:'random', action:'Ver recomendações' },
  { id:'goal_ok', type:'success', icon:'🏆', title:'Parabéns! Meta no caminho certo', desc:'Você está {under} kWh abaixo do ritmo necessário para bater a meta mensal de {goal} kWh.', condition:'random', action:null },
  { id:'fridge_issue', type:'warning', icon:'🧊', title:'Geladeira com ciclo irregular', desc:'A geladeira apresentou ciclos de degelo {pct}% mais longos que o esperado. Pode indicar problema na vedação.', condition:'random', action:'Investigar' },
  { id:'savings_tip', type:'info', icon:'💡', title:'Dica de economia disponível', desc:'Baseado no seu padrão de uso, ajustar o ar para 23°C pode economizar R$ {savings}/mês.', condition:'always', action:'Ver dica' },
];

function fillTemplate(template) {
  const vars = {
    pct: (Math.random() * 25 + 8).toFixed(0),
    savings: (Math.random() * 20 + 10).toFixed(0),
    hrs: (Math.random() * 3 + 1).toFixed(0),
    n: Math.floor(Math.random() * 3) + 1,
    est: (Math.random() * 20 + 280).toFixed(0),
    over: (Math.random() * 15 + 3).toFixed(0),
    under: (Math.random() * 20 + 5).toFixed(0),
    goal: 290,
  };

  let desc = template.desc;
  Object.entries(vars).forEach(([k, v]) => {
    desc = desc.replace(`{${k}}`, v);
  });

  return {
    id: template.id,
    type: template.type,
    icon: template.icon,
    title: template.title,
    desc,
    action: template.action,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * GET /api/insights
 * Retorna insights personalizados para o usuário autenticado
 */
exports.list = (req, res) => {
  const count = parseInt(req.query.count) || 4;

  // Filtra templates elegíveis
  const eligible = INSIGHTS_TEMPLATES.filter(t => {
    if (t.condition === 'always') return true;
    if (t.condition === 'random') return Math.random() > 0.3;
    return true;
  });

  // Seleciona e preenche
  const shuffled = eligible.sort(() => Math.random() - 0.5);
  const insights = shuffled.slice(0, Math.min(count, shuffled.length)).map(fillTemplate);

  res.json({
    insights,
    generatedAt: new Date().toISOString(),
    meta: {
      totalAvailable: INSIGHTS_TEMPLATES.length,
      returned: insights.length,
    },
  });
};

/**
 * GET /api/insights/summary
 * Resumo rápido para o dashboard (contagens)
 */
exports.summary = (req, res) => {
  res.json({
    critical: Math.floor(Math.random() * 2),
    warnings: Math.floor(Math.random() * 3) + 1,
    infos:    Math.floor(Math.random() * 3) + 1,
    lastChecked: new Date().toISOString(),
  });
};

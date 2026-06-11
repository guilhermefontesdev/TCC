const axios = require('axios');

const SYSTEM_PROMPT = `Você é o EcoBot, assistente virtual da plataforma EcoFlux — um sistema de monitoramento de eletrodomésticos IoT para residências brasileiras.

Você ajuda os usuários com:
- Dúvidas sobre consumo de energia elétrica
- Dicas de economia de energia
- Como interpretar gráficos e métricas do dashboard
- Gerenciamento de dispositivos IoT (ar-condicionado, geladeira, lâmpadas, etc.)
- Entendimento de recomendações do sistema
- Problemas técnicos com equipamentos
- Questões sobre a conta e tarifas de energia (R$/kWh)
- Agendamento de visitas técnicas e suporte

Seja sempre prestativo, use linguagem simples e direta em português brasileiro. Dê respostas concisas mas completas. Quando fizer sentido, sugira ações práticas que o usuário pode tomar na plataforma EcoFlux.`;

const FALLBACK_RESPONSES = {
  consumo: 'Para reduzir o consumo, verifique no dashboard os aparelhos com maior uso de energia e siga as recomendações personalizadas da plataforma.',
  dispositivo: 'Acesse a página "Equipamentos" para ver o status de todos os seus dispositivos e controlar quais estão ligados.',
  custo: 'O EcoFlux calcula o custo com base na tarifa de R$ 0,75/kWh. Você pode ver a previsão mensal no dashboard.',
  recomendacao: 'As recomendações são geradas automaticamente com base no seu perfil de consumo. Acesse a página "Recomendações" para ver todas.',
  suporte: 'Para suporte técnico, acesse a página "Suporte" e escolha entre atendimento remoto, agendamento de visita ou abertura de chamado.',
  default: 'Olá! Sou o EcoBot, assistente da EcoFlux. Posso ajudar com dúvidas sobre consumo de energia, dispositivos, recomendações e suporte. Como posso ajudar?',
};

function getFallbackResponse(message) {
  const msg = message.toLowerCase();
  if (msg.includes('consumo') || msg.includes('energia') || msg.includes('economia') || msg.includes('reduzir')) {
    return FALLBACK_RESPONSES.consumo;
  }
  if (msg.includes('dispositivo') || msg.includes('equipamento') || msg.includes('aparelho') || msg.includes('ligar') || msg.includes('desligar')) {
    return FALLBACK_RESPONSES.dispositivo;
  }
  if (msg.includes('custo') || msg.includes('valor') || msg.includes('real') || msg.includes('tarifa') || msg.includes('conta')) {
    return FALLBACK_RESPONSES.custo;
  }
  if (msg.includes('recomendaç') || msg.includes('dica') || msg.includes('sugestão')) {
    return FALLBACK_RESPONSES.recomendacao;
  }
  if (msg.includes('suporte') || msg.includes('problema') || msg.includes('ajuda') || msg.includes('técnico')) {
    return FALLBACK_RESPONSES.suporte;
  }
  return FALLBACK_RESPONSES.default;
}

exports.sendMessage = async (req, res) => {
  const { message, history = [] } = req.body;

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ error: 'Mensagem não pode ser vazia.' });
  }

  if (message.trim().length > 1000) {
    return res.status(400).json({ error: 'Mensagem muito longa. Limite de 1000 caracteres.' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    const reply = getFallbackResponse(message);
    return res.json({ reply, source: 'fallback' });
  }

  try {
    const messages = [
      ...history.slice(-10).map(h => ({
        role: h.role,
        content: h.content,
      })),
      { role: 'user', content: message.trim() },
    ];

    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 512,
        system: SYSTEM_PROMPT,
        messages,
      },
      {
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        timeout: 15000,
      }
    );

    const reply = response.data.content[0].text;
    res.json({ reply, source: 'claude' });
  } catch (err) {
    const detail = err.response?.data;
    console.error('[Chatbot] Erro ao chamar API:', err.message, detail ? JSON.stringify(detail) : '');
    const reply = getFallbackResponse(message);
    res.json({ reply, source: 'fallback' });
  }
};

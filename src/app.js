const express = require('express');
const cors = require('cors');
const path = require('path');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
 
// Rotas
const authRoutes = require('./routes/authRoutes');
const deviceRoutes = require('./routes/deviceRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const supportRoutes = require('./routes/supportRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');
const appliancesRoutes = require('./routes/appliancesRoutes');
const insightsRoutes = require('./routes/insightsRoutes');
const { isTuyaConfigured } = require('./config/tuya');

// Middlewares
const { errorHandler } = require('./middlewares/errorHandler');
 
const app = express();
 
// ─── CORS ───────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: [
      process.env.FRONTEND_URL || 'http://localhost:5500',
      'http://127.0.0.1:5500',
      'http://localhost:3000',
    ],
    credentials: true,
  })
);
 
// ─── ARQUIVOS ESTÁTICOS (frontend) ───────────────────────────────────────────
app.use(express.static(path.join(__dirname, '..', 'web', 'public')));

// ─── BODY PARSER ─────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
 
// ─── RATE LIMIT ──────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100,
  message: { error: 'Muitas requisições. Tente novamente em alguns minutos.' },
});
app.use('/api/', limiter);
 
// Limite mais restrito para autenticação
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Muitas tentativas de login. Aguarde 15 minutos.' },
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
 
// ─── SWAGGER DOCS ────────────────────────────────────────────────────────────
const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'EcoFlux API',
    version: '1.0.0',
    description: 'API de monitoramento de eletrodomésticos IoT via Tuya',
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  servers: [
    { url: 'http://localhost:3000', description: 'Desenvolvimento' },
    { url: process.env.API_URL || '', description: 'Produção' },
  ],
};
 
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
 
// ─── ROTAS ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/appliances', appliancesRoutes);
app.use('/api/insights', insightsRoutes);
 
// Rota raiz — redireciona para a página inicial do frontend
app.get('/', (req, res) => {
  res.redirect('/pages/home.html');
});

// Info da API
app.get('/api', (req, res) => {
  res.json({
    name: 'EcoFlux API',
    version: '1.0.0',
    status: 'online',
    docs: '/api/docs',
    endpoints: {
      auth:            '/api/auth',
      dashboard:       '/api/dashboard',
      devices:         '/api/devices',
      recommendations: '/api/recommendations',
      support:         '/api/support',
      chatbot:         '/api/chatbot',
      appliances:      '/api/appliances',
      insights:        '/api/insights',
      health:          '/api/health',
    },
  });
});
 
// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), tuya_configured: isTuyaConfigured });
});
 
// 404 para rotas inexistentes
app.use((req, res) => {
  res.status(404).json({ error: `Rota não encontrada: ${req.method} ${req.path}` });
});
 
// ─── ERROR HANDLER ───────────────────────────────────────────────────────────
app.use(errorHandler);
 
module.exports = app;
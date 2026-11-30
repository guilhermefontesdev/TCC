require('dotenv').config();
const { exec } = require('child_process');
const app = require('./app');
const { startSyncCron } = require('./utils/cron');
const { ensureTestAccounts } = require('./services/authService');

// Cria as contas de teste no Supabase, se faltarem (no modo demo já existem em memória)
ensureTestAccounts().catch((err) => console.warn('[Auth] Não foi possível criar as contas de teste:', err.message));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;

  console.log(`\n🚀 EcoFlux rodando em ${url}`);
  console.log(`📄 Documentação Swagger: ${url}/api/docs`);
  console.log(`🌿 Ambiente: ${process.env.NODE_ENV || 'development'}\n`);

  // Abre o browser automaticamente (só em desenvolvimento)
  if (!process.env.NODE_ENV || process.env.NODE_ENV === 'development') {
    const cmd = process.platform === 'win32' ? `start ${url}`
      : process.platform === 'darwin' ? `open ${url}`
      : `xdg-open ${url}`;
    exec(cmd);
  }

  // Inicia o cron de sincronização com a Tuya
  if (process.env.TUYA_CLIENT_ID && process.env.TUYA_CLIENT_SECRET) {
    startSyncCron();
  } else {
    console.warn('[Aviso] TUYA_CLIENT_ID ou TUYA_CLIENT_SECRET não configurados — sync desativado');
  }
});

// Tratamento de erros não capturados
process.on('unhandledRejection', (err) => {
  console.error('[UnhandledRejection]', err.message);
});

process.on('uncaughtException', (err) => {
  console.error('[UncaughtException]', err.message);
  process.exit(1);
});

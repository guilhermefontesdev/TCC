/**
 * Middleware global de tratamento de erros
 * Deve ser registrado por último no app.js
 */
function errorHandler(err, req, res, next) {
  const isDev = process.env.NODE_ENV === 'development';

  // Supabase sem as tabelas do EcoFlux (PGRST205: "Could not find the table ... in the schema cache")
  if (err && (err.code === 'PGRST205' || /Could not find the table/i.test(err.message || ''))) {
    console.error('[Supabase] Tabela não encontrada:', err.message,
      '\n           Execute database/supabase_migration.sql no SQL Editor do Supabase.');
    return res.status(503).json({
      error: 'O banco de dados ainda não tem as tabelas do EcoFlux. Execute database/supabase_migration.sql no SQL Editor do Supabase.',
    });
  }

  // Erros conhecidos com statusCode
  const statusCode = err.statusCode || 500;

  // Log completo em desenvolvimento
  if (isDev) {
    console.error(`[${new Date().toISOString()}] ${req.method} ${req.path}:`, err);
  } else {
    // Em produção, loga apenas erros 5xx
    if (statusCode >= 500) {
      console.error(`[ERROR] ${err.message}`);
    }
  }

  res.status(statusCode).json({
    error: err.message || 'Erro interno do servidor',
    ...(isDev && { stack: err.stack }),
  });
}

/**
 * Helper para criar erros HTTP com statusCode
 */
function createError(message, statusCode = 500) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

module.exports = { errorHandler, createError };

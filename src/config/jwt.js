/**
 * Segredo do JWT
 *
 * Em produção JWT_SECRET é obrigatório. Em desenvolvimento, sem .env, usa um segredo
 * local fixo para que o login (inclusive com as contas de teste) funcione de imediato.
 */
const DEV_FALLBACK = 'ecoflux-dev-secret-troque-no-env';

const isProduction = process.env.NODE_ENV === 'production';

if (!process.env.JWT_SECRET) {
  if (isProduction) {
    console.error('[JWT] ❌ JWT_SECRET não configurado em produção — o login vai falhar.');
  } else {
    console.warn('[JWT] ⚠️  JWT_SECRET não configurado — usando segredo de desenvolvimento.');
  }
}

function getJwtSecret() {
  return process.env.JWT_SECRET || (isProduction ? undefined : DEV_FALLBACK);
}

module.exports = { getJwtSecret };

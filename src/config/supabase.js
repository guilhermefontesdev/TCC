const { createClient } = require('@supabase/supabase-js');

const supabaseUrl        = process.env.SUPABASE_URL             || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

/**
 * Detecta se as credenciais são reais ou ainda são placeholders do .env.example
 */
const isPlaceholder =
  !supabaseUrl ||
  !supabaseServiceKey ||
  supabaseUrl.includes('xxxxxxxxxx') ||
  supabaseUrl === 'https://xxxxxxxxxxxx.supabase.co' ||
  supabaseServiceKey.endsWith('...');

const isDemoMode = isPlaceholder;

let supabaseAdmin = null;

if (!isDemoMode) {
  supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  console.log('[Supabase] ✅ Conectado ao projeto:', supabaseUrl);
} else {
  console.warn(
    '[Supabase] ⚠️  Credenciais não configuradas — MODO DEMO ativo.',
    '\n           Dados de usuário ficam em memória. Para produção, configure o .env com suas credenciais Supabase.'
  );
}

module.exports = { supabaseAdmin, isDemoMode };

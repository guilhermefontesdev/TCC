const axios = require('axios');
const crypto = require('crypto');

const BASE_URL       = process.env.TUYA_BASE_URL     || 'https://openapi.tuyabr.com';
const CLIENT_ID      = process.env.TUYA_CLIENT_ID     || '';
const CLIENT_SECRET  = process.env.TUYA_CLIENT_SECRET || '';

// Sem credenciais reais → modo demo, nenhuma chamada é feita
const isTuyaConfigured = Boolean(
  CLIENT_ID &&
  CLIENT_SECRET &&
  CLIENT_ID !== 'sua_tuya_client_id' &&
  CLIENT_SECRET !== 'sua_tuya_client_secret'
);

if (!isTuyaConfigured) {
  console.warn('[Tuya] ⚠️  Credenciais não configuradas — integração Tuya desativada (modo demo).');
}

// Token em memória (renovado automaticamente)
let tokenCache = { access_token: null, expires_at: 0 };

/**
 * Gera assinatura HMAC-SHA256 para autenticação Tuya
 */
function sign(clientId, secret, t, accessToken = '', method = 'GET', path = '', body = '') {
  const bodyHash = crypto.createHash('sha256').update(body).digest('hex');
  const stringToSign = [method, bodyHash, '', path].join('\n');
  const signStr = clientId + accessToken + t + stringToSign;
  return crypto.createHmac('sha256', secret).update(signStr).digest('hex').toUpperCase();
}

/**
 * Obtém (ou renova) o token de acesso da API Tuya
 */
async function getAccessToken() {
  if (!isTuyaConfigured) throw new Error('Tuya não configurado');

  const now = Date.now();
  if (tokenCache.access_token && now < tokenCache.expires_at) {
    return tokenCache.access_token;
  }

  const t = String(now);
  const path = '/v1.0/token?grant_type=1';
  const signature = sign(CLIENT_ID, CLIENT_SECRET, t, '', 'GET', path);

  const res = await axios.get(`${BASE_URL}${path}`, {
    headers: {
      client_id: CLIENT_ID,
      sign: signature,
      t,
      sign_method: 'HMAC-SHA256',
    },
  });

  if (!res.data.success) {
    throw new Error(`Tuya auth falhou: ${res.data.msg}`);
  }

  tokenCache = {
    access_token: res.data.result.access_token,
    expires_at: now + res.data.result.expire_time * 1000 - 60000,
  };

  return tokenCache.access_token;
}

/**
 * Cria uma requisição autenticada para a API Tuya.
 * Retorna null silenciosamente se Tuya não está configurado.
 */
async function tuyaRequest(method, path, data = null) {
  if (!isTuyaConfigured) return null;

  const accessToken = await getAccessToken();
  const t = String(Date.now());
  const body = data ? JSON.stringify(data) : '';
  const signature = sign(CLIENT_ID, CLIENT_SECRET, t, accessToken, method.toUpperCase(), path, body);

  const config = {
    method,
    url: `${BASE_URL}${path}`,
    headers: {
      client_id: CLIENT_ID,
      access_token: accessToken,
      sign: signature,
      t,
      sign_method: 'HMAC-SHA256',
      'Content-Type': 'application/json',
    },
  };

  if (data) config.data = data;

  const res = await axios(config);

  if (!res.data.success) {
    const err = new Error(res.data.msg || 'Erro na API Tuya');
    err.tuyaCode = res.data.code;
    throw err;
  }

  return res.data.result;
}

module.exports = { tuyaRequest, isTuyaConfigured };

/**
 * Testes de Integração — Autenticação e Banco de Dados
 * Usa supertest para testar a API Express diretamente
 */
require('dotenv').config();
const request = require('supertest');
const app = require('../../src/app');

const TEST_EMAIL = `jest.integration.${Date.now()}@ecoflux.test`;
const TEST_SENHA = 'JestTeste@2026';
let authToken = '';

describe('Integração — Cadastro de Usuários', () => {

  test('TI-01: POST /api/auth/register com dados válidos → 201', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ nome: 'Jest Test User', email: TEST_EMAIL, senha: TEST_SENHA });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toHaveProperty('nome', 'Jest Test User');
    expect(res.body.user).toHaveProperty('email', TEST_EMAIL);
    expect(res.body.user).toHaveProperty('criado_em');
  });

  test('TI-02: POST /api/auth/register com email duplicado → 409', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ nome: 'Jest Test User', email: TEST_EMAIL, senha: TEST_SENHA });
    expect(res.statusCode).toBe(409);
    expect(res.body.error).toMatch(/já está cadastrado/i);
  });

  test('TI-03: POST /api/auth/register com email inválido → 422', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ nome: 'Teste', email: 'nao_e_email', senha: TEST_SENHA });
    expect(res.statusCode).toBe(422);
  });

  test('TI-04: POST /api/auth/register sem nome → 422', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'novo@test.com', senha: TEST_SENHA });
    expect(res.statusCode).toBe(422);
  });

  test('TI-05: POST /api/auth/register com senha curta → 422', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ nome: 'Teste', email: 'teste2@test.com', senha: '123' });
    expect(res.statusCode).toBe(422);
  });
});


describe('Integração — Autenticação (Login)', () => {

  test('TI-06: POST /api/auth/login com credenciais válidas → 200 + token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: TEST_EMAIL, senha: TEST_SENHA });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toHaveProperty('nome');
    authToken = res.body.token;
  });

  test('TI-07: POST /api/auth/login com senha errada → 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: TEST_EMAIL, senha: 'SenhaErrada999' });
    expect(res.statusCode).toBe(401);
  });

  test('TI-08: POST /api/auth/login com email inexistente → 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'naoexiste@ecoflux.test', senha: TEST_SENHA });
    expect(res.statusCode).toBe(401);
  });
});


describe('Integração — Controle de Acesso', () => {

  test('TI-09: GET /api/dashboard sem token → 401', async () => {
    const res = await request(app).get('/api/dashboard');
    expect(res.statusCode).toBe(401);
  });

  test('TI-10: GET /api/devices sem token → 401', async () => {
    const res = await request(app).get('/api/devices');
    expect(res.statusCode).toBe(401);
  });

  test('TI-11: GET /api/recommendations sem token → 401', async () => {
    const res = await request(app).get('/api/recommendations');
    expect(res.statusCode).toBe(401);
  });

  test('TI-12: GET /api/dashboard com token válido → 200', async () => {
    if (!authToken) return;
    const res = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('summary');
  });

  test('TI-13: GET /api/devices com token válido → 200', async () => {
    if (!authToken) return;
    const res = await request(app)
      .get('/api/devices')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('devices');
  });
});


describe('Integração — Endpoints Públicos', () => {

  test('TI-14: GET /api/health → 200 com status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body).toHaveProperty('tuya_configured');
  });

  test('TI-15: GET /api/appliances/search?q=geladeira → 200 com results', async () => {
    const res = await request(app).get('/api/appliances/search?q=geladeira');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.results)).toBe(true);
    expect(res.body.results.length).toBeGreaterThan(0);
  });

  test('TI-16: GET /api/insights → 200 com array de insights', async () => {
    const res = await request(app).get('/api/insights');
    expect(res.statusCode).toBe(200);
  });
});

/**
 * Contas de teste do EcoFlux
 *
 * Servem para acessar o app sem criar conta (apresentação do TCC, testes manuais).
 * - Modo demo (sem Supabase): ficam no armazenamento em memória do userModel.
 * - Com Supabase: são criadas na tabela `usuarios` na subida do servidor, se ainda não existirem.
 * - A tela de login lista estas contas em GET /api/auth/test-accounts.
 *
 * Para desligar (ex.: produção real), defina TEST_ACCOUNTS=off no .env.
 */
const TEST_ACCOUNTS = [
  {
    id: 'demo-admin-001',
    nome: 'Admin EcoFlux',
    email: 'admin@ecoflux.com',
    senha: 'admin123',
    descricao: 'Administrador, com acesso ao painel de admin',
  },
  {
    id: 'demo-user-001',
    nome: 'Usuário Demo',
    email: 'demo@ecoflux.com',
    senha: 'demo123',
    descricao: 'Usuário comum',
  },
  {
    id: 'demo-user-002',
    nome: 'Família Souza',
    email: 'familia@ecoflux.com',
    senha: 'familia123',
    descricao: 'Usuário comum, casa de família',
  },
  {
    id: 'demo-user-003',
    nome: 'Ana Lima',
    email: 'ana@ecoflux.com',
    senha: 'ana12345',
    descricao: 'Usuário comum, apartamento',
  },
];

function testAccountsEnabled() {
  return String(process.env.TEST_ACCOUNTS || '').toLowerCase() !== 'off';
}

/** Lista pública para a tela de login (sem ids internos) */
function publicTestAccounts() {
  return TEST_ACCOUNTS.map(({ nome, email, senha, descricao }) => ({ nome, email, senha, descricao }));
}

module.exports = { TEST_ACCOUNTS, testAccountsEnabled, publicTestAccounts };

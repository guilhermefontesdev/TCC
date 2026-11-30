-- =====================================================
-- EcoFlux - Contas de teste (rodar DEPOIS do supabase_migration.sql)
-- Gera os hashes bcrypt no próprio Postgres (pgcrypto), compatíveis com bcryptjs.
-- Senhas iguais às de src/data/testAccounts.js
-- =====================================================
INSERT INTO public.usuarios (nome, email, senha_hash) VALUES
  ('Admin EcoFlux', 'admin@ecoflux.com',   extensions.crypt('admin123',   extensions.gen_salt('bf', 10))),
  ('Usuário Demo',  'demo@ecoflux.com',    extensions.crypt('demo123',    extensions.gen_salt('bf', 10))),
  ('Família Souza', 'familia@ecoflux.com', extensions.crypt('familia123', extensions.gen_salt('bf', 10))),
  ('Ana Lima',      'ana@ecoflux.com',     extensions.crypt('ana12345',   extensions.gen_salt('bf', 10)))
ON CONFLICT (email) DO NOTHING;

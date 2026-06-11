-- =====================================================
-- EcoFlux - Script SQL para Supabase
-- Execute no SQL Editor do painel do Supabase
-- =====================================================

-- ─── USUÁRIOS ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS usuarios (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome          TEXT NOT NULL,
  email         TEXT UNIQUE NOT NULL,
  senha_hash    TEXT NOT NULL,
  criado_em     TIMESTAMPTZ DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- ─── DISPOSITIVOS ────────────────────────────────────
CREATE TABLE IF NOT EXISTS dispositivos (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_usuario           UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  id_dispositivo_tuya  TEXT NOT NULL,
  nome                 TEXT NOT NULL,
  categoria            TEXT DEFAULT 'default',
  modelo               TEXT,
  esta_online          BOOLEAN DEFAULT FALSE,
  esta_ligado          BOOLEAN DEFAULT FALSE,
  potencia_atual_w     NUMERIC(10,2) DEFAULT 0,
  ultima_sincronizacao TIMESTAMPTZ,
  criado_em            TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dispositivos_id_usuario ON dispositivos(id_usuario);
CREATE INDEX IF NOT EXISTS idx_dispositivos_tuya_id ON dispositivos(id_dispositivo_tuya);

-- ─── LEITURAS DE ENERGIA ─────────────────────────────
CREATE TABLE IF NOT EXISTS leituras_energia (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_dispositivo UUID NOT NULL REFERENCES dispositivos(id) ON DELETE CASCADE,
  id_usuario    UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  potencia_w    NUMERIC(10,2) DEFAULT 0,
  energia_kwh   NUMERIC(10,4) DEFAULT 0,
  esta_online   BOOLEAN DEFAULT TRUE,
  registrado_em TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leituras_id_dispositivo ON leituras_energia(id_dispositivo);
CREATE INDEX IF NOT EXISTS idx_leituras_id_usuario      ON leituras_energia(id_usuario);
CREATE INDEX IF NOT EXISTS idx_leituras_registrado_em   ON leituras_energia(registrado_em DESC);

-- ─── CHAMADOS DE SUPORTE ─────────────────────────────
CREATE TABLE IF NOT EXISTS chamados_suporte (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_usuario UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  assunto    TEXT NOT NULL,
  mensagem   TEXT NOT NULL,
  categoria  TEXT DEFAULT 'geral',
  status     TEXT DEFAULT 'open' CHECK (status IN ('open','in_progress','closed')),
  criado_em  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chamados_id_usuario ON chamados_suporte(id_usuario);

-- ─── ROW LEVEL SECURITY (RLS) ────────────────────────
-- Ativa RLS em todas as tabelas para o client público
ALTER TABLE usuarios        ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispositivos    ENABLE ROW LEVEL SECURITY;
ALTER TABLE leituras_energia ENABLE ROW LEVEL SECURITY;
ALTER TABLE chamados_suporte ENABLE ROW LEVEL SECURITY;

-- O backend usa a SERVICE_ROLE_KEY (bypassa RLS),
-- então as policies abaixo protegem acesso direto via anon key.
-- Sem policies = nenhum acesso via anon key (seguro por padrão).

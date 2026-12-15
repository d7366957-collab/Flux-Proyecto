-- ============================================================================
-- FLUX MINI APP & BOT - ESQUEMA DE BASE DE DATOS POSTGRESQL
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. TABLA DE USUARIOS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id                      BIGSERIAL PRIMARY KEY,
    telegram_id             BIGINT NOT NULL UNIQUE,
    username                VARCHAR(64),
    first_name              VARCHAR(128) NOT NULL DEFAULT 'Usuario',
    photo_url               TEXT,
    lang                    VARCHAR(4) NOT NULL DEFAULT 'es'
                            CHECK (lang IN ('es', 'en', 'ru')),

    -- Saldos en USDT (precisión financiera)
    bonus                   NUMERIC(18, 2) NOT NULL DEFAULT 15.00
                            CHECK (bonus >= 0),
    withdrawable            NUMERIC(18, 2) NOT NULL DEFAULT 0.00
                            CHECK (withdrawable >= 0),

    -- Depósito acreditado (cuando está en TRUE, al cumplir mínimo de 3 USDT pasa a retiros admin)
    deposit_credited        BOOLEAN NOT NULL DEFAULT FALSE,
    deposit_credited_at     TIMESTAMPTZ,

    -- Referidos y comisiones (5% va a withdrawable)
    referred_by_telegram_id BIGINT REFERENCES users(telegram_id) ON DELETE SET NULL,
    referrals_count         INTEGER NOT NULL DEFAULT 0
                            CHECK (referrals_count >= 0),
    ref_earnings            NUMERIC(18, 2) NOT NULL DEFAULT 0.00
                            CHECK (ref_earnings >= 0),

    -- Operaciones:
    --   * Al entrar al bot: 1 operación diaria disponible
    --   * +1 operación extra por referido al registrarse
    --   * Máximo 5 operaciones por día (las extras sobrantes quedan para días siguientes)
    --   * Operación diaria se calcula cada 24h
    daily_ops_available     INTEGER NOT NULL DEFAULT 1
                            CHECK (daily_ops_available >= 0 AND daily_ops_available <= 5),
    extra_ops               INTEGER NOT NULL DEFAULT 0
                            CHECK (extra_ops >= 0),
    ops_used_today          INTEGER NOT NULL DEFAULT 0
                            CHECK (ops_used_today >= 0 AND ops_used_today <= 5),
    daily_ops_cap           INTEGER NOT NULL DEFAULT 5
                            CHECK (daily_ops_cap > 0),
    last_daily_op_at        TIMESTAMPTZ,
    last_ops_reset_date     DATE NOT NULL DEFAULT CURRENT_DATE,

    -- Control de acceso / baneo (1 solo botón en panel admin)
    is_banned               BOOLEAN NOT NULL DEFAULT FALSE,
    banned_at               TIMESTAMPTZ,

    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_telegram_id ON users (telegram_id);
CREATE INDEX IF NOT EXISTS idx_users_username_lower ON users (LOWER(username));
CREATE INDEX IF NOT EXISTS idx_users_referred_by ON users (referred_by_telegram_id);
CREATE INDEX IF NOT EXISTS idx_users_is_banned ON users (is_banned);
CREATE INDEX IF NOT EXISTS idx_users_withdrawable_desc ON users (withdrawable DESC);

-- ----------------------------------------------------------------------------
-- 2. TABLA DE REFERIDOS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS referrals (
    id                      BIGSERIAL PRIMARY KEY,
    referrer_telegram_id    BIGINT NOT NULL REFERENCES users(telegram_id) ON DELETE CASCADE,
    referred_telegram_id    BIGINT NOT NULL UNIQUE REFERENCES users(telegram_id) ON DELETE CASCADE,
    extra_op_granted        BOOLEAN NOT NULL DEFAULT TRUE,
    commission_earned       NUMERIC(18, 2) NOT NULL DEFAULT 0.00
                            CHECK (commission_earned >= 0),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_no_self_referral CHECK (referrer_telegram_id <> referred_telegram_id)
);

CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals (referrer_telegram_id);

-- ----------------------------------------------------------------------------
-- 3. TABLA DE OPERACIONES / TRADING
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS trades (
    id                      BIGSERIAL PRIMARY KEY,
    user_telegram_id        BIGINT NOT NULL REFERENCES users(telegram_id) ON DELETE CASCADE,
    capital_base            NUMERIC(18, 2) NOT NULL
                            CHECK (capital_base >= 0),
    rate_pct                NUMERIC(5, 2) NOT NULL
                            CHECK (rate_pct >= 0),
    profit_amount           NUMERIC(18, 2) NOT NULL
                            CHECK (profit_amount >= 0),
    used_extra_op           BOOLEAN NOT NULL DEFAULT FALSE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trades_user_id ON trades (user_telegram_id);
CREATE INDEX IF NOT EXISTS idx_trades_created_at ON trades (created_at DESC);

-- ----------------------------------------------------------------------------
-- 4. TABLA DE TRANSACCIONES (RETIROS PENDIENTES, CRÉDITOS, MASIVOS, COMISIONES)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS transactions (
    id                      BIGSERIAL PRIMARY KEY,
    user_telegram_id        BIGINT NOT NULL REFERENCES users(telegram_id) ON DELETE CASCADE,
    tx_type                 VARCHAR(32) NOT NULL
                            CHECK (tx_type IN (
                                'welcome_bonus',
                                'trade_profit',
                                'referral_commission',
                                'admin_credit',
                                'mass_credit',
                                'withdraw'
                            )),
    network                 VARCHAR(16)
                            CHECK (network IS NULL OR network IN ('TRC20', 'BEP20', 'TON', 'ERC20')),
    wallet_address          VARCHAR(160),
    amount                  NUMERIC(18, 2) NOT NULL,
    status                  VARCHAR(20) NOT NULL DEFAULT 'completed'
                            CHECK (status IN ('pending', 'completed', 'rejected')),
    note                    TEXT,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    processed_at            TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_tx_user_id ON transactions (user_telegram_id);
CREATE INDEX IF NOT EXISTS idx_tx_type_status ON transactions (tx_type, status);
CREATE INDEX IF NOT EXISTS idx_tx_created_at ON transactions (created_at DESC);

-- ----------------------------------------------------------------------------
-- 5. TABLA DE BROADCASTS (3 IDIOMAS + FOTO + BOTÓN/URL + {username} + PAUSA)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS broadcasts (
    id                      BIGSERIAL PRIMARY KEY,
    admin_telegram_id       BIGINT NOT NULL,
    text_es                 TEXT NOT NULL,
    text_en                 TEXT NOT NULL,
    text_ru                 TEXT NOT NULL,
    photo_url               TEXT,
    button_text             VARCHAR(120),
    button_url              TEXT,
    delay_seconds           NUMERIC(6, 2) NOT NULL DEFAULT 0.15
                            CHECK (delay_seconds >= 0),
    sent_count              INTEGER NOT NULL DEFAULT 0
                            CHECK (sent_count >= 0),
    failed_count            INTEGER NOT NULL DEFAULT 0
                            CHECK (failed_count >= 0),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_button_pair CHECK (
        (button_text IS NULL AND button_url IS NULL) OR
        (button_text IS NOT NULL AND button_url IS NOT NULL)
    )
);

-- ----------------------------------------------------------------------------
-- 6. TABLA DE USUARIOS FALSOS DEL RANKING (CONTROLABLES POR ADMIN)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ranking_fake_users (
    id                      BIGSERIAL PRIMARY KEY,
    display_name            VARCHAR(128) NOT NULL,
    admin_tag               VARCHAR(64),
    balance                 NUMERIC(18, 2) NOT NULL DEFAULT 0.00
                            CHECK (balance >= 0),
    is_active               BOOLEAN NOT NULL DEFAULT TRUE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ranking_fake_balance_desc ON ranking_fake_users (balance DESC);

DROP TRIGGER IF EXISTS trg_ranking_fake_updated_at ON ranking_fake_users;
CREATE TRIGGER trg_ranking_fake_updated_at
BEFORE UPDATE ON ranking_fake_users
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. TRIGGER PARA ACTUALIZAR updated_at AUTOMÁTICAMENTE
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

COMMIT;

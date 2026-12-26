-- Bouquets created on /create. One row per shared link.
-- Works on PostgreSQL 15 (local) and Neon (newer). No version-specific features.

CREATE TABLE bouquets (
  slug            text PRIMARY KEY CHECK (slug ~ '^[a-z0-9]{10}$'),
  edit_token_hash text NOT NULL,           -- sha256 hex of the secret edit token
  locale          text NOT NULL CHECK (locale IN ('id', 'en')),
  theme           text NOT NULL,
  recipient       text NOT NULL DEFAULT '',
  sender          text NOT NULL DEFAULT '',
  message         text NOT NULL DEFAULT '',
  wrap            text NOT NULL,
  ribbon          text NOT NULL,
  stems           jsonb NOT NULL,          -- [{flowerId, color, x, y, rot, scale, z}], x/y in 0..1
  views           integer NOT NULL DEFAULT 0,
  hidden          boolean NOT NULL DEFAULT false,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE reports (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug       text NOT NULL REFERENCES bouquets(slug) ON DELETE CASCADE,
  reason     text NOT NULL,
  ip_hash    text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (slug, ip_hash)                   -- one report per visitor per bouquet
);

-- Fixed-window counters, keyed by action + hashed IP.
CREATE TABLE rate_limits (
  key          text NOT NULL,
  window_start timestamptz NOT NULL,
  count        integer NOT NULL DEFAULT 0,
  PRIMARY KEY (key, window_start)
);

CREATE INDEX rate_limits_window_idx ON rate_limits (window_start);

CREATE TABLE schema_migrations (
  name       text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);

-- Florist flow: photo bouquets live next to the classic drawn ones.
-- Additive: existing rows become 'svg' and keep rendering as before.
ALTER TABLE bouquets
  ADD COLUMN style text NOT NULL DEFAULT 'svg' CHECK (style IN ('svg', 'photo'));

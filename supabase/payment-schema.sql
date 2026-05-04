-- ============================================================
-- Payment System Schema
-- ============================================================

-- orders table: tracks each purchase attempt
CREATE TABLE IF NOT EXISTS public.orders (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  email         TEXT NOT NULL,
  amount        INTEGER NOT NULL,        -- in satang (9900 = 99 THB)
  currency      TEXT NOT NULL DEFAULT 'thb',
  status        TEXT NOT NULL DEFAULT 'pending', -- pending | paid | failed
  omise_charge_id TEXT,                  -- charge ID from Omise
  product_id    TEXT NOT NULL DEFAULT 'bio-summary-2564',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at       TIMESTAMPTZ
);

-- download_tokens table: secure one-time-ish download links
CREATE TABLE IF NOT EXISTS public.download_tokens (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  token       TEXT UNIQUE NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  used_count  INTEGER NOT NULL DEFAULT 0,
  max_uses    INTEGER NOT NULL DEFAULT 5,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.download_tokens ENABLE ROW LEVEL SECURITY;

-- Users can see their own orders
CREATE POLICY "orders: select own"
  ON public.orders FOR SELECT
  USING (auth.uid() = user_id);

-- Service role only for insert/update (done via API routes with service key)
-- Download tokens: no direct client access (API route handles everything)

-- Indexes
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_omise_charge_id ON public.orders(omise_charge_id);
CREATE INDEX IF NOT EXISTS idx_download_tokens_token ON public.download_tokens(token);
CREATE INDEX IF NOT EXISTS idx_download_tokens_order_id ON public.download_tokens(order_id);

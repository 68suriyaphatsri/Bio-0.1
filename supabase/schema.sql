-- ============================================================
-- STEP 1: Create Tables
-- ============================================================

-- profiles table: extends Supabase auth.users
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  full_name   TEXT,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- test_results table: stores each exam attempt
CREATE TABLE IF NOT EXISTS public.test_results (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  score            INTEGER NOT NULL,
  total_questions  INTEGER NOT NULL,
  topic            TEXT,
  year             INTEGER,
  completed_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- STEP 2: Enable Row Level Security
-- ============================================================

ALTER TABLE public.profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_results ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- STEP 3: RLS Policies for `profiles`
-- ============================================================

-- Users can read their own profile
CREATE POLICY "profiles: select own"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "profiles: update own"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================================
-- STEP 4: RLS Policies for `test_results`
-- ============================================================

-- Users can read their own results
CREATE POLICY "test_results: select own"
  ON public.test_results FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own results
CREATE POLICY "test_results: insert own"
  ON public.test_results FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own results
CREATE POLICY "test_results: delete own"
  ON public.test_results FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- STEP 5: Auto-create profile on user signup (Database Trigger)
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Attach trigger to auth.users
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- STEP 6: Indexes for performance
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_test_results_user_id
  ON public.test_results(user_id);

CREATE INDEX IF NOT EXISTS idx_test_results_completed_at
  ON public.test_results(completed_at DESC);

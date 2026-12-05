-- 20261205000000_f1_archiv_hodnoceni.sql
-- F1: nic se nemaže, prodané jde do archivu, hodnocení kupující <-> prodávající,
-- nahlašování (DSA), příprava na Neklikni kontrolu chatu, souřadnice pro mapu.
--
-- Pravidla:
-- 1) Uživatel nesmí smazat inzerát, konverzaci ani zprávu. Zprávy nejdou ani upravit.
--    Inzerát jen pozastaví nebo označí jako prodaný (= archiv).
-- 2) Stav 'review' (zadrženo kontrolou) a 'deleted' nastavuje jen server / admin.
-- 3) Prodaný inzerát nese kupujícího (buyer_id). Kupující musí nákup sám potvrdit
--    (buyer_confirmed_at). Teprve pak se mohou ti dva ohodnotit, každý jednou.
-- 4) Hodnocení: pozitivní / neutrální / negativní + text (jako Aukro). Hodnocený může jednou odpovědět.
-- 5) Nahlášení inzerátu, uživatele nebo zprávy.
-- 6) Neklikni výsledky u zpráv a inzerátů zapisuje jen server (service role).
--
-- Idempotentní, jde pustit opakovaně.

------------------------------------------------------------------
-- 1) Žádné mazání z klienta
------------------------------------------------------------------
REVOKE DELETE ON public.listings, public.conversations, public.messages, public.users
  FROM anon, authenticated;
DROP POLICY IF EXISTS "messages_delete_sender" ON public.messages;
DROP POLICY IF EXISTS "conversations_delete_owner" ON public.conversations;
DROP POLICY IF EXISTS "users_delete_own" ON public.users;
DROP POLICY IF EXISTS "listings_delete_own" ON public.listings;

-- Zprávy: odeslané se nedají změnit. Příjemce smí jen označit jako přečtené.
REVOKE UPDATE ON public.messages FROM anon, authenticated;
GRANT UPDATE (is_read) ON public.messages TO authenticated;
DROP POLICY IF EXISTS "messages_update_sender" ON public.messages;
DROP POLICY IF EXISTS "messages_mark_read_recipient" ON public.messages;
CREATE POLICY "messages_mark_read_recipient" ON public.messages
  FOR UPDATE TO authenticated
  USING (
    sender_id <> auth.uid()
    AND EXISTS (SELECT 1 FROM public.conversations c
                WHERE c.id = messages.conversation_id
                  AND (auth.uid() = c.buyer_id OR auth.uid() = c.seller_id))
  )
  WITH CHECK (sender_id <> auth.uid());

REVOKE INSERT ON public.messages FROM anon, authenticated;
GRANT INSERT (conversation_id, sender_id, content) ON public.messages TO authenticated;

-- Konverzace: klient smí měnit jen čas poslední zprávy.
REVOKE UPDATE ON public.conversations FROM anon, authenticated;
GRANT UPDATE (last_message_at) ON public.conversations TO authenticated;

------------------------------------------------------------------
-- 2) Inzeráty: archiv, kupující, souřadnice, stav 'review'
------------------------------------------------------------------
ALTER TABLE public.listings DROP CONSTRAINT IF EXISTS listings_status_check;
ALTER TABLE public.listings ADD CONSTRAINT listings_status_check
  CHECK (status IN ('active','paused','sold','review','deleted'));

ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS buyer_id uuid REFERENCES public.users(id);
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS sold_at timestamptz;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS buyer_confirmed_at timestamptz;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS location_lat double precision
  CHECK (location_lat IS NULL OR location_lat BETWEEN -90 AND 90);
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS location_lng double precision
  CHECK (location_lng IS NULL OR location_lng BETWEEN -180 AND 180);
CREATE INDEX IF NOT EXISTS listings_location_idx ON public.listings (location_lat, location_lng)
  WHERE status = 'active';

GRANT INSERT (location_lat, location_lng) ON public.listings TO authenticated;
GRANT UPDATE (location_lat, location_lng, buyer_id, buyer_confirmed_at) ON public.listings TO authenticated;

-- Kupující smí u prodaného inzerátu jen potvrdit nákup (hlídá trigger níže).
DROP POLICY IF EXISTS "listings_buyer_confirms" ON public.listings;
CREATE POLICY "listings_buyer_confirms" ON public.listings
  FOR UPDATE TO authenticated
  USING (buyer_id = auth.uid() AND status = 'sold')
  WITH CHECK (buyer_id = auth.uid() AND status = 'sold');

-- Hlídá přechody stavu, které klient smí udělat.
CREATE OR REPLACE FUNCTION public.listings_guard_status()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  -- service role (server, admin) smí cokoliv
  IF coalesce(auth.role(), '') = 'service_role' OR current_user IN ('postgres', 'supabase_admin') THEN
    IF NEW.status = 'sold' AND OLD.status IS DISTINCT FROM 'sold' THEN NEW.sold_at := now(); END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.status NOT IN ('active', 'paused') THEN
      RAISE EXCEPTION 'Nový inzerát musí být aktivní nebo pozastavený';
    END IF;
    NEW.buyer_id := NULL;
    NEW.sold_at := NULL;
    RETURN NEW;
  END IF;

  -- UPDATE od kupujícího: jen potvrzení nákupu, nic jiného
  IF auth.uid() IS DISTINCT FROM OLD.user_id THEN
    IF auth.uid() IS DISTINCT FROM OLD.buyer_id OR OLD.status <> 'sold' OR OLD.buyer_confirmed_at IS NOT NULL
       OR (to_jsonb(NEW) - 'buyer_confirmed_at' - 'updated_at') <> (to_jsonb(OLD) - 'buyer_confirmed_at' - 'updated_at') THEN
      RAISE EXCEPTION 'Kupující smí jen potvrdit nákup';
    END IF;
    NEW.buyer_confirmed_at := now();
    RETURN NEW;
  END IF;

  -- UPDATE od prodávajícího: potvrzení nákupu nesmí nastavit
  IF NEW.buyer_confirmed_at IS DISTINCT FROM OLD.buyer_confirmed_at THEN
    RAISE EXCEPTION 'Nákup potvrzuje kupující';
  END IF;

  IF NEW.status IN ('review', 'deleted') AND NEW.status IS DISTINCT FROM OLD.status THEN
    RAISE EXCEPTION 'Tento stav nastavuje jen Férek';
  END IF;
  IF OLD.status IN ('review', 'deleted') AND NEW.status IS DISTINCT FROM OLD.status THEN
    RAISE EXCEPTION 'Inzerát čeká na kontrolu Férku';
  END IF;
  IF OLD.status = 'sold' AND NEW.status IS DISTINCT FROM 'sold' THEN
    RAISE EXCEPTION 'Prodaný inzerát zůstává v archivu';
  END IF;
  IF OLD.status = 'sold' AND (NEW.title IS DISTINCT FROM OLD.title
       OR NEW.description IS DISTINCT FROM OLD.description
       OR NEW.price IS DISTINCT FROM OLD.price
       OR NEW.images IS DISTINCT FROM OLD.images) THEN
    RAISE EXCEPTION 'Prodaný inzerát už nejde upravit';
  END IF;

  IF NEW.buyer_id IS DISTINCT FROM OLD.buyer_id THEN
    IF OLD.buyer_id IS NOT NULL THEN
      RAISE EXCEPTION 'Kupující už je zapsaný';
    END IF;
    -- kupující musel o inzerát psát a prodávající mu musel odpovědět
    IF NEW.buyer_id IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.listing_id = NEW.id AND c.buyer_id = NEW.buyer_id
        AND EXISTS (SELECT 1 FROM public.messages m WHERE m.conversation_id = c.id AND m.sender_id = NEW.buyer_id)
        AND EXISTS (SELECT 1 FROM public.messages m WHERE m.conversation_id = c.id AND m.sender_id = NEW.user_id)
    ) THEN
      RAISE EXCEPTION 'Kupující musí být někdo, s kým jste si o inzerátu psali';
    END IF;
  END IF;

  IF NEW.status = 'sold' AND OLD.status IS DISTINCT FROM 'sold' THEN
    NEW.sold_at := now();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS listings_guard_status ON public.listings;
CREATE TRIGGER listings_guard_status
  BEFORE INSERT OR UPDATE ON public.listings
  FOR EACH ROW EXECUTE FUNCTION public.listings_guard_status();

-- Prodávající vidí i své zadržené a pozastavené inzeráty, ostatní jen aktivní a prodané (archiv profilu).
DROP POLICY IF EXISTS "Anyone can read active listings" ON public.listings;
CREATE POLICY "Anyone can read active listings" ON public.listings
  FOR SELECT USING (status IN ('active', 'sold') OR auth.uid() = user_id);

------------------------------------------------------------------
-- 3) Hodnocení (Aukro styl)
------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.listings(id),
  author_id uuid NOT NULL REFERENCES public.users(id),
  target_id uuid NOT NULL REFERENCES public.users(id),
  author_role text NOT NULL CHECK (author_role IN ('buyer', 'seller')),
  rating text NOT NULL CHECK (rating IN ('positive', 'neutral', 'negative')),
  body text CHECK (body IS NULL OR char_length(body) <= 1000),
  reply text CHECK (reply IS NULL OR char_length(reply) <= 1000),
  reply_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (listing_id, author_id),
  CHECK (author_id <> target_id)
);
CREATE INDEX IF NOT EXISTS reviews_target_idx ON public.reviews (target_id, created_at DESC);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.reviews FROM anon, authenticated;
GRANT SELECT ON public.reviews TO anon, authenticated;
GRANT INSERT (listing_id, author_id, target_id, author_role, rating, body) ON public.reviews TO authenticated;
GRANT UPDATE (reply) ON public.reviews TO authenticated;

DROP POLICY IF EXISTS "reviews_select_all" ON public.reviews;
CREATE POLICY "reviews_select_all" ON public.reviews FOR SELECT USING (true);

DROP POLICY IF EXISTS "reviews_insert_party" ON public.reviews;
CREATE POLICY "reviews_insert_party" ON public.reviews
  FOR INSERT TO authenticated
  WITH CHECK (
    author_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.listings l
      WHERE l.id = reviews.listing_id
        AND l.status = 'sold'
        AND l.buyer_id IS NOT NULL
        AND l.buyer_confirmed_at IS NOT NULL
        AND (
          (reviews.author_role = 'buyer'  AND l.buyer_id = auth.uid() AND reviews.target_id = l.user_id)
       OR (reviews.author_role = 'seller' AND l.user_id  = auth.uid() AND reviews.target_id = l.buyer_id)
        )
    )
  );

DROP POLICY IF EXISTS "reviews_reply_target" ON public.reviews;
CREATE POLICY "reviews_reply_target" ON public.reviews
  FOR UPDATE TO authenticated
  USING (target_id = auth.uid() AND reply IS NULL)
  WITH CHECK (target_id = auth.uid());

CREATE OR REPLACE FUNCTION public.reviews_set_reply_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.reply IS DISTINCT FROM OLD.reply THEN NEW.reply_at := now(); END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS reviews_set_reply_at ON public.reviews;
CREATE TRIGGER reviews_set_reply_at BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.reviews_set_reply_at();

-- Souhrn hodnocení uživatele (pro profil a detail inzerátu).
CREATE OR REPLACE VIEW public.user_ratings
WITH (security_invoker = true) AS
SELECT
  target_id AS user_id,
  count(*) FILTER (WHERE rating = 'positive') AS positive,
  count(*) FILTER (WHERE rating = 'neutral')  AS neutral,
  count(*) FILTER (WHERE rating = 'negative') AS negative,
  count(*) FILTER (WHERE author_role = 'buyer')  AS as_seller,
  count(*) FILTER (WHERE author_role = 'seller') AS as_buyer,
  count(*) AS total
FROM public.reviews
GROUP BY target_id;
GRANT SELECT ON public.user_ratings TO anon, authenticated;

------------------------------------------------------------------
-- 4) Nahlášení (DSA notice and action)
------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES public.users(id),
  listing_id uuid REFERENCES public.listings(id),
  reported_user_id uuid REFERENCES public.users(id),
  message_id uuid REFERENCES public.messages(id),
  reason text NOT NULL CHECK (reason IN ('scam', 'fake_payment_link', 'counterfeit', 'illegal', 'offensive', 'spam', 'other')),
  note text CHECK (note IS NULL OR char_length(note) <= 2000),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'resolved', 'rejected')),
  resolution text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (listing_id IS NOT NULL OR reported_user_id IS NOT NULL OR message_id IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS reports_status_idx ON public.reports (status, created_at);

ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.reports FROM anon, authenticated;
GRANT SELECT ON public.reports TO authenticated;
GRANT INSERT (reporter_id, listing_id, reported_user_id, message_id, reason, note) ON public.reports TO authenticated;

DROP POLICY IF EXISTS "reports_insert_own" ON public.reports;
CREATE POLICY "reports_insert_own" ON public.reports
  FOR INSERT TO authenticated WITH CHECK (reporter_id = auth.uid());
DROP POLICY IF EXISTS "reports_select_own" ON public.reports;
CREATE POLICY "reports_select_own" ON public.reports
  FOR SELECT TO authenticated USING (reporter_id = auth.uid());

------------------------------------------------------------------
-- 5) Neklikni u zpráv (zapisuje jen server)
------------------------------------------------------------------
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS risk text
  CHECK (risk IS NULL OR risk IN ('high', 'elevated', 'warning', 'no_reports'));
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS risk_reasons text[];
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS checked_at timestamptz;

------------------------------------------------------------------
-- 6) Realtime pro chat a notifikace
------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (SELECT 1 FROM pg_publication_tables
                     WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'messages') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
  END IF;
END $$;

------------------------------------------------------------------
-- 7) Úklid funkcí (Supabase advisor)
------------------------------------------------------------------
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_user_update() FROM public, anon, authenticated;
ALTER FUNCTION public.handle_new_user() SET search_path = public;
ALTER FUNCTION public.handle_user_update() SET search_path = public;
ALTER FUNCTION public.listings_reset_neklikni_on_change() SET search_path = public;

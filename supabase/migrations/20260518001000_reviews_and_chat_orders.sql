ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS reviews_order_id_unique
  ON public.reviews(order_id)
  WHERE order_id IS NOT NULL;

DROP POLICY IF EXISTS "Users create review for delivered own orders" ON public.reviews;

CREATE POLICY "Users create review for delivered own orders"
  ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND order_id IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id
        AND o.user_id = auth.uid()
        AND o.status = 'delivered'
    )
  );

DROP POLICY IF EXISTS "Users view own reviews" ON public.reviews;

CREATE POLICY "Users view own reviews"
  ON public.reviews FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin') OR user_id IS NULL);

DO $$
BEGIN
  IF to_regclass('public.chat_conversations') IS NOT NULL THEN
    ALTER TABLE public.chat_conversations
      ADD COLUMN IF NOT EXISTS order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL;

    CREATE INDEX IF NOT EXISTS chat_conversations_order_idx
      ON public.chat_conversations(order_id);
  END IF;
END $$;

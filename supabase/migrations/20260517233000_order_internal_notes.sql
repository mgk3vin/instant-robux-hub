ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS internal_note text;

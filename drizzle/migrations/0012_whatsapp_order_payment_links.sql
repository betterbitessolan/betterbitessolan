ALTER TABLE public.orders DROP CONSTRAINT orders_source_check;
ALTER TABLE public.orders ADD CONSTRAINT orders_source_check CHECK (source IN ('website','mobile_app','whatsapp'));
ALTER TABLE public.orders ADD COLUMN payment_link_id text, ADD COLUMN payment_link_url text;
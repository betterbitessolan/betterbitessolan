ALTER TABLE public.orders
  ADD COLUMN source text NOT NULL DEFAULT 'website',
  ADD COLUMN app_order_id text,
  ADD COLUMN app_order_number text,
  ADD COLUMN order_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN refund_needed boolean NOT NULL DEFAULT false,
  ADD COLUMN app_sync_error text,
  ADD COLUMN app_synced_at timestamp with time zone;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_source_check CHECK (source IN ('website', 'mobile_app')),
  ADD CONSTRAINT orders_order_status_check CHECK (order_status IN ('pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')),
  ADD CONSTRAINT orders_app_order_number_check CHECK (app_order_number IS NULL OR char_length(app_order_number) = 6);

UPDATE public.orders SET order_status = 'confirmed' WHERE staff_confirmed = true;

CREATE UNIQUE INDEX orders_app_order_id_unique ON public.orders (app_order_id) WHERE app_order_id IS NOT NULL;
CREATE INDEX orders_source_created_at_idx ON public.orders (source, created_at DESC);
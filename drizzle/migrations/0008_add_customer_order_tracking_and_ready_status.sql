ALTER TABLE public.orders
  ADD COLUMN customer_id uuid;

CREATE INDEX orders_customer_id_created_at_idx
  ON public.orders (customer_id, created_at DESC);

ALTER TABLE public.orders
  DROP CONSTRAINT orders_order_status_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_order_status_check
  CHECK (order_status IN ('pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'));

GRANT SELECT ON public.orders TO authenticated;

CREATE POLICY customer_orders_select
  ON public.orders
  FOR SELECT
  TO authenticated
  USING (customer_id = (select auth.uid()));
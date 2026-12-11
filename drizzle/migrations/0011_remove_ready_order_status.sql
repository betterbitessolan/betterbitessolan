update public.orders set order_status = 'preparing' where order_status = 'ready';

alter table public.orders drop constraint if exists orders_order_status_check;

alter table public.orders add constraint orders_order_status_check
  check (order_status = any (array['pending'::text, 'confirmed'::text, 'preparing'::text, 'out_for_delivery'::text, 'delivered'::text, 'cancelled'::text]));
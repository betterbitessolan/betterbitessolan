revoke select, insert, update, delete on public.orders from anon;
revoke insert, update, delete on public.orders from authenticated;
grant select on public.orders to authenticated;

drop policy customer_orders_select on public.orders;
create policy customer_orders_select
on public.orders
for select
to authenticated
using (
  customer_id = (select auth.uid())
  and phone = coalesce((select auth.jwt() ->> 'phone'), '')
  and exists (
    select 1
    from jsonb_array_elements(coalesce((select auth.jwt() -> 'amr'), '[]'::jsonb)) as methods(value)
    where methods.value ->> 'method' = 'otp'
       or methods.value = '"otp"'::jsonb
  )
);
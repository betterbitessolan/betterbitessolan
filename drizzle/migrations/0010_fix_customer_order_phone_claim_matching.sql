drop policy customer_orders_select on public.orders;

create policy customer_orders_select
on public.orders
for select
to authenticated
using (
  customer_id = (select auth.uid())
  and regexp_replace(coalesce((select auth.jwt() ->> 'phone'), ''), '\D', '', 'g') <> ''
  and regexp_replace(phone, '\D', '', 'g') = regexp_replace(coalesce((select auth.jwt() ->> 'phone'), ''), '\D', '', 'g')
  and exists (
    select 1
    from jsonb_array_elements(coalesce((select auth.jwt() -> 'amr'), '[]'::jsonb)) as methods(value)
    where methods.value ->> 'method' = 'otp'
       or methods.value = '"otp"'::jsonb
  )
);
DROP POLICY IF EXISTS public_settings ON public.store_settings;
CREATE POLICY public_settings ON public.store_settings FOR SELECT TO anon, authenticated USING (id = 1);